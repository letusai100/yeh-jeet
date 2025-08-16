import { NextRequest, NextResponse } from 'next/server'
import { sendTemplate } from '@/src/lib/wa'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const { student_name, month, link, parent_phone } = await req.json()
  await sendTemplate(claims.tenant_id, parent_phone, 'report_ready_v1', { student_name, month, link })
  return NextResponse.json({ ok: true })
}
