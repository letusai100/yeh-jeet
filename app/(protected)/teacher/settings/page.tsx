import BottomNav from '@/components/BottomNav'

export default function SettingsPage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Settings</h2>
      <div className="card">Change PIN, co-teacher PINs, WA templates, dark mode</div>
      <BottomNav role="teacher" />
    </div>
  )
}
