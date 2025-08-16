import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/src/lib/supabase'
import { sendTemplate } from '@/src/lib/wa'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  const token = cookies().get('lus_session')?.value
  if (!token) return NextResponse.json({ error: 'Not auth' }, { status: 401 })
  const claims = jwt.decode(token) as any
  const supabase = adminClient()
  const { session_id, date } = await req.json()
  const { data: rows, error } = await supabase
    .from('attendance')
    .select('id, student_id, status, students(full_name,parent_phone,tenant_id)')
    .eq('session_id', session_id)
    .eq('tenant_id', claims.tenant_id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  const absentees = (rows||[]).filter((r:any)=>r.status==='ABSENT')
  for (const a of absentees) {
    if (a.students?.parent_phone) {
      await sendTemplate(claims.tenant_id, a.students.parent_phone, 'attendance_absent_parent_v1', {
        student_name: a.students.full_name,
        date
      })
      await supabase.from('attendance').update({ notified: true, notified_at: new Date().toISOString() }).eq('id', a.id)
    }
  }
  return NextResponse.json({ ok: true, count: absentees.length })
}
