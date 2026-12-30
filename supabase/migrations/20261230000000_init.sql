-- Sistema de Orçamentos: tabelas, regras de acesso (RLS) e armazenamento dos arquivos.
-- Só usuários logados (equipe) leem e gravam. Cadastro aberto fica desligado no painel.

-- Orçamento: um ou mais desenhos lidos pela IA
create table public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  cliente text,
  os text,
  valor_total numeric(14, 2) not null default 0,
  peso_total numeric(14, 3) not null default 0,
  excel_path text, -- caminho da planilha no bucket "orcamentos"
  criado_por uuid references auth.users (id) default auth.uid(),
  criado_em timestamptz not null default now()
);

-- Cada PDF ou foto enviada no orçamento
create table public.orcamento_arquivos (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos (id) on delete cascade,
  ordem int not null,
  nome text not null,
  storage_path text, -- caminho do arquivo original no bucket "orcamentos"
  cabecalho jsonb, -- dados do carimbo lidos pela IA (desenho, linha, cliente, O.S.)
  criado_em timestamptz not null default now()
);

-- Materiais de cada arquivo, já com as correções do usuário
create table public.orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references public.orcamentos (id) on delete cascade,
  arquivo_id uuid not null references public.orcamento_arquivos (id) on delete cascade,
  ordem int not null,
  descricao text not null,
  diametro text,
  quantidade numeric(14, 3) not null default 0,
  unidade text,
  peso numeric(14, 3) not null default 0,
  valor_unitario numeric(14, 2) not null default 0,
  total numeric(14, 2) not null default 0
);

create index on public.orcamento_arquivos (orcamento_id);
create index on public.orcamento_itens (orcamento_id);

-- Último preço usado por material (chave = diâmetro + descrição normalizados)
create table public.precos_materiais (
  chave text primary key,
  descricao text,
  diametro text,
  valor_unitario numeric(14, 2) not null default 0,
  atualizado_por uuid references auth.users (id) default auth.uid(),
  atualizado_em timestamptz not null default now()
);

-- Consumo da IA a cada leitura (a API do Gemini não informa o saldo restante)
create table public.uso_ia (
  id bigint generated always as identity primary key,
  arquivo text,
  modelo text,
  tokens_entrada int,
  tokens_saida int,
  tokens_total int,
  sucesso boolean not null default true,
  criado_por uuid references auth.users (id) default auth.uid(),
  criado_em timestamptz not null default now()
);

alter table public.orcamentos enable row level security;
alter table public.orcamento_arquivos enable row level security;
alter table public.orcamento_itens enable row level security;
alter table public.precos_materiais enable row level security;
alter table public.uso_ia enable row level security;

create policy "equipe le e grava" on public.orcamentos for all to authenticated using (true) with check (true);
create policy "equipe le e grava" on public.orcamento_arquivos for all to authenticated using (true) with check (true);
create policy "equipe le e grava" on public.orcamento_itens for all to authenticated using (true) with check (true);
create policy "equipe le e grava" on public.precos_materiais for all to authenticated using (true) with check (true);
create policy "equipe le e registra" on public.uso_ia for select to authenticated using (true);
create policy "equipe registra uso" on public.uso_ia for insert to authenticated with check (true);

-- Salva o orçamento inteiro numa transação só: ou grava tudo, ou nada.
-- p: { id, cliente, os, valor_total, peso_total, excel_path,
--      arquivos: [{ nome, storage_path, cabecalho, itens: [{ descricao, diametro, quantidade, unidade, peso, valor_unitario, total }] }] }
create or replace function public.salvar_orcamento(p jsonb)
returns public.orcamentos
language plpgsql
security invoker
set search_path = public
as $$
declare
  orc public.orcamentos;
  arq jsonb;
  arq_id uuid;
  arq_ordem int := 0;
begin
  insert into public.orcamentos (id, cliente, os, valor_total, peso_total, excel_path)
  values (
    coalesce((p->>'id')::uuid, gen_random_uuid()),
    p->>'cliente',
    p->>'os',
    coalesce((p->>'valor_total')::numeric, 0),
    coalesce((p->>'peso_total')::numeric, 0),
    p->>'excel_path'
  )
  returning * into orc;

  for arq in select * from jsonb_array_elements(coalesce(p->'arquivos', '[]'::jsonb)) loop
    arq_ordem := arq_ordem + 1;
    insert into public.orcamento_arquivos (orcamento_id, ordem, nome, storage_path, cabecalho)
    values (orc.id, arq_ordem, arq->>'nome', arq->>'storage_path', arq->'cabecalho')
    returning id into arq_id;

    insert into public.orcamento_itens
      (orcamento_id, arquivo_id, ordem, descricao, diametro, quantidade, unidade, peso, valor_unitario, total)
    select orc.id, arq_id, i.ordinality,
      i.value->>'descricao', i.value->>'diametro',
      coalesce((i.value->>'quantidade')::numeric, 0), i.value->>'unidade',
      coalesce((i.value->>'peso')::numeric, 0),
      coalesce((i.value->>'valor_unitario')::numeric, 0),
      coalesce((i.value->>'total')::numeric, 0)
    from jsonb_array_elements(coalesce(arq->'itens', '[]'::jsonb)) with ordinality as i(value, ordinality);
  end loop;

  return orc;
end;
$$;

revoke execute on function public.salvar_orcamento(jsonb) from public, anon;
grant execute on function public.salvar_orcamento(jsonb) to authenticated;

-- Bucket privado com os PDFs originais e as planilhas geradas: <id do orçamento>/<arquivo>
insert into storage.buckets (id, name, public) values ('orcamentos', 'orcamentos', false)
on conflict (id) do nothing;

create policy "equipe le arquivos de orcamento" on storage.objects
  for select to authenticated using (bucket_id = 'orcamentos');
create policy "equipe envia arquivos de orcamento" on storage.objects
  for insert to authenticated with check (bucket_id = 'orcamentos');
create policy "equipe remove arquivos de orcamento" on storage.objects
  for delete to authenticated using (bucket_id = 'orcamentos');
