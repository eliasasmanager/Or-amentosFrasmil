const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const num = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export const formatBRL = (value) => brl.format(value || 0);
export const formatNumber = (value) => num.format(value || 0);
export const formatDate = (iso) => new Date(iso).toLocaleDateString("pt-BR");
