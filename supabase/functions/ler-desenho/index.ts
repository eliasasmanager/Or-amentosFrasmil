// Lê o desenho com a IA (Gemini). A chave fica nos segredos do Supabase, nunca no navegador.
// Só usuários logados chamam: a chave anon é pública, então conferimos o usuário antes de gastar a cota.
// Para trocar de IA, mude só este arquivo.
const KEY = Deno.env.get("GEMINI_API_KEY");
const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3-flash-preview";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Recebe { data: base64 do arquivo, mimeType } e devolve { cabecalho, itens, usage }
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!KEY) return json({ error: "Falta o segredo GEMINI_API_KEY no Supabase" }, 500);

  const who = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { Authorization: req.headers.get("Authorization") ?? "", apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
  });
  if (!who.ok) return json({ error: "Faça login para ler desenhos" }, 401);

  const { data, mimeType } = await req.json().catch(() => ({}));
  if (!data || !mimeType) return json({ error: "Arquivo não enviado" }, 400);

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ inline_data: { mime_type: mimeType, data } }, { text: PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA },
    }),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const limite = res.status === 429;
    return json(
      { error: limite ? "Limite de leituras da IA atingido. Tente de novo em alguns minutos." : body.error?.message || `Erro ${res.status} na leitura` },
      limite ? 429 : 502,
    );
  }

  const out = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!out) return json({ error: "A IA não devolveu resposta para este arquivo" }, 502);

  const u = body.usageMetadata ?? {};
  return json({
    ...JSON.parse(out),
    usage: { modelo: MODEL, entrada: u.promptTokenCount, saida: u.candidatesTokenCount, total: u.totalTokenCount },
  });
});
