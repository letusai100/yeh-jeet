import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/src/lib/supabase'

export async function GET(req: NextRequest) {
  // Verification for WhatsApp webhook if needed (hub.challenge)
  const url = new URL(req.url)
  const mode = url.searchParams.get('hub.mode')
  const token = url.searchParams.get('hub.verify_token')
  const challenge = url.searchParams.get('hub.challenge')
  if (mode === 'subscribe' && token === process.env.WHATSAPP_WABA_ID) {
    return new Response(challenge || '', { status: 200 })
  }
  return new Response('ok')
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const supabase = adminClient()
  try {
    const statuses = body?.entry?.[0]?.changes?.[0]?.value?.statuses || []
    for (const s of statuses) {
      const waId = s.id
      const status = (s.status || 'SENT').toUpperCase()
      await supabase.from('messages').update({
        status: status === 'READ' ? 'READ' : status === 'DELIVERED' ? 'DELIVERED' : status === 'FAILED' ? 'FAILED' : 'SENT'
      }).eq('wa_message_id', waId)
    }
  } catch (e) {}
  return NextResponse.json({ ok: true })
}
