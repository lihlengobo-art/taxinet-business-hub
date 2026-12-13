import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasSiteAccess } from '@/lib/site-access'
import { DigitalEmpowermentDirectory } from '@/components/digital-empowerment/directory'
import { getDigitalCatalog } from '@/lib/digital-cms'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Digital Empowerment — Taxinet Connect',
  description: 'Explore digital skills, AI literacy, professional upskilling and career learning resources with Taxinet Connect.',
}

export default async function DigitalEmpowermentPage() {
  const allowed = await hasSiteAccess()
  if (!allowed) notFound()
  const catalog = await getDigitalCatalog()
  return (
    <DigitalEmpowermentDirectory
      categories={catalog.categories}
      resources={catalog.resources}
      pathways={catalog.careerPathways}
    />
  )
}
