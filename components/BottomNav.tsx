'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function BottomNav({ role }: { role: 'teacher'|'student'|'parent' }) {
  const p = usePathname()
  const base = role === 'teacher' ? '/teacher' : role === 'student' ? '/student' : '/parent'
  const items = role === 'teacher'
    ? [{h:'/',t:'Home'},{h:'/students',t:'Students'},{h:'/attendance',t:'Attendance'},{h:'/fees',t:'Fees'},{h:'/materials',t:'Materials'}]
    : [{h:'/',t:'Home'},{h:'/attendance',t:'Attendance'},{h:'/reports',t:'Reports'},{h:'/fees',t:'Fees'},{h:'/materials',t:'Materials'}]
  return (
    <nav className="navbar">
      {items.map(i => (
        <Link key={i.h} href={base + i.h} className={`text-sm ${p===base+i.h?'text-white':'text-slate-400'}`}>{i.t}</Link>
      ))}
    </nav>
  )
}
