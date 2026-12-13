import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { db } from '@/lib/db'
import { engagementEvents } from '@/lib/db/schema'
import { requireSection } from '@/lib/admin/auth'
import { eq, sql } from 'drizzle-orm'
import Link from 'next/link'
import { ArrowLeft, MousePointerClick, Users, BadgeCheck, BriefcaseBusiness } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DigitalImpactPage() {
  await requireSection('analytics')
  const [visits] = await db.select({ total: sql<number>`count(*)::int` }).from(engagementEvents).where(eq(engagementEvents.eventType, 'digital_visit'))
  const [clicks] = await db.select({ total: sql<number>`count(*)::int` }).from(engagementEvents).where(eq(engagementEvents.eventType, 'course_click'))
  const topCourses = await db.select({ target: engagementEvents.target, clicks: sql<number>`count(*)::int` }).from(engagementEvents).where(eq(engagementEvents.eventType, 'course_click')).groupBy(engagementEvents.target).orderBy(sql`count(*) desc`).limit(10)

  const metrics = [
    { label: 'Digital Empowerment visits', value: visits.total ?? 0, icon: Users, note: 'Recorded directory visits' },
    { label: 'Course link clicks', value: clicks.total ?? 0, icon: MousePointerClick, note: 'Clicks only; not confirmed enrolments' },
    { label: 'Verified completions', value: 'Not tracked', icon: BadgeCheck, note: 'No certificate or completion verification connected' },
    { label: 'Employment outcomes', value: 'Not tracked', icon: BriefcaseBusiness, note: 'No learner outcome data collected' },
  ]

  return (
    <main className="min-h-svh bg-muted/30">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to Admin Console</Link>
        <div className="mt-6 flex flex-wrap items-center gap-3"><div><p className="text-sm font-semibold text-primary">Taxinet Connect</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Digital Empowerment impact</h1></div><Badge variant="secondary">Admin analytics</Badge></div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Engagement is reported as directory visits and external course-link clicks. A click is not an enrolment, and Taxinet does not claim to deliver or accredit third-party training.</p>
        <section aria-label="Digital Empowerment metrics" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon, note }) => <Card key={label} className="p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{label}</p><Icon className="size-5 shrink-0 text-primary" aria-hidden="true" /></div><p className="mt-4 text-2xl font-semibold">{value}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{note}</p></Card>)}
        </section>
        <Card className="mt-6 p-5 sm:p-6"><h2 className="font-semibold">Most-clicked resources</h2><p className="mt-1 text-sm text-muted-foreground">Counts show outbound link clicks only.</p>{topCourses.length ? <ol className="mt-4 flex flex-col gap-3">{topCourses.map((row) => <li key={row.target} className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 px-4 py-3"><span className="break-all text-sm font-medium">{row.target}</span><Badge variant="secondary">{row.clicks} clicks</Badge></li>)}</ol> : <p className="mt-4 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">No course clicks recorded yet.</p>}</Card>
        <aside className="mt-6 rounded-2xl border bg-background p-5"><h2 className="font-semibold">Privacy and reporting</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">These basic aggregate events do not identify individual learners. Enrolments, certificates, completion and employment or business outcomes are not verified by this dashboard. Collect personal learner information only with informed consent and in compliance with POPIA.</p></aside>
      </div>
    </main>
  )
}
