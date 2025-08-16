import BottomNav from '@/components/BottomNav'

export default function MaterialsPage() {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">Materials</h2>
      <div className="card">Upload PDF / images to Supabase Storage, paste links, share to WA</div>
      <BottomNav role="teacher" />
    </div>
  )
}
