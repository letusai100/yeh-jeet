import BottomNav from '@/components/BottomNav'

export default function AttendancePage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Attendance</h2>
      <div className="card">Daily batch sheet + "Notify all absentees"</div>
      <BottomNav role="teacher" />
    </div>
  )
}
