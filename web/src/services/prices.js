import { supabase } from "./supabaseClient.js";

// Último preço usado para cada material, compartilhado pela equipe.
// Devolve { [chave]: valor }
export async function loadPrices() {
  const { data, error } = await supabase.from("precos_materiais").select("chave, valor_unitario");
  if (error) throw error;
  return Object.fromEntries(data.map((p) => [p.chave, Number(p.valor_unitario)]));
}

export async function savePrice(chave, item, valor) {
  const { error } = await supabase.from("precos_materiais").upsert({
    chave,
    descricao: item.descricao,
    diametro: item.diametro,
    valor_unitario: valor,
    atualizado_em: new Date().toISOString(),
  });
  if (error) throw error;
}
