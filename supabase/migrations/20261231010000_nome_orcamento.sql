-- Nome do orçamento (modal "Salve seu orçamento") e tela de detalhes.

alter table public.orcamentos add column nome text;

-- salvar_orcamento passa a gravar o nome: p ganha { nome }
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
  insert into public.orcamentos (id, nome, cliente, os, valor_total, peso_total, excel_path)
  values (
    coalesce((p->>'id')::uuid, gen_random_uuid()),
    nullif(trim(p->>'nome'), ''),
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

-- "Baixar planilha" regrava a planilha no mesmo caminho (upsert no Storage precisa de update)
create policy "equipe atualiza arquivos de orcamento" on storage.objects
  for update to authenticated using (bucket_id = 'orcamentos') with check (bucket_id = 'orcamentos');
