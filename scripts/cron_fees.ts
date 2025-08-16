import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { sendTemplate } from '../src/lib/wa'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function main() {
  // Find invoices due in next 3 days or overdue
  const today = new Date()
  const in3 = new Date(today.getTime() + 3*24*3600*1000)
  const { data: invoices, error } = await supabase
    .from('invoices')
    .select('*, students(full_name,parent_phone,tenant_id)')
  if (error) throw error

  for (const inv of invoices || []) {
    const due = new Date(inv.due_date)
    const student = inv.students
    if (!student?.parent_phone) continue

    if (inv.status !== 'PAID' && due >= today && due <= in3) {
      await sendTemplate(student.tenant_id, student.parent_phone, 'fee_due_reminder_v1', {
        student_name: student.full_name,
        amount: (inv.amount_cents/100).toFixed(2),
        due_date: inv.due_date
      })
    } else if (inv.status !== 'PAID' && due < today) {
      await sendTemplate(student.tenant_id, student.parent_phone, 'fee_overdue_v1', {
        student_name: student.full_name,
        amount: (inv.amount_cents/100).toFixed(2)
      })
    }
  }
  console.log('Cron: fee reminders processed.')
}

main().catch(err => { console.error(err); process.exit(1) })
