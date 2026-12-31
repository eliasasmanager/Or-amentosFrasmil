import { useEffect, useState } from "react";
import { ArrowLeft, DownloadSimple, Trash } from "@phosphor-icons/react";
import DeleteQuoteModal from "../../components/Modal/DeleteQuoteModal.jsx";
import QuoteEditor from "../NewQuote/QuoteEditor.jsx";
import { readDrawing } from "../../services/gemini.js";
import { loadPrices, savePrice } from "../../services/prices.js";
import {
  addQuoteFile,
  deleteItem,
  deleteQuoteFile,
  exportQuote,
  fileUrls,
  getQuote,
  saveTotals,
  updateItems,
} from "../../services/quotes.js";
import { logUsage } from "../../services/usage.js";
import { lineTotal, materialKey, sum } from "../../utils/quote.js";
import { downloadBlob } from "../../utils/download.js";
import {
  BackButton,
  Body,
  DangerButton,
  Notice,
  Page,
  SaveButton,
  Soft,
  TitleBlock,
  Top,
  TopActions,
  TopInner,
} from "../NewQuote/NewQuote.styles.js";

const allItems = (files) => files.flatMap((f) => f.itens ?? []);

// Figma "Detalhes do orçamento": mesmo editor do novo orçamento, mas cada mudança já é gravada no Supabase.
// Quantidade e valor são gravados ao sair do campo; remover e adicionar arquivos grava na hora.
export default function QuoteDetails({ id, onBack }) {
  const [quote, setQuote] = useState(null);
  const [files, setFiles] = useState([]); // arquivos salvos + os que a IA ainda está lendo
  const [urls, setUrls] = useState({});
  const [prices, setPrices] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getQuote(id)
      .then(async ({ arquivos, ...q }) => {
        setQuote(q);
        setFiles(arquivos.map((a, i) => ({ ...a, status: "ok", open: i === 0 })));
        setUrls(await fileUrls(arquivos.map((a) => a.storage_path).filter(Boolean)));
      })
      .catch((err) => setError(err.message));
    loadPrices()
      .then(setPrices)
      .catch(() => {}); // sem preços salvos os itens novos entram com R$ 0
  }, [id]);

  const fail = (err) => setError(err.message);
  const updateFile = (fileId, patch) => setFiles((list) => list.map((f) => (f.id === fileId ? { ...f, ...patch } : f)));
  const patchItems = (match, patch) =>
    setFiles((list) => list.map((f) => ({ ...f, itens: f.itens?.map((it) => (match(it) ? { ...it, ...patch(it) } : it)) })));
  const persistTotals = () => saveTotals(id).catch(fail);

  async function handleFiles(event) {
    const picked = [...event.target.files];
    event.target.value = "";
    const pending = picked.map((file) => ({
      id: crypto.randomUUID(),
      nome: file.name,
      file,
      url: URL.createObjectURL(file),
      status: "lendo",
      open: false,
    }));
    setFiles((list) => [...list, ...pending]);

    let ordem = Math.max(0, ...files.map((f) => f.ordem ?? 0));
    for (const p of pending) {
      try {
        const leitura = await readDrawing(p.file);
        logUsage(p.nome, leitura.usage);
        const saved = await addQuoteFile(id, ++ordem, p.file, leitura, prices);
        setFiles((list) => list.map((f) => (f.id === p.id ? { ...saved, url: p.url, status: "ok", open: true } : f)));
        persistTotals();
      } catch (err) {
        updateFile(p.id, { status: "erro", erro: err.message, open: true });
      }
    }
  }

  async function removeFile(s) {
    const file = files.find((f) => f.id === s.id);
    try {
      if (file.status === "ok") await deleteQuoteFile(file); // lendo/erro ainda não estão no banco
      setFiles((list) => list.filter((f) => f.id !== s.id));
      if (file.status === "ok") persistTotals();
    } catch (err) {
      fail(err);
    }
  }

  async function removeRow(r) {
    try {
      await deleteItem(r.id);
      setFiles((list) => list.map((f) => ({ ...f, itens: f.itens?.filter((it) => it.id !== r.id) })));
      persistTotals();
    } catch (err) {
      fail(err);
    }
  }

  // Ao sair do campo: grava as linhas mudadas e o novo total do orçamento
  function persist(match) {
    updateItems(allItems(files).filter(match))
      .then(persistTotals)
      .catch(fail);
  }

  async function handleDownload() {
    setBusy(true);
    try {
      const saved = files.filter((f) => f.status === "ok");
      downloadBlob(await exportQuote({ ...quote, arquivos: saved }), `orcamento-${quote.numero}.xlsx`);
      if (!quote.excel_path) setQuote({ ...quote, excel_path: `${quote.id}/orcamento.xlsx` });
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const sections = files.map((f) => ({
    id: f.id,
    arquivo: f.nome,
    url: f.url ?? urls[f.storage_path],
    open: f.open,
    status: f.status,
    erro: f.erro,
    rows: (f.itens ?? []).map((it) => ({
      ...it,
      key: materialKey(it),
      qtd: it.quantidade,
      preco: it.valor_unitario,
    })),
  }));
  const items = allItems(files);

  return (
    <Page>
      <Top>
        <TopInner>
          <BackButton type="button" aria-label="Voltar" onClick={onBack}>
            <ArrowLeft size={24} />
          </BackButton>
          <TitleBlock>
            <h1>Detalhes do orçamento</h1>
            <Soft>Esses são os arquivos e valores que você adicionou nesse orçamento</Soft>
            {error && <Notice role="alert">{error}</Notice>}
          </TitleBlock>
          {quote && (
            <TopActions>
              <DangerButton type="button" onClick={() => setDeleting(true)}>
                Apagar orçamento
                <Trash size={24} />
              </DangerButton>
              <SaveButton type="button" onClick={handleDownload} disabled={busy}>
                {busy ? "Gerando…" : "Baixar planilha"}
                <DownloadSimple size={24} />
              </SaveButton>
            </TopActions>
          )}
        </TopInner>
      </Top>

      <Body>
        {!quote && !error && <Soft>Carregando orçamento…</Soft>}
        {quote && (
          <QuoteEditor
            uploadTitle="Você pode adicionar novos arquivos!"
            uploadText="O orçamento é salvo automaticamente."
            sections={sections}
            valorTotal={sum(items, (it) => it.total)}
            pesoTotal={sum(items, (it) => it.peso)}
            onFiles={handleFiles}
            onRemoveFile={removeFile}
            onToggle={(s) => updateFile(s.id, { open: !s.open })}
            onQty={(r, qtd) => patchItems((it) => it.id === r.id, (it) => ({ quantidade: qtd, total: lineTotal(qtd, it.valor_unitario) }))}
            onQtyBlur={(r) => persist((it) => it.id === r.id)}
            onPrice={(r, valor) =>
              patchItems((it) => materialKey(it) === r.key, (it) => ({ valor_unitario: valor, total: lineTotal(it.quantidade, valor) }))
            }
            onPriceBlur={(r) => {
              persist((it) => materialKey(it) === r.key);
              savePrice(r.key, r, r.preco).catch(fail); // mesmo preço nos próximos orçamentos
            }}
            onRemoveRow={removeRow}
          />
        )}
      </Body>

      {deleting && <DeleteQuoteModal quote={quote} onClose={() => setDeleting(false)} onDeleted={onBack} />}
    </Page>
  );
}
