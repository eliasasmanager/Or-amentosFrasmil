-- Status do orçamento: base do card "Em orçamentos aprovados" da Home.
-- A aprovação em si entra com a tela Detalhes do orçamento.
alter table public.orcamentos
  add column status text not null default 'pendente'
  check (status in ('pendente', 'aprovado'));

create index on public.orcamentos (criado_em desc);
