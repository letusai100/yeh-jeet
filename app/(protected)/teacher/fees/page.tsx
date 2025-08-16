import BottomNav from '@/components/BottomNav'

export default function FeesPage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Fees</h2>
      <div className="card">Invoices list, mark paid, send reminders</div>
      <BottomNav role="teacher" />
    </div>
  )
}
