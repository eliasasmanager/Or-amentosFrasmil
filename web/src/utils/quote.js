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

// Cards da Home: valor total, valor aprovado e quantidade de orçamentos
export function summarize(quotes) {
  return {
    total: sum(quotes, (q) => q.valor_total),
    aprovado: sum(quotes.filter((q) => q.status === "aprovado"), (q) => q.valor_total),
    quantidade: quotes.length,
  };
}

export const startOfMonth = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), 1);
export const daysAgo = (days, now = new Date()) => new Date(now.getTime() - days * 86400000);

// Nome na lista: o digitado ao salvar; nos orçamentos antigos, o cliente do carimbo ou a O.S.
export const quoteName = (q) => q.nome || q.cliente || (q.os ? `O.S. ${q.os}` : `Orçamento nº ${q.numero}`);

// Item lido pela IA no formato do banco, com o último preço salvo do material
export function itemFromAi(it, prices = {}) {
  const { qty, unit } = parseQty(it.qtd);
  const valor = prices[materialKey(it)] ?? 0;
  return {
    descricao: it.descricao,
    diametro: it.diametro,
    quantidade: qty ?? 0,
    unidade: unit,
    peso: parseNumber(it.peso) ?? 0,
    valor_unitario: valor,
    total: lineTotal(qty, valor),
  };
}

// Botões da paginação: 1 2 3 4 … 14 (null = reticências)
export function pageList(current, count) {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  const keep = new Set([1, count, current - 1, current, current + 1, ...(current <= 3 ? [2, 3, 4] : []), ...(current >= count - 2 ? [count - 3, count - 2, count - 1] : [])]);
  const pages = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  return pages.flatMap((p, i) => (i && p - pages[i - 1] > 1 ? [null, p] : [p]));
}
