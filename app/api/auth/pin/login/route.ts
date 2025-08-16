import { NextRequest, NextResponse } from 'next/server'
import { verifyPinAndGetSession } from '@/src/lib/auth'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    const { phone, pin, role } = await req.json()
    const { user, dbJwt } = await verifyPinAndGetSession(phone, pin, role)
    // Set httpOnly cookie with a signed token for DB RLS use by server routes (not exposed to client JS)
    cookies().set('lus_session', dbJwt, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60*60*12 })
    return NextResponse.json({ ok: true, role: user.role })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}
