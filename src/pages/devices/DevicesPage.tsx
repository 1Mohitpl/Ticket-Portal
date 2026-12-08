import { PageHeader } from '../../components/ui/PageHeader'

export default function DevicesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Devices" subtitle="Monitor device health across your branches." />
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p className="text-sm font-medium">Device inventory is on the way</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Device status and history will appear here in a later step.</p>
      </div>
    </div>
  )
}
