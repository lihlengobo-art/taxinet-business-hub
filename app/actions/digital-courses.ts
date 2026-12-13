'use server'

import { contentItems } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { requireSection, logAudit } from '@/lib/admin/auth'
import { eq, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getDigitalCatalog } from '@/lib/digital-cms'

const courseSchema = z.object({
  id: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  categoryId: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(180),
  provider: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1200),
  skills: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  url: z.url().max(2048).refine((value) => new URL(value).protocol === 'https:'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Confirm with provider']),
  duration: z.string().trim().min(1).max(120),
  cost: z.enum(['Free', 'Paid', 'To Be Confirmed']),
  certificate: z.string().trim().min(1).max(160),
  available: z.boolean(),
})

const targetFor = (id: string) => `digital-course:${id}`

export async function saveDigitalCourse(raw: unknown) {
  const admin = await requireSection('digital_courses')
  const parsed = courseSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'Check the course details and try again.' }
  const course = parsed.data
  const catalog = await getDigitalCatalog()
  if (!catalog.categories.some((category) => category.id === course.categoryId)) {
    return { ok: false, error: 'Choose a valid directory category.' }
  }
  const icon = targetFor(course.id)
  const [existing] = await db
    .select({ id: contentItems.id })
    .from(contentItems)
    .where(and(eq(contentItems.userType, 'digital_empowerment'), eq(contentItems.icon, icon)))
    .limit(1)

  const values = {
    userType: 'digital_empowerment',
    category: course.categoryId,
    title: course.name,
    description: JSON.stringify(course),
    ctaLabel: 'Start learning',
    ctaUrl: course.url,
    icon,
    active: course.available,
  }

  if (existing) {
    await db.update(contentItems).set(values).where(eq(contentItems.id, existing.id))
  } else {
    await db.insert(contentItems).values(values)
  }

  await logAudit(admin, 'digital_course_saved', course.id)
  revalidatePath('/digital-empowerment')
  revalidatePath('/admin/digital-courses')
  return { ok: true }
}

export async function removeDigitalCourse(id: string) {
  const admin = await requireSection('digital_courses')
  if (typeof id !== 'string' || !/^[a-z0-9-]{2,80}$/.test(id)) {
    return { ok: false, error: 'Invalid course.' }
  }
  const icon = targetFor(id)
  const [existing] = await db
    .select({ id: contentItems.id })
    .from(contentItems)
    .where(and(eq(contentItems.userType, 'digital_empowerment'), eq(contentItems.icon, icon)))
    .limit(1)

  if (existing) {
    await db.update(contentItems).set({ active: false }).where(eq(contentItems.id, existing.id))
  } else {
    const catalog = await getDigitalCatalog({ includeUnavailable: true })
    const course = catalog.resources.find((resource) => resource.id === id)
    if (!course) return { ok: false, error: 'Course not found.' }
    await db.insert(contentItems).values({
      userType: 'digital_empowerment',
      category: course.categoryId,
      title: course.name,
      description: JSON.stringify(course),
      ctaLabel: 'Start learning',
      ctaUrl: course.url,
      icon,
      active: false,
    })
  }

  await logAudit(admin, 'digital_course_removed', id)
  revalidatePath('/digital-empowerment')
  revalidatePath('/admin/digital-courses')
  return { ok: true }
}
