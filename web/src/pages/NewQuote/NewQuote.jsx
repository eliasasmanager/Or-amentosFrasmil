import { useEffect, useState } from "react";
import { ArrowLeft, CaretDown, CaretUp, Check, Trash, UploadSimple } from "@phosphor-icons/react";
import { readDrawing } from "../../services/gemini.js";
import { loadPrices, savePrice } from "../../services/prices.js";
import { saveQuote } from "../../services/quotes.js";
import { logUsage } from "../../services/usage.js";
import { lineTotal, materialKey, parseNumber, parseQty, sum } from "../../utils/quote.js";
import { formatBRL, formatNumber } from "../../utils/format.js";
import {
  BackButton,
  Body,
  BodyInner,
  CardHead,
  Cell,
  DropZone,
  FileItem,
  FileLink,
  FileList,
  FilesTitle,
  Footer,
  FooterInner,
  Grid,
  IconButton,
  Input,
  MaterialsCard,
  Notice,
  Page,
  RemoveLink,
  SaveArea,
  SaveButton,
  SaveStatus,
  Section,
  SectionHead,
  SectionToggle,
  Soft,
  TitleBlock,
  Top,
  TopInner,
  Totals,
  UploadCard,
} from "./NewQuote.styles.js";

const itemsLabel = (n) => `${n} ${n === 1 ? "item" : "itens"}`;

