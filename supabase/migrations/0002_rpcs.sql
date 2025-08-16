create or replace function match_ai_chunks(
  query_embedding vector(768),
  match_tenant_id uuid,
  match_count int default 6
)
returns table (id uuid, content text, similarity float)
language sql stable as $$
  select ai_chunks.id, ai_chunks.content, 1 - (ai_chunks.embedding <=> query_embedding) as similarity
  from ai_chunks
  where ai_chunks.tenant_id = match_tenant_id
  order by ai_chunks.embedding <=> query_embedding
  limit match_count;
$$;
