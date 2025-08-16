import argon2 from 'argon2'
import { adminClient, signDbJwt } from './supabase'

export async function verifyPinAndGetSession(phone: string, pin: string, role?: string) {
  const supabase = adminClient()
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .maybeSingle()
  if (error || !user) throw new Error('Invalid phone or PIN')

  if (!user.is_active) throw new Error('User inactive')

  const ok = await argon2.verify(user.pin_hash, pin)
  if (!ok) throw new Error('Invalid phone or PIN')

  if (role && user.role !== role) throw new Error('Role mismatch')

  const dbJwt = signDbJwt({ user_id: user.id, tenant_id: user.tenant_id, role: user.role })
  await supabase.from('users').update({ last_login_at: new Date().toISOString() }).eq('id', user.id)
  return { user, dbJwt }
}

export async function changeOwnPin(userId: string, newPin: string) {
  const supabase = adminClient()
  const hash = await argon2.hash(newPin)
  const { error } = await supabase.from('users').update({ pin_hash: hash, updated_at: new Date().toISOString() }).eq('id', userId)
  if (error) throw error
  return true
}
