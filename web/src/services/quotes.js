import { supabase } from "./supabaseClient.js";
import { buildQuoteExcel } from "./excel.js";

const BUCKET = "orcamentos";

// Nome seguro para o Storage (sem acentos, espaços ou símbolos como Ø)
const safeName = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w.-]+/g, "_");

async function upload(path, body, contentType) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType });
  if (error) throw new Error(`Falha ao enviar ${path.split("/").pop()}: ${error.message}`);
}

// Salva o orçamento: arquivos originais no Storage, dados no banco (numa transação só)
// e a planilha gerada. Devolve { numero, excel } — excel é o Blob para baixar.
// shortcut: se o banco falhar depois do envio, os arquivos ficam sem orçamento no Storage; limpar quando houver tela de histórico.
export async function saveQuote({ sections, valorTotal, pesoTotal }) {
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
  await upload(excelPath, excel, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

  return { numero: orc.numero, excel };
}
