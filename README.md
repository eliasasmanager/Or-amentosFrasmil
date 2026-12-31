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
já foi executado no SQL Editor. Para um projeto novo, execute os arquivos de `supabase/migrations/`
em ordem (o nome começa pela data).

Tabelas: `orcamentos`, `orcamento_arquivos`, `orcamento_itens`, `precos_materiais` e `uso_ia`.
Arquivos (PDFs originais e planilhas) ficam no bucket privado `orcamentos`, em `<id do orçamento>/`.

## Leitura com IA (Edge Function)

A função `ler-desenho` já está publicada no Supabase (Edge Functions). Ela precisa do segredo:

- Supabase > **Edge Functions > Secrets**: `GEMINI_API_KEY` = chave do Google AI Studio.
- Opcional: `GEMINI_MODEL` para trocar o modelo (padrão `gemini-3-flash-preview`).

Para alterar a função, edite `supabase/functions/ler-desenho/index.ts` e publique de novo
(pelo editor do painel ou com `supabase functions deploy ler-desenho`).

## Acesso e recuperação de senha

- Login com e-mail e senha (Supabase Auth). Cadastro aberto desligado: usuários criados no painel.
- "Esqueci minha senha": o Supabase envia um código de 6 dígitos (template **Reset Password** com `{{ .Token }}`),
  válido por 15 minutos (**Email OTP Expiration** = 900), pelo SMTP do Gmail `frasmil.orcamento@gmail.com`.
- Nome mostrado no menu: `user_metadata.nome` do usuário (Authentication > Users), ou o começo do e-mail.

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

## Telas

- **Início**: cards do mês e a lista de orçamentos.
- **Orçamentos**: lista completa, com busca por nome, período e 10 por página (busca e paginação no Supabase).
  Ações: baixar planilha (gerada na hora com os dados atuais), ver detalhes e apagar (com confirmação; apaga banco e Storage).
- **Novo orçamento**: envio dos desenhos, conferência e "Salvar orçamento", que pede o nome no modal.
- **Detalhes do orçamento**: mesmo editor, mas cada mudança é gravada na hora
  (quantidade e valor ao sair do campo). Um orçamento sem arquivos continua existindo até ser apagado.

## Próximos passos

- Aprovar orçamento (o card "Em orçamentos aprovados" fica em R$ 0 até lá) e métricas em R$.
