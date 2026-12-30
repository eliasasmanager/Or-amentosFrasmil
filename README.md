# Sistema de Orçamentos

Lê a lista de materiais dos desenhos (PDF ou foto) com IA e calcula o orçamento.
A IA só faz a leitura; o cálculo é feito no código (`web/src/utils/quote.js`).

| Pasta | O que é |
|---|---|
| `supabase/migrations/` | Tabelas, regras de acesso (RLS), função `salvar_orcamento` e bucket `orcamentos` |
| `web/` | Sistema em React (Vite + styled-components) |
| `supabase/functions/ler-desenho/` | Edge Function que chama a IA (Gemini) com a chave guardada no Supabase |
| `web/src/services/gemini.js` | Envia o arquivo para a Edge Function `ler-desenho` |
| `web/src/services/quotes.js` | Salvar orçamento: arquivos no Storage, dados no banco e planilha Excel |
| `web/src/utils/quote.js` | Regras de cálculo (qtd × R$/m) |

## Banco de dados

Projeto Supabase em São Paulo (`sa-east-1`). O SQL de `supabase/migrations/20261230000000_init.sql`
já foi executado no SQL Editor. Para um projeto novo, cole e execute o mesmo arquivo.

Tabelas: `orcamentos`, `orcamento_arquivos`, `orcamento_itens`, `precos_materiais` e `uso_ia`.
Arquivos (PDFs originais e planilhas) ficam no bucket privado `orcamentos`, em `<id do orçamento>/`.

## Leitura com IA (Edge Function)

A função `ler-desenho` já está publicada no Supabase (Edge Functions). Ela precisa do segredo:

- Supabase > **Edge Functions > Secrets**: `GEMINI_API_KEY` = chave do Google AI Studio.
- Opcional: `GEMINI_MODEL` para trocar o modelo (padrão `gemini-3-flash-preview`).

Para alterar a função, edite `supabase/functions/ler-desenho/index.ts` e publique de novo
(pelo editor do painel ou com `supabase functions deploy ler-desenho`).

## Usuários

1. Supabase > **Authentication > Sign In / Providers**: desative "Allow new users to sign up".
2. **Authentication > Users > Add user**: crie o usuário (e-mail e senha) de cada pessoa da equipe.

## Rodar localmente

```bash
cd web
cp .env.example .env.local   # URL e anon key do Supabase
npm install
npm run check                # confere as regras de cálculo
npm run dev
```

## Próximos passos

- Histórico de orçamentos salvos (reabrir, baixar de novo) e métricas em R$.
