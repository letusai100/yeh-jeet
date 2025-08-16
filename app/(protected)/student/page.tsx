import BottomNav from '@/components/BottomNav'

export default function StudentHome() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Student Dashboard</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="card">Attendance</div>
        <div className="card">Reports</div>
        <div className="card">Fees</div>
        <div className="card">Materials</div>
      </div>
      <BottomNav role="student" />
    </div>
  )
}
