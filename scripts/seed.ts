import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import argon2 from 'argon2'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function main() {
  // Create demo tenant
  const { data: tenant, error: tErr } = await supabase
    .from('tenants')
    .insert({
      name: 'Demo Coaching',
      logo_url: null,
      wa_sender_display: 'Let us Ai'
    })
    .select()
    .single()
  if (tErr) throw tErr

  // Users (teachers + students + parent users if needed)
  const teacherPin = await argon2.hash('1111')
  const { data: u1, error: uErr1 } = await supabase.from('users').insert({
    tenant_id: tenant.id,
    role: 'TEACHER',
    phone: '9111111111',
    pin_hash: teacherPin
  }).select().single()
  if (uErr1) throw uErr1

  const teacherPin2 = await argon2.hash('2222')
  const { data: u2, error: uErr2 } = await supabase.from('users').insert({
    tenant_id: tenant.id,
    role: 'TEACHER',
    phone: '9222222222',
    pin_hash: teacherPin2
  }).select().single()
  if (uErr2) throw uErr2

  const { data: t1, error: te1 } = await supabase.from('teachers').insert({
    tenant_id: tenant.id, user_id: u1.id, full_name: 'A. Sharma', phone: '9111111111'
  }).select().single()
  if (te1) throw te1
  const { data: t2, error: te2 } = await supabase.from('teachers').insert({
    tenant_id: tenant.id, user_id: u2.id, full_name: 'B. Gupta', phone: '9222222222'
  }).select().single()
  if (te2) throw te2

  // Batch
  const { data: batch, error: bErr } = await supabase.from('batches').insert({
    tenant_id: tenant.id, grade: '10', subject: 'Maths', section: 'A', primary_teacher_id: t1.id
  }).select().single()
  if (bErr) throw bErr

  await supabase.from('teacher_batch_assignments').insert([
    { tenant_id: tenant.id, teacher_id: t1.id, batch_id: batch.id },
    { tenant_id: tenant.id, teacher_id: t2.id, batch_id: batch.id }
  ])

  // Fee plan
  const { data: fp, error: fpErr } = await supabase.from('fee_plans').insert({
    tenant_id: tenant.id, name: 'Standard', amount_cents: 150000, due_day: 10, editable_by_teacher: true
  }).select().single()
  if (fpErr) throw fpErr

  // Students
  const pins = ['1234','2345','3456','4567','5678','6789','7890','8901']
  for (let i=1;i<=8;i++) {
    const pinHash = await argon2.hash(pins[i-1])
    const { data: su, error: suErr } = await supabase.from('users').insert({
      tenant_id: tenant.id, role: 'STUDENT', phone: `98${i}${i}${i}${i}${i}${i}${i}${i}`, pin_hash: pinHash
    }).select().single()
    if (suErr) throw suErr
    await supabase.from('students').insert({
      tenant_id: tenant.id,
      user_id: su.id,
      full_name: `Student ${i}`,
      phone: su.phone,
      parent_name: `Parent ${i}`,
      parent_phone: `97${i}${i}${i}${i}${i}${i}${i}${i}`,
      batch_id: batch.id,
      roll_no: `${i}`,
      is_active: true,
      fee_plan_id: fp.id
    })
  }

  // Templates
  const templates = [
    { name: 'attendance_absent_parent_v1', wa_template_name: 'attendance_absent_parent_v1', body_preview: 'Hi, this is to inform you that {{student_name}} was absent on {{date}}.' },
    { name: 'fee_due_reminder_v1', wa_template_name: 'fee_due_reminder_v1', body_preview: 'Reminder: Fees ₹{{amount}} for {{student_name}} is due by {{due_date}}.' },
    { name: 'fee_overdue_v1', wa_template_name: 'fee_overdue_v1', body_preview: 'Fees of ₹{{amount}} for {{student_name}} is overdue. Please complete payment.' },
    { name: 'fee_receipt_v1', wa_template_name: 'fee_receipt_v1', body_preview: 'Payment of ₹{{amount}} for {{student_name}} received on {{date}}. Thank you.' },
    { name: 'report_ready_v1', wa_template_name: 'report_ready_v1', body_preview: 'Monthly report for {{student_name}} ({{month}}) is ready: {{link}}' },
    { name: 'materials_shared_v1', wa_template_name: 'materials_shared_v1', body_preview: 'New study material: {{title}} — {{link}}' },
    { name: 'announcement_v1', wa_template_name: 'announcement_v1', body_preview: 'Announcement: {{title}} — {{summary}}' },
    { name: 'timetable_updated_v1', wa_template_name: 'timetable_updated_v1', body_preview: 'Timetable updated for {{batch}}. Details: {{link}}' }
  ]
  await supabase.from('message_templates').insert(templates.map(t => ({...t, tenant_id: tenant.id, category: 'UTILITY', status: 'APPROVED'})))

  console.log("Seed complete. Demo tenant + data created.")
}

main().catch(e => { console.error(e); process.exit(1) })
