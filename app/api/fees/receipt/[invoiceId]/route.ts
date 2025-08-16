import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/src/lib/supabase'
import { sendTemplate } from '@/src/lib/wa'
import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'

export async function POST(req: NextRequest, { params }: { params: { invoiceId: string }}) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const supabase = adminClient()
  const { data: inv, error } = await supabase.from('invoices').select('*, students(full_name,parent_phone,tenant_id)').eq('id', params.invoiceId).single()
  if (error || !inv) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
  const amount = (inv.amount_cents/100).toFixed(2)
  const date = new Date().toISOString().slice(0,10)
  await sendTemplate(claims.tenant_id, inv.students.parent_phone, 'fee_receipt_v1', {
    student_name: inv.students.full_name, amount, date
  })
  return NextResponse.json({ ok: true })
}
