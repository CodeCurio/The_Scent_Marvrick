'use client'

import React, { useState } from 'react'
import { Users, Search, Mail, Phone, MapPin, Award, DollarSign, Calendar } from 'lucide-react'
import { CustomerProfile } from '@/lib/services/storeService'
import { formatINR } from '@/data/fragrances'

interface CustomersTabProps {
  customers: CustomerProfile[]
}

export default function CustomersTab({ customers }: CustomersTabProps) {
  const [search, setSearch] = useState('')

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Customer Directory & CRM ({customers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Profiles, lifetime spend (net of refunds), address book, and client notes.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, email, city..."
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-[#0E3231]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900">{c.name}</h4>
                <span className="text-[10px] text-slate-400">Client since {c.joinedDate}</span>
              </div>
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                c.tier === 'VIP Sovereign'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {c.tier}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{c.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{c.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{c.addresses[0]?.street}, {c.city}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Orders</span>
                <span className="text-sm font-black text-slate-900">{c.orderCount} Orders</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Net Spend</span>
                <span className="text-sm font-black text-[#0E3231]">{formatINR(c.netSpend)}</span>
              </div>
            </div>

            {c.notes && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 italic">
                &ldquo;{c.notes}&rdquo;
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
