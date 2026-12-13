import { DigitalCourseManager } from '@/components/admin/digital-course-manager'
import { Card } from '@/components/ui/card'
import { requireSection } from '@/lib/admin/auth'
import { getDigitalCatalog } from '@/lib/digital-cms'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DigitalCoursesAdminPage() {
  await requireSection('digital_courses')
  const catalog = await getDigitalCatalog({ includeUnavailable: true })

  return (
    <main className="min-h-svh bg-muted/30">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to Admin Console</Link>
        <div className="mt-6"><p className="text-sm font-semibold text-primary">Taxinet Connect</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Digital Empowerment courses</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Manage course details and availability. Verify each course’s facts with its provider before publishing. Changes are audited to the admin log.</p></div>
        <div className="mt-6"><DigitalCourseManager categories={catalog.categories} resources={catalog.resources} /></div>
        <Card className="mt-6 p-5"><h2 className="font-semibold">Course directory source</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Course changes are stored in the existing Taxinet Connect content table and are separated from Community Space content. The editable directory structure and learning pathways are maintained in the project CMS.</p></Card>
      </div>
    </main>
  )
}
