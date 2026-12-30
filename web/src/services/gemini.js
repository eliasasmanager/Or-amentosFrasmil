// Leitura do desenho com a IA (Gemini). Único arquivo que conhece o fornecedor:
// para trocar de IA, mude só este arquivo mantendo o formato de retorno.
// shortcut: chamada direto do navegador com a chave no .env.local; vai para uma Edge Function antes do deploy.
const KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = import.meta.env.VITE_GEMINI_MODEL || "gemini-3-flash-preview";

const PROMPT = `Este arquivo é um desenho técnico de tubulação (isométrico).
1. Encontre a tabela "LISTA DE MATERIAIS". Ela pode estar em qualquer parte da folha.
   Devolva cada linha da tabela, na ordem, copiando os textos exatamente como estão escritos:
   item, qtd (ex.: "33.6M" ou "5"), diametro (ex.: 6"), descricao e peso.
2. Do carimbo/legenda, devolva: os (O.S.), cliente, titulo, linha, desenho (número do desenho) e revisao.
Nunca invente valores. Se um campo não existir ou estiver ilegível, use null.
Se não houver lista de materiais, devolva itens vazio.`;

const text = { type: "STRING", nullable: true };
const SCHEMA = {
  type: "OBJECT",
  properties: {
    cabecalho: {
      type: "OBJECT",
      properties: { os: text, cliente: text, titulo: text, linha: text, desenho: text, revisao: text },
    },
    itens: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { item: text, qtd: text, diametro: text, descricao: text, peso: text },
        required: ["qtd", "descricao"],
      },
    },
  },
  required: ["cabecalho", "itens"],
};

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

// Devolve { cabecalho: {...}, itens: [{ item, qtd, diametro, descricao, peso }], usage: { modelo, entrada, saida, total } }
export async function readDrawing(file) {
  if (!KEY) throw new Error("Falta VITE_GEMINI_API_KEY no .env.local");

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ inline_data: { mime_type: file.type, data: await toBase64(file) } }, { text: PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA },
    }),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error?.message || `Erro ${res.status} na leitura`);

  const out = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!out) throw new Error("A IA não devolveu resposta para este arquivo");
  const u = body.usageMetadata ?? {};
  return {
    ...JSON.parse(out),
    usage: { modelo: MODEL, entrada: u.promptTokenCount, saida: u.candidatesTokenCount, total: u.totalTokenCount },
  };
}
