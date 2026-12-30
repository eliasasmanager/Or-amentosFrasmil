// Regras do orçamento. A IA só lê o desenho; todo cálculo acontece aqui.

// "949,54" -> 949.54 | "33.6" -> 33.6 | "1.234,5" -> 1234.5
export function parseNumber(raw) {
  if (raw == null || raw === "") return null;
  let s = String(raw).replace(/[^\d.,-]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// Quantidade como aparece na lista: "33.6M" é metro, "5" é peça
export function parseQty(raw) {
  const unit = /m\s*$/i.test(String(raw ?? "").trim()) ? "m" : "pç";
  return { qty: parseNumber(raw), unit };
}

const normalize = (s = "") =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toUpperCase();

// Mesmo material = mesma descrição e mesmo diâmetro
export const materialKey = (item) => `${normalize(item.diametro)}|${normalize(item.descricao)}`;

// Quantidade x valor unitário (R$/m por enquanto, também para peças)
export const lineTotal = (qtd, preco) => Math.round((qtd || 0) * (preco || 0) * 100) / 100;

export const sum = (list, pick) => list.reduce((acc, x) => acc + (pick(x) || 0), 0);
