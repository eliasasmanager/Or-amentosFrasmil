import { supabase } from "./supabaseClient.js";

// Registra quantos tokens cada leitura gastou (a API não informa o saldo restante).
// Falhar aqui não pode atrapalhar o orçamento, então o erro só vai para o console.
export async function logUsage(arquivo, usage) {
  if (!usage) return;
  const { error } = await supabase.from("uso_ia").insert({
    arquivo,
    modelo: usage.modelo,
    tokens_entrada: usage.entrada,
    tokens_saida: usage.saida,
    tokens_total: usage.total,
  });
  if (error) console.warn("Não foi possível registrar o uso da IA", error);
}
