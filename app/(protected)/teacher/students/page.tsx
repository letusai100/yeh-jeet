import BottomNav from '@/components/BottomNav'

export default function StudentsPage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Students</h2>
      <div className="card">CRUD table (searchable) — wired to /api/students</div>
      <BottomNav role="teacher" />
    </div>
  )
}
