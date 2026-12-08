import { PageHeader } from '../../components/ui/PageHeader'

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Insights" subtitle="Trends and performance across your network." />
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p className="text-sm font-medium">Insights are on the way</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Head Office reporting will be available here in Step 8.</p>
      </div>
    </div>
  )
}
