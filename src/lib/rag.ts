import { adminClient } from "./supabase"
import { geminiClient } from "./ai"

export async function embedText(text: string): Promise<number[]> {
  const genAI = geminiClient()
  // text-embedding-004 outputs 768-dim
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  const res = await model.embedContent(text)
  return res.embedding.values as number[]
}

export async function ingestMaterial(tenant_id: string, material_id: string, content: string) {
  const supabase = adminClient()
  // Chunk simple
  const chunks: string[] = []
  const size = 1500
  for (let i=0; i<content.length; i+=size) {
    chunks.push(content.slice(i, i+size))
  }
  for (const c of chunks) {
    const vec = await embedText(c)
    await supabase.from('ai_chunks').insert({
      tenant_id, material_id, content: c, embedding: vec
    })
  }
}

export async function answerWithRag(tenant_id: string, query: string) {
  const supabase = adminClient()
  // Embed query
  const qVec = await embedText(query)
  // Cosine similarity using pgvector
  const { data: ctx, error } = await supabase.rpc('match_ai_chunks', { query_embedding: qVec, match_tenant_id: tenant_id, match_count: 6 })
  if (error) throw error
  const context = (ctx || []).map((r:any)=>r.content).join("\n---\n").slice(0, 8000)
  const genAI = geminiClient()
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" })
  const prompt = `You are an AI tutor for a coaching institute. Use the context (materials) if relevant, but you can also answer with general knowledge. Be helpful and concise.\n\nContext:\n${context}\n\nQuestion: ${query}\nAnswer:`
  const result = await model.generateContent(prompt)
  return result.response.text()
}
