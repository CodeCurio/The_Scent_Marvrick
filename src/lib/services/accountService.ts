'use client'

import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { Order, mapOrderFromDb, getWishlistIds } from '@/lib/services/storeService'

export interface UserSavedAddress {
  id: string
  label: string
  recipientName: string
  phone: string
  street: string
  city: string
  state: string
  postcode: string
  isDefault?: boolean
}

export interface UserAccountProfile {
  id: string
  email: string
  fullName: string
  phone: string
  city: string
  state: string
  postcode: string
  address: string
  addresses: UserSavedAddress[]
  tier: 'VIP Sovereign' | 'Collector' | 'Client'
  status: 'Active' | 'Suspended'
  joinedDate: string
  orderCount: number
  totalSpend: number
  marketingOptIn: { whatsapp: boolean; sms: boolean; email: boolean }
  favoriteFamilies: string[]
  role: string
}

function normalizeAddresses(raw: unknown, fallbackName: string, fallbackPhone: string): UserSavedAddress[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item): item is Record<string, any> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: String(item.id || `addr-${idx + 1}`),
      label: String(item.label || (idx === 0 ? 'Primary Address' : `Address ${idx + 1}`)),
      recipientName: String(item.recipientName || item.name || fallbackName || ''),
      phone: String(item.phone || fallbackPhone || ''),
      street: String(item.street || item.address || ''),
      city: String(item.city || ''),
      state: String(item.state || ''),
      postcode: String(item.postcode || item.pincode || ''),
      isDefault: Boolean(item.isDefault ?? idx === 0),
    }))
    .filter((a) => a.street || a.city || a.postcode)
}

function isMissingColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false
  return (
    err.code === '42703' ||
    err.code === 'PGRST204' ||
    (err.message || '').toLowerCase().includes('column')
  )
}

/**
 * Fetches the authenticated user's profile directly from Supabase
 * (`public.profiles` + `public.customers` + `auth.users` metadata).
 */
export async function fetchMyAccountProfile(user: User): Promise<UserAccountProfile> {
  const supabase = createClient()
  const email = (user.email || '').trim().toLowerCase()
  const meta = (user.user_metadata || {}) as Record<string, any>

  let profileRow: Record<string, any> | null = null
  let customerRow: Record<string, any> | null = null

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
    if (!error) {
      profileRow = data
    }

    // Ensure profile row exists in Supabase for first-time Google/email signups
    if (!profileRow && email) {
      const initialName = String(meta.full_name || meta.name || email.split('@')[0])
      const { data: inserted } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email,
            full_name: initialName,
            role: 'customer',
          },
          { onConflict: 'id', ignoreDuplicates: true }
        )
        .select('*')
        .maybeSingle()
      profileRow = inserted || null
    }
  } catch {
    // non-fatal; auth metadata remains available
  }

  try {
    if (email) {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .ilike('email', email)
        .maybeSingle()
      if (!error && data) {
        customerRow = data
      }
    }
  } catch {
    // non-fatal
  }

  const fullName = String(
    profileRow?.full_name ||
      customerRow?.name ||
      meta.full_name ||
      meta.name ||
      (email ? email.split('@')[0] : 'VIP Collector')
  )

  const phone = String(profileRow?.phone || customerRow?.phone || meta.phone || '')
  const rawAddresses =
    (Array.isArray(customerRow?.addresses) && customerRow.addresses.length > 0
      ? customerRow.addresses
      : null) ||
    (Array.isArray(profileRow?.scent_preferences?.addresses) &&
    profileRow.scent_preferences.addresses.length > 0
      ? profileRow.scent_preferences.addresses
      : null) ||
    meta.addresses ||
    []

  const addresses = normalizeAddresses(rawAddresses, fullName, phone)
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]

  const city = String(profileRow?.city || customerRow?.city || defaultAddr?.city || meta.city || '')
  const state = String(profileRow?.state || defaultAddr?.state || meta.state || '')
  const postcode = String(profileRow?.pincode || defaultAddr?.postcode || meta.postcode || '')
  const address = String(profileRow?.address || defaultAddr?.street || meta.address || '')

  const joinedIso = profileRow?.created_at || user.created_at || new Date().toISOString()
  const joinedLabel =
    customerRow?.joined_date ||
    new Date(joinedIso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  const rawFamilies =
    profileRow?.scent_preferences?.favoriteFamilies ?? meta.favorite_families ?? []

  return {
    id: user.id,
    email: user.email || '',
    fullName,
    phone,
    city,
    state,
    postcode,
    address,
    addresses,
    tier: (customerRow?.tier as UserAccountProfile['tier']) || 'Client',
    status: (customerRow?.status as UserAccountProfile['status']) || 'Active',
    joinedDate: joinedLabel,
    orderCount: Number(customerRow?.order_count || 0),
    totalSpend: Number(customerRow?.total_spend || 0),
    marketingOptIn: customerRow?.marketing_opt_in ||
      meta.marketing_opt_in || { whatsapp: true, sms: true, email: true },
    favoriteFamilies: Array.isArray(rawFamilies) ? rawFamilies.map(String) : [],
    role: String(profileRow?.role || 'customer'),
  }
}

