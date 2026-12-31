import { CaretDown, CaretUp, Trash, UploadSimple } from "@phosphor-icons/react";
import { formatBRL, formatNumber } from "../../utils/format.js";
import {
  BodyInner,
  CardHead,
  Cell,
  DropZone,
  FileItem,
  FileLink,
  FileList,
  FilesTitle,
  Grid,
  IconButton,
  Input,
  MaterialsCard,
  Notice,
  RemoveLink,
  Section,
  SectionHead,
  SectionToggle,
  Soft,
  Totals,
  UploadCard,
} from "./NewQuote.styles.js";

const itemsLabel = (n) => `${n} ${n === 1 ? "item" : "itens"}`;

// Envio dos desenhos + lista de materiais por arquivo, usada em "Novo orçamento" e em "Detalhes do orçamento".
// sections: [{ id, arquivo, url, open, status: "lendo" | "erro" | "ok", erro, rows: [{ id, descricao, diametro, qtd, unidade, peso, preco, total }] }]
export default function QuoteEditor({
  uploadTitle,
  uploadText,
  sections,
  valorTotal,
  pesoTotal,
  onFiles,
  onRemoveFile,
  onToggle,
  onQty,
  onQtyBlur,
  onPrice,
  onPriceBlur,
  onRemoveRow,
}) {
  return (
    <BodyInner>
      <UploadCard>
        <CardHead $plain>
          <h2>{uploadTitle}</h2>
          <Soft>{uploadText}</Soft>
        </CardHead>
        <DropZone>
          <input type="file" accept="application/pdf,image/*" multiple onChange={onFiles} />
          <UploadSimple size={40} />
          <strong>Clique ou arraste os arquivos aqui!</strong>
          <Soft>Deixe a IA trabalhar para você!</Soft>
        </DropZone>
        <FilesTitle>Os arquivos importados irão aparecer aqui:</FilesTitle>
        <FileList>
          {sections.map((d) => (
            <FileItem key={d.id}>
              <FileLink href={d.url} target="_blank" rel="noreferrer" title={`Abrir ${d.arquivo} em outra aba`}>
                {d.arquivo} (
                {d.status === "lendo" ? "lendo…" : d.status === "erro" ? "erro na leitura" : itemsLabel(d.rows.length)})
              </FileLink>
              <IconButton type="button" aria-label={`Remover ${d.arquivo}`} onClick={() => onRemoveFile(d)}>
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
                <SectionToggle type="button" aria-expanded={s.open} onClick={() => onToggle(s)}>
                  <span>{s.arquivo}</span>
                </SectionToggle>
                {s.open && (
                  <RemoveLink type="button" onClick={() => onRemoveFile(s)}>
                    Remover arquivo
                  </RemoveLink>
                )}
                <IconButton
                  type="button"
                  aria-label={s.open ? "Recolher" : "Expandir"}
                  aria-expanded={s.open}
                  onClick={() => onToggle(s)}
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
                        onChange={(e) => onQty(r, e.target.value === "" ? 0 : Number(e.target.value))}
                        onBlur={() => onQtyBlur?.(r)}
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
                        onChange={(e) => onPrice(r, e.target.value === "" ? 0 : Number(e.target.value))}
                        onBlur={() => onPriceBlur(r)}
                      />
                      <Cell role="cell">{formatBRL(r.total)}</Cell>
                      <IconButton type="button" aria-label={`Remover ${r.descricao}`} onClick={() => onRemoveRow(r)}>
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
  );
}
