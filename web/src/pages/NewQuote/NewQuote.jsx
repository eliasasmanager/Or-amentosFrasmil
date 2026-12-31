import { useEffect, useState } from "react";
import { ArrowLeft, Check, FloppyDisk } from "@phosphor-icons/react";
import Modal, { ModalButton, ModalError, ModalInput } from "../../components/Modal/Modal.jsx";
import QuoteEditor from "./QuoteEditor.jsx";
import { readDrawing } from "../../services/gemini.js";
import { loadPrices, savePrice } from "../../services/prices.js";
import { saveQuote } from "../../services/quotes.js";
import { logUsage } from "../../services/usage.js";
import { lineTotal, materialKey, parseNumber, parseQty, sum } from "../../utils/quote.js";
import { downloadBlob } from "../../utils/download.js";
import {
  BackButton,
  Body,
  Footer,
  FooterInner,
  Page,
  SaveArea,
  SaveButton,
  SaveStatus,
  Soft,
  TitleBlock,
  Top,
  TopInner,
} from "./NewQuote.styles.js";

// Tela "Novo orçamento" (Figma "Frasmil"): envia os desenhos, a IA lê a lista de materiais
// de cada um e o usuário confere quantidades e valores, arquivo por arquivo.
// "Salvar orçamento" pede o nome (modal), grava no Supabase, baixa a planilha e volta para a lista.
export default function NewQuote({ onBack, onSaved }) {
  const [drawings, setDrawings] = useState([]);
  const [edits, setEdits] = useState({}); // ajustes por linha ("arquivo:índice"): { qtd, removed }
  const [prices, setPrices] = useState({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { tone: "ok" | "erro", text }
  const [naming, setNaming] = useState(false);
  const [nome, setNome] = useState("");

  useEffect(() => {
    loadPrices()
      .then(setPrices)
      .catch((err) => setStatus({ tone: "erro", text: `Não foi possível carregar os preços: ${err.message}` }));
  }, []);

  const update = (id, patch) => setDrawings((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  async function handleFiles(event) {
    const files = [...event.target.files];
    event.target.value = ""; // permite enviar o mesmo arquivo de novo
    const isFirst = drawings.length === 0;
    const added = files.map((file, i) => ({
      id: crypto.randomUUID(),
      arquivo: file.name,
      status: "lendo",
      file,
      url: URL.createObjectURL(file),
      open: isFirst && i === 0,
    }));
    setDrawings((list) => [...list, ...added]);

    // Um por vez: a camada gratuita da IA limita pedidos por minuto
    for (const d of added) {
      try {
        const { cabecalho, itens, usage } = await readDrawing(d.file);
        update(d.id, { status: "ok", cabecalho, itens });
        logUsage(d.arquivo, usage);
      } catch (err) {
        update(d.id, { status: "erro", erro: err.message });
      }
    }
  }

  function removeDrawing(d) {
    URL.revokeObjectURL(d.url);
    setDrawings((list) => list.filter((x) => x.id !== d.id));
  }

  // Linhas de cada desenho, já com as correções do usuário e o preço salvo do material
  const sections = drawings.map((d) => {
    const rows = (d.itens ?? [])
      .map((it, i) => {
        const id = `${d.id}:${i}`;
        const { qty, unit } = parseQty(it.qtd);
        const key = materialKey(it);
        const qtd = edits[id]?.qtd ?? qty ?? 0;
        const preco = prices[key] ?? 0;
        return { id, key, ...it, unidade: unit, qtd, preco, peso: parseNumber(it.peso) ?? 0, total: lineTotal(qtd, preco) };
      })
      .filter((r) => !edits[r.id]?.removed);
    return { ...d, rows };
  });
  const allRows = sections.flatMap((s) => s.rows);
  const valorTotal = sum(allRows, (r) => r.total);
  const pesoTotal = sum(allRows, (r) => r.peso);

  const edit = (id, patch) => setEdits((e) => ({ ...e, [id]: { ...e[id], ...patch } }));
  // Grava o preço quando o usuário sai do campo, para não salvar a cada tecla
  const persistPrice = (row) =>
    savePrice(row.key, row, row.preco).catch((err) =>
      setStatus({ tone: "erro", text: `Não foi possível salvar o preço: ${err.message}` }),
    );

  async function handleSave() {
    const ready = sections.filter((s) => s.status === "ok" && s.rows.length > 0);
    if (drawings.some((d) => d.status === "lendo")) {
      return setStatus({ tone: "erro", text: "Aguarde a leitura de todos os arquivos." });
    }
    if (ready.length === 0) {
      return setStatus({ tone: "erro", text: "Envie ao menos um arquivo com materiais para salvar." });
    }

    setStatus(null);
    setNaming(true); // o nome vem do modal "Salve seu orçamento"
  }

  async function saveNamed(e) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const ready = sections.filter((s) => s.status === "ok" && s.rows.length > 0);
      const { numero, excel } = await saveQuote({ nome: nome.trim(), sections: ready, valorTotal, pesoTotal });
      downloadBlob(excel, `orcamento-${numero}.xlsx`);
      onSaved();
    } catch (err) {
      setStatus({ tone: "erro", text: err.message });
      setSaving(false);
    }
  }

  return (
    <Page>
      <Top>
        <TopInner>
          <BackButton type="button" aria-label="Voltar" onClick={onBack}>
            <ArrowLeft size={24} />
          </BackButton>
          <TitleBlock>
            <h1>Novo orçamento</h1>
            <Soft>Realizando seus orçamentos de forma prática e rápida.</Soft>
          </TitleBlock>
        </TopInner>
      </Top>

      <Body>
        <QuoteEditor
          uploadTitle="Faça o upload dos arquivos em PDF aqui"
          uploadText="Os arquivos devem ter um tamanho máximo de 100mb."
          sections={sections}
          valorTotal={valorTotal}
          pesoTotal={pesoTotal}
          onFiles={handleFiles}
          onRemoveFile={removeDrawing}
          onToggle={(s) => update(s.id, { open: !s.open })}
          onQty={(r, qtd) => edit(r.id, { qtd })}
          onPrice={(r, value) => setPrices((p) => ({ ...p, [r.key]: value }))}
          onPriceBlur={persistPrice}
          onRemoveRow={(r) => edit(r.id, { removed: true })}
        />
      </Body>

      <Footer>
        <FooterInner>
          <TitleBlock $small>
            <h2>Seus orçamentos utilizam IA para serem lidos!</h2>
            <Soft>A IA pode cometer erros, verifique todas as informações antes de fechar seu orçamento.</Soft>
          </TitleBlock>
          <SaveArea>
            <SaveButton type="button" onClick={handleSave}>
              Salvar orçamento
              <Check size={24} />
            </SaveButton>
            {status && !naming && (
              <SaveStatus role="status" $tone={status.tone}>
                {status.text}
              </SaveStatus>
            )}
          </SaveArea>
        </FooterInner>
      </Footer>

      {naming && (
        <Modal
          icon={FloppyDisk}
          title="Salve seu orçamento"
          text="Insira um nome para encontrar esse orçamento depois."
          onClose={() => !saving && setNaming(false)}
        >
          <form onSubmit={saveNamed}>
            <ModalInput
              autoFocus
              required
              maxLength={120}
              placeholder="Insira um nome para o orçamento"
              aria-label="Nome do orçamento"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
            {status?.tone === "erro" && <ModalError role="alert">{status.text}</ModalError>}
            <ModalButton type="submit" disabled={saving || !nome.trim()}>
              {saving ? "Salvando…" : "Salvar"}
            </ModalButton>
          </form>
        </Modal>
      )}
    </Page>
  );
}
