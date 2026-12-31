import { supabase } from "./supabaseClient.js";
import { buildQuoteExcel } from "./excel.js";
import { itemFromAi, sum } from "../utils/quote.js";

const BUCKET = "orcamentos";

// Nome seguro para o Storage (sem acentos, espaços ou símbolos como Ø)
const safeName = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w.-]+/g, "_");

async function upload(path, body, contentType, upsert = false) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType, upsert });
  if (error) throw new Error(`Falha ao enviar ${path.split("/").pop()}: ${error.message}`);
}

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const fail = (what, error) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

// Salva o orçamento: arquivos originais no Storage, dados no banco (numa transação só)
// e a planilha gerada. Devolve { numero, excel } — excel é o Blob para baixar.
// shortcut: se o banco falhar depois do envio, os arquivos ficam sem orçamento no Storage; limpar quando houver tela de histórico.
export async function saveQuote({ nome, sections, valorTotal, pesoTotal }) {
  const id = crypto.randomUUID();
  const first = sections.find((s) => s.cabecalho)?.cabecalho ?? {};
  const excelPath = `${id}/orcamento.xlsx`;

  const arquivos = [];
  for (const [i, s] of sections.entries()) {
    const path = `${id}/${i + 1}-${safeName(s.arquivo)}`;
    await upload(path, s.file, s.file.type);
    arquivos.push({
      nome: s.arquivo,
      storage_path: path,
      cabecalho: s.cabecalho,
      itens: s.rows.map((r) => ({
        descricao: r.descricao,
        diametro: r.diametro,
        quantidade: r.qtd,
        unidade: r.unidade,
        peso: r.peso,
        valor_unitario: r.preco,
        total: r.total,
      })),
    });
  }

  const { data: orc, error } = await supabase.rpc("salvar_orcamento", {
    p: {
      id,
      nome,
      cliente: first.cliente,
      os: first.os,
      valor_total: valorTotal,
      peso_total: pesoTotal,
      excel_path: excelPath,
      arquivos,
    },
  });
  if (error) throw new Error(`Falha ao salvar o orçamento: ${error.message}`);

  const excel = await buildQuoteExcel({
    numero: orc.numero,
    data: new Date(orc.criado_em),
    cliente: orc.cliente,
    os: orc.os,
    sections,
    valorTotal,
    pesoTotal,
  });
  await upload(excelPath, excel, XLSX);

  return { numero: orc.numero, excel };
}

const LIST_FIELDS = "id, numero, nome, cliente, os, valor_total, status, criado_em, orcamento_arquivos(count)";
const toListRow = ({ orcamento_arquivos, ...o }) => ({
  ...o,
  valor_total: Number(o.valor_total),
  plantas: orcamento_arquivos?.[0]?.count ?? 0, // quantos desenhos (PDFs/fotos) o orçamento tem
});

// Todos os orçamentos criados a partir de `since` (cards da Home)
export async function listQuotes(since) {
  const { data, error } = await supabase.from("orcamentos").select(LIST_FIELDS).gte("criado_em", since.toISOString());
  fail("Falha ao carregar os orçamentos", error);
  return data.map(toListRow);
}

// Uma página da lista, do mais novo para o mais antigo. Devolve { rows, total }.
export async function pageQuotes({ since, search, page, pageSize }) {
  let query = supabase
    .from("orcamentos")
    .select(LIST_FIELDS, { count: "exact" })
    .order("criado_em", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (since) query = query.gte("criado_em", since.toISOString());
  // Vírgula, parênteses e % quebram o filtro "or" do Supabase: saem da busca
  const term = search.replace(/[,()%*\\]/g, " ").trim();
  if (term) query = query.or(`nome.ilike.%${term}%,cliente.ilike.%${term}%,os.ilike.%${term}%`);
  const { data, error, count } = await query;
  fail("Falha ao carregar os orçamentos", error);
  return { rows: data.map(toListRow), total: count ?? 0 };
}

// Orçamento completo para a tela de detalhes: arquivos em ordem, cada um com seus itens
export async function getQuote(id) {
  const { data, error } = await supabase
    .from("orcamentos")
    .select("*, orcamento_arquivos(*, orcamento_itens(*))")
    .eq("id", id)
    .single();
  fail("Falha ao abrir o orçamento", error);
  const { orcamento_arquivos, ...quote } = data;
  const arquivos = orcamento_arquivos
    .sort((a, b) => a.ordem - b.ordem)
    .map(({ orcamento_itens, ...a }) => ({ ...a, itens: orcamento_itens.sort((x, y) => x.ordem - y.ordem).map(numericItem) }));
  return { ...quote, arquivos };
}

const numericItem = (it) => ({
  ...it,
  quantidade: Number(it.quantidade),
  peso: Number(it.peso),
  valor_unitario: Number(it.valor_unitario),
  total: Number(it.total),
});

// Links temporários (1 h) para abrir os PDFs do orçamento em outra aba: { [caminho]: url }
export async function fileUrls(paths) {
  if (!paths.length) return {};
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600);
  fail("Falha ao abrir os arquivos", error);
  return Object.fromEntries(data.filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]));
}

