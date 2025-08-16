import BottomNav from '@/components/BottomNav'

export default function TeacherHome() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Teacher Home</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="card">Today’s Attendance</div>
        <div className="card">Dues</div>
        <div className="card">Announcements</div>
        <div className="card">Recent Materials</div>
      </div>
      <h3 className="mt-4 font-semibold">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-3">
        <a href="/teacher/attendance" className="btn">Notify Absentees</a>
        <a href="/teacher/materials" className="btn">Share Material</a>
        <a href="/teacher/reports" className="btn">Generate Reports</a>
      </div>
      <BottomNav role="teacher" />
    </div>
  )
}
