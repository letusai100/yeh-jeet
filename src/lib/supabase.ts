import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

export function adminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false }
  })
}

export function userClient(token: string) {
  // token is a Supabase-compatible JWT signed with SUPABASE_JWT_SECRET
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false }
  })
}

export function signDbJwt(payload: { user_id: string, tenant_id: string, role: string }) {
  const secret = process.env.SUPABASE_JWT_SECRET!
  const token = jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: '12h' })
  return token
}
