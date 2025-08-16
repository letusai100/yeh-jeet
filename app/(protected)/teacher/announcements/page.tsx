import BottomNav from '@/components/BottomNav'

export default function AnnouncementsPage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Announcements</h2>
      <div className="card">Compose + targets + optional WA toggle</div>
      <BottomNav role="teacher" />
    </div>
  )
}
