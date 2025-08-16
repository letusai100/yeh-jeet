import { adminClient } from './supabase'

const WA_API = (phoneNumberId: string) => `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`

async function getWaCreds(tenant_id: string) {
  const supabase = adminClient()
  const { data: tenant, error } = await supabase.from('tenants').select('id, wa_phone_number_id').eq('id', tenant_id).single()
  if (error || !tenant) throw error || new Error('Tenant not found')
  const token = process.env.WHATSAPP_BEARER_TOKEN!
  const phoneId = tenant.wa_phone_number_id || process.env.WHATSAPP_PHONE_NUMBER_ID!
  return { token, phoneId }
}

export async function sendTemplate(tenant_id: string, toPhone: string, templateName: string, variables: Record<string,string>) {
  const { token, phoneId } = await getWaCreds(tenant_id)
  const components = [{
    type: "body",
    parameters: Object.values(variables).map(v => ({ type: "text", text: v }))
  }]

  const payload = {
    messaging_product: "whatsapp",
    to: toPhone,
    type: "template",
    template: {
      name: templateName,
      language: { code: "en_US" },
      components
    }
  }

  const res = await fetch(WA_API(phoneId), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const json = await res.json()

  const supabase = adminClient()
  await supabase.from('messages').insert({
    tenant_id, to_phone: toPhone, template: templateName, params: variables,
    wa_message_id: json?.messages?.[0]?.id ?? null,
    status: res.ok ? 'SENT':'FAILED',
    error_text: res.ok ? null : JSON.stringify(json).slice(0, 500)
  })

  if (!res.ok) throw new Error('WA send failed: ' + JSON.stringify(json))
  return json
}

export async function sendText(tenant_id: string, toPhone: string, text: string) {
  const { token, phoneId } = await getWaCreds(tenant_id)
  const payload = {
    messaging_product: "whatsapp",
    to: toPhone,
    type: "text",
    text: { body: text }
  }
  const res = await fetch(WA_API(phoneId), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const json = await res.json()
  const supabase = adminClient()
  await supabase.from('messages').insert({
    tenant_id, to_phone: toPhone, template: null, params: null,
    wa_message_id: json?.messages?.[0]?.id ?? null,
    status: res.ok ? 'SENT':'FAILED',
    error_text: res.ok ? null : JSON.stringify(json).slice(0, 500)
  })
  if (!res.ok) throw new Error('WA send failed: ' + JSON.stringify(json))
  return json
}
