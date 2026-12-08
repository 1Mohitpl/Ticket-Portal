import { PageHeader } from '../../components/ui/PageHeader'

export default function AssignSiPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Assign SI" subtitle="Map System Integrators to branches." />
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p className="text-sm font-medium">SI assignment is on the way</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Head Office will be able to assign SI coverage here in Step 7.</p>
      </div>
    </div>
  )
}
