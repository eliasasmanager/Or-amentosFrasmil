import { supabase } from "./supabaseClient.js";

// Leitura do desenho com a IA. A chamada à IA acontece na Edge Function "ler-desenho"
// (supabase/functions/ler-desenho), onde a chave fica guardada; aqui só enviamos o arquivo.

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

// Devolve { cabecalho: {...}, itens: [{ item, qtd, diametro, descricao, peso }], usage: { modelo, entrada, saida, total } }
export async function readDrawing(file) {
  const { data, error } = await supabase.functions.invoke("ler-desenho", {
    body: { data: await toBase64(file), mimeType: file.type },
  });
  if (error) {
    const body = await error.context?.json?.().catch(() => null);
    throw new Error(body?.error || error.message);
  }
  return data;
}