// Gera a planilha com os dados atuais e substitui a do Storage. Devolve o Blob para baixar.
export async function exportQuote(quote) {
  const itens = quote.arquivos.flatMap((a) => a.itens);
  const excel = await buildQuoteExcel({
    numero: quote.numero,
    data: new Date(quote.criado_em),
    cliente: quote.cliente,
    os: quote.os,
    sections: quote.arquivos.map((a) => ({
      arquivo: a.nome,
      cabecalho: a.cabecalho,
      rows: a.itens.map((it) => ({ ...it, qtd: it.quantidade, preco: it.valor_unitario })),
    })),
    valorTotal: sum(itens, (it) => it.total),
    pesoTotal: sum(itens, (it) => it.peso),
  });
  const path = quote.excel_path || `${quote.id}/orcamento.xlsx`;
  await upload(path, excel, XLSX, true);
  if (!quote.excel_path) await supabase.from("orcamentos").update({ excel_path: path }).eq("id", quote.id);
  return excel;
}

// Edição na tela de detalhes (salva na hora)
export async function updateItems(items) {
  const results = await Promise.all(
    items.map(({ id, quantidade, valor_unitario, total }) =>
      supabase.from("orcamento_itens").update({ quantidade, valor_unitario, total }).eq("id", id),
    ),
  );
  fail("Falha ao salvar o item", results.find((r) => r.error)?.error);
}

export async function deleteItem(id) {
  const { error } = await supabase.from("orcamento_itens").delete().eq("id", id);
  fail("Falha ao remover o item", error);
}

// Recalcula valor e peso do orçamento a partir dos itens gravados
export async function saveTotals(id) {
  const { data, error } = await supabase.from("orcamento_itens").select("total, peso").eq("orcamento_id", id);
  fail("Falha ao atualizar o valor do orçamento", error);
  const { error: updateError } = await supabase
    .from("orcamentos")
    .update({ valor_total: sum(data, (it) => Number(it.total)), peso_total: sum(data, (it) => Number(it.peso)) })
    .eq("id", id);
  fail("Falha ao atualizar o valor do orçamento", updateError);
}

// Novo desenho num orçamento salvo: guarda o original e os itens lidos pela IA
export async function addQuoteFile(quoteId, ordem, file, leitura, prices) {
  const path = `${quoteId}/${Date.now()}-${safeName(file.name)}`;
  await upload(path, file, file.type);
  const { data: arquivo, error } = await supabase
    .from("orcamento_arquivos")
    .insert({ orcamento_id: quoteId, ordem, nome: file.name, storage_path: path, cabecalho: leitura.cabecalho })
    .select()
    .single();
  fail("Falha ao adicionar o arquivo", error);
  const rows = leitura.itens.map((it, i) => ({ ...itemFromAi(it, prices), orcamento_id: quoteId, arquivo_id: arquivo.id, ordem: i + 1 }));
  const { data: itens, error: itensError } = rows.length
    ? await supabase.from("orcamento_itens").insert(rows).select()
    : { data: [] };
  fail("Falha ao salvar os materiais do arquivo", itensError);
  return { ...arquivo, itens: itens.sort((x, y) => x.ordem - y.ordem).map(numericItem) };
}

// Remove o desenho (os itens saem junto, em cascata) e o original do Storage
export async function deleteQuoteFile(arquivo) {
  const { error } = await supabase.from("orcamento_arquivos").delete().eq("id", arquivo.id);
  fail("Falha ao remover o arquivo", error);
  if (arquivo.storage_path) await supabase.storage.from(BUCKET).remove([arquivo.storage_path]);
}

// Apaga de vez: banco (arquivos e itens em cascata) e tudo que está em <id>/ no Storage
export async function deleteQuote(id) {
  const { error } = await supabase.from("orcamentos").delete().eq("id", id);
  fail("Falha ao apagar o orçamento", error);
  const { data } = await supabase.storage.from(BUCKET).list(id);
  if (data?.length) await supabase.storage.from(BUCKET).remove(data.map((f) => `${id}/${f.name}`));
}
