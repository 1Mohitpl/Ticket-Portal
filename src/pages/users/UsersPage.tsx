import { PageHeader } from '../../components/ui/PageHeader'

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Manage people and access across your network." />
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p className="text-sm font-medium">User management is on the way</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Invites and role management will appear here in a later step.</p>
      </div>
    </div>
  )
}
