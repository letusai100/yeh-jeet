import { NextRequest, NextResponse } from 'next/server'
import { changeOwnPin } from '@/src/lib/auth'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  try {
    const { newPin } = await req.json()
    await changeOwnPin(claims.user_id, newPin)
    return NextResponse.json({ ok: true })
  } catch (e:any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
