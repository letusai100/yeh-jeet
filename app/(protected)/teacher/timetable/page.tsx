import BottomNav from '@/components/BottomNav'

export default function TimetablePage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Timetable</h2>
      <div className="card">Weekly recurring per batch — edit prompt to notify WA</div>
      <BottomNav role="teacher" />
    </div>
  )
}
