import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/src/lib/supabase'
import { sendTemplate } from '@/src/lib/wa'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const { material_id, title, link, phones } = await req.json()
  const supabase = adminClient()
  // record message to selected phones
  for (const p of phones as string[]) {
    await sendTemplate(claims.tenant_id, p, 'materials_shared_v1', { title, link })
  }
  await supabase.from('audit_logs').insert({
    tenant_id: claims.tenant_id, actor_user_id: claims.user_id, action: 'MATERIALS_SHARE', entity: 'materials', entity_id: material_id
  })
  return NextResponse.json({ ok: true })
}