// Tela "Novo orçamento" (Figma "Frasmil"): envia os desenhos, a IA lê a lista de materiais
// de cada um e o usuário confere quantidades e valores, arquivo por arquivo.
// "Salvar orçamento" grava no Supabase e baixa a planilha. O botão voltar ainda não faz nada.
export default function NewQuote() {
  const [drawings, setDrawings] = useState([]);
  const [edits, setEdits] = useState({}); // ajustes por linha ("arquivo:índice"): { qtd, removed }
  const [prices, setPrices] = useState({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { tone: "ok" | "erro", text }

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
  const setPrice = (key, value) => setPrices((p) => ({ ...p, [key]: value === "" ? 0 : Number(value) }));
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

    setSaving(true);
    setStatus(null);
    try {
      const { numero, excel } = await saveQuote({ sections: ready, valorTotal, pesoTotal });
      const link = Object.assign(document.createElement("a"), {
        href: URL.createObjectURL(excel),
        download: `orcamento-${numero}.xlsx`,
      });
      link.click();
      URL.revokeObjectURL(link.href);
      setStatus({ tone: "ok", text: `Orçamento nº ${numero} salvo. A planilha foi baixada.` });
    } catch (err) {
      setStatus({ tone: "erro", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Top>
        <TopInner>
          <BackButton type="button" aria-label="Voltar">
            <ArrowLeft size={24} />
          </BackButton>
          <TitleBlock>
            <h1>Novo orçamento</h1>
            <Soft>Realizando seus orçamentos de forma prática e rápida.</Soft>
          </TitleBlock>
        </TopInner>
      </Top>

      <Body>
        <BodyInner>
          <UploadCard>
            <CardHead $plain>
              <h2>Faça o upload dos arquivos em PDF aqui</h2>
              <Soft>Os arquivos devem ter um tamanho máximo de 100mb.</Soft>
            </CardHead>
            <DropZone>
              <input type="file" accept="application/pdf,image/*" multiple onChange={handleFiles} />
              <UploadSimple size={40} />
              <strong>Clique ou arraste os arquivos aqui!</strong>
              <Soft>Deixe a IA trabalhar para você!</Soft>
            </DropZone>
            <FilesTitle>Os arquivos importados irão aparecer aqui:</FilesTitle>
            <FileList>
              {drawings.map((d) => (
                <FileItem key={d.id}>
                  <FileLink href={d.url} target="_blank" rel="noreferrer" title={`Abrir ${d.arquivo} em outra aba`}>
                    {d.arquivo} (
                    {d.status === "lendo" ? "lendo…" : d.status === "erro" ? "erro na leitura" : itemsLabel(d.itens.length)})
                  </FileLink>
                  <IconButton type="button" aria-label={`Remover ${d.arquivo}`} onClick={() => removeDrawing(d)}>
                    <Trash size={20} />
                  </IconButton>
                </FileItem>
              ))}
            </FileList>
          </UploadCard>

          <MaterialsCard>
            <CardHead>
              <h2>Lista de materiais</h2>
              <Soft>Essa é a lista completa de materiais dos PDFs importados</Soft>
            </CardHead>

            <div>
              {sections.length === 0 && (
                <Section>
                  <Soft>Os materiais lidos dos PDFs aparecem aqui para conferência.</Soft>
                </Section>
              )}
              {sections.map((s) => (
                <Section key={s.id}>
                  <SectionHead>
                    <SectionToggle type="button" aria-expanded={s.open} onClick={() => update(s.id, { open: !s.open })}>
                      <span>{s.arquivo}</span>
                    </SectionToggle>
                    {s.open && (
                      <RemoveLink type="button" onClick={() => removeDrawing(s)}>
                        Remover arquivo
                      </RemoveLink>
                    )}
                    <IconButton
                      type="button"
                      aria-label={s.open ? "Recolher" : "Expandir"}
                      aria-expanded={s.open}
                      onClick={() => update(s.id, { open: !s.open })}
                    >
                      {s.open ? <CaretUp size={24} /> : <CaretDown size={24} />}
                    </IconButton>
                  </SectionHead>

                  {s.open && s.status === "lendo" && <Soft>Lendo o desenho…</Soft>}
                  {s.open && s.status === "erro" && <Notice>{s.erro}</Notice>}
                  {s.open && s.status === "ok" && s.rows.length === 0 && <Soft>Nenhum material encontrado neste arquivo.</Soft>}
                  {s.open && s.rows.length > 0 && (
                    <Grid role="table" aria-label={`Materiais de ${s.arquivo}`}>
                      <div role="row">
                        {["Descrição", "Ø", "Qtd", "Un.", "Peso (kg)", "Valor unit. (R$/m)", "Total"].map((h) => (
                          <Soft key={h} role="columnheader">
                            {h}
                          </Soft>
                        ))}
                        <span />
                      </div>
                      {s.rows.map((r) => (
                        <div role="row" key={r.id}>
                          <Cell role="cell" title={r.descricao} $ellipsis>
                            {r.descricao}
                          </Cell>
                          <Cell role="cell">{r.diametro}</Cell>
                          <Input
                            type="number"
                            inputMode="decimal"
                            step="any"
                            min="0"
                            placeholder="Qtd"
                            aria-label={`Quantidade de ${r.descricao}`}
                            value={r.qtd}
                            onChange={(e) => edit(r.id, { qtd: e.target.value === "" ? 0 : Number(e.target.value) })}
                          />
                          <Cell role="cell">{r.unidade}</Cell>
                          <Cell role="cell">{formatNumber(r.peso)}</Cell>
                          <Input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min="0"
                            placeholder="Adicione um valor"
                            aria-label={`Valor unitário de ${r.descricao}`}
                            value={r.preco || ""}
                            onChange={(e) => setPrice(r.key, e.target.value)}
                            onBlur={() => persistPrice(r)}
                          />
                          <Cell role="cell">{formatBRL(r.total)}</Cell>
                          <IconButton type="button" aria-label={`Remover ${r.descricao}`} onClick={() => edit(r.id, { removed: true })}>
                            <Trash size={20} />
                          </IconButton>
                        </div>
                      ))}
                    </Grid>
                  )}
                </Section>
              ))}
            </div>

            <Totals>
              <div>
                <h3>Valor final</h3>
                <strong>{formatBRL(valorTotal)}</strong>
              </div>
              <div>
                <span>Peso total:</span>
                <b>{formatNumber(pesoTotal)} kg</b>
              </div>
            </Totals>
          </MaterialsCard>
        </BodyInner>
      </Body>

      <Footer>
        <FooterInner>
          <TitleBlock $small>
            <h2>Seus orçamentos utilizam IA para serem lidos!</h2>
            <Soft>A IA pode cometer erros, verifique todas as informações antes de fechar seu orçamento.</Soft>
          </TitleBlock>
          <SaveArea>
            <SaveButton type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Salvando…" : "Salvar orçamento"}
              <Check size={24} />
            </SaveButton>
            {status && (
              <SaveStatus role="status" $tone={status.tone}>
                {status.text}
              </SaveStatus>
            )}
          </SaveArea>
        </FooterInner>
      </Footer>
    </Page>
  );
}
