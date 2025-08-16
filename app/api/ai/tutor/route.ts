import { NextRequest, NextResponse } from 'next/server'
import { answerWithRag } from '@/src/lib/rag'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const { query } = await req.json()
  const text = await answerWithRag(claims.tenant_id, query)
  return NextResponse.json({ text })
}
