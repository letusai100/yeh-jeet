import { NextRequest, NextResponse } from 'next/server'
import { sendTemplate } from '@/src/lib/wa'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const { toPhone, template, params } = await req.json()
  try {
    const r = await sendTemplate(claims.tenant_id, toPhone, template, params || {})
    return NextResponse.json({ ok: true, r })
  } catch (e:any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