/**
 * Persists user profile changes directly to Supabase Auth (`auth.users`),
 * `public.profiles`, and syncs CRM details in `public.customers`.
 */
export async function saveMyAccountProfile(
  user: User,
  updates: Partial<UserAccountProfile>
): Promise<{ ok: boolean; profile?: UserAccountProfile; warning?: string; error?: string }> {
  const supabase = createClient()
  const current = await fetchMyAccountProfile(user)

  const mergedAddresses = updates.addresses !== undefined ? updates.addresses : current.addresses
  const defaultAddr = mergedAddresses.find((a) => a.isDefault) || mergedAddresses[0]

  const next: UserAccountProfile = {
    ...current,
    ...updates,
    fullName: (updates.fullName ?? current.fullName).trim(),
    phone: (updates.phone ?? current.phone).trim(),
    city: (updates.city ?? defaultAddr?.city ?? current.city).trim(),
    state: (updates.state ?? defaultAddr?.state ?? current.state).trim(),
    postcode: (updates.postcode ?? defaultAddr?.postcode ?? current.postcode).trim(),
    address: (updates.address ?? defaultAddr?.street ?? current.address).trim(),
    addresses: mergedAddresses,
    marketingOptIn: updates.marketingOptIn ?? current.marketingOptIn,
    favoriteFamilies: updates.favoriteFamilies ?? current.favoriteFamilies,
  }

  let warning: string | undefined

  // 1. Update Supabase Auth metadata (always available for authenticated users)
  const { error: authErr } = await supabase.auth.updateUser({
    data: {
      full_name: next.fullName,
      phone: next.phone,
      city: next.city,
      state: next.state,
      postcode: next.postcode,
      address: next.address,
      addresses: next.addresses,
      favorite_families: next.favoriteFamilies,
      marketing_opt_in: next.marketingOptIn,
    },
  })
  if (authErr) {
    return { ok: false, error: authErr.message }
  }

  // 2. Persist into public.profiles
  const fullProfilePayload = {
    id: user.id,
    email: next.email.toLowerCase(),
    full_name: next.fullName,
    phone: next.phone || null,
    city: next.city || null,
    state: next.state || null,
    pincode: next.postcode || null,
    address: next.address || null,
    scent_preferences: {
      favoriteFamilies: next.favoriteFamilies,
      addresses: next.addresses,
    },
    updated_at: new Date().toISOString(),
  }

  const { error: profErr } = await supabase
    .from('profiles')
    .upsert(fullProfilePayload, { onConflict: 'id' })

  if (profErr) {
    if (isMissingColumnError(profErr)) {
      const { error: basicErr } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          email: next.email.toLowerCase(),
          full_name: next.fullName,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      if (basicErr) {
        warning = basicErr.message
      }
    } else {
      warning = profErr.message
    }
  }

  // 3. Sync CRM record in public.customers so checkout/admin CRM share single source of truth
  if (next.email) {
    const cleanAddressesForDb =
      next.addresses.length > 0
        ? next.addresses.map((a) => ({
            id: a.id,
            label: a.label,
            recipientName: a.recipientName || next.fullName,
            phone: a.phone || next.phone,
            street: a.street,
            city: a.city,
            state: a.state,
            postcode: a.postcode,
            isDefault: !!a.isDefault,
          }))
        : next.address || next.city
          ? [
              {
                id: 'addr-1',
                label: 'Primary Address',
                recipientName: next.fullName,
                phone: next.phone,
                street: next.address,
                city: next.city,
                state: next.state,
                postcode: next.postcode,
                isDefault: true,
              },
            ]
          : []

    try {
      const { data: existingCust } = await supabase
        .from('customers')
        .select('id, order_count, total_spend, net_spend, joined_date, tier, status')
        .ilike('email', next.email)
        .maybeSingle()

      if (existingCust) {
        await supabase
          .from('customers')
          .update({
            name: next.fullName,
            phone: next.phone || 'Not Provided',
            city: next.city || 'India',
            addresses: cleanAddressesForDb,
            marketing_opt_in: next.marketingOptIn,
            wishlist_ids: getWishlistIds(),
          })
          .eq('id', existingCust.id)
      } else {
        await supabase.from('customers').insert({
          id: `cust-${Date.now()}`,
          name: next.fullName,
          email: next.email.toLowerCase(),
          phone: next.phone || 'Not Provided',
          city: next.city || 'India',
          addresses: cleanAddressesForDb,
          order_count: 0,
          total_spend: 0,
          net_spend: 0,
          joined_date: next.joinedDate,
          tier: 'Client',
          status: 'Active',
          wishlist_ids: getWishlistIds(),
          marketing_opt_in: next.marketingOptIn,
        })
      }
    } catch {
      // RLS may block self-update until updated SQL policy is applied; Auth + profiles already persisted
    }
  }

  return { ok: true, profile: next, warning }
}

/**
 * Fetches ONLY the signed-in user's real orders directly from Supabase `orders`.
 * Never falls back to mock orders.
 */
export async function fetchMyOrders(email: string): Promise<Order[]> {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail) return []
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .ilike('email', cleanEmail)
      .order('created_at', { ascending: false })

    if (error || !data) return []
    return data.map(mapOrderFromDb)
  } catch {
    return []
  }
}
