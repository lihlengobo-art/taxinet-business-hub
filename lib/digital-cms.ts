import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'
import { careerPathways, learningCategories, learningResources, type CareerPathway, type LearningCategory, type LearningResource } from '@/lib/digital-empowerment'
import { contentItems } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { eq } from 'drizzle-orm'

const cms = createCms({ config })

export async function getDigitalCatalog(options: { includeUnavailable?: boolean } = {}) {
  let categories: readonly LearningCategory[] = learningCategories
  let resources: readonly LearningResource[] = learningResources.map((resource) => ({ ...resource, available: true }))
  let pathways: readonly CareerPathway[] = careerPathways

  try {
    const entry = await cms.getEntry('directory', 'digital-empowerment')
    if (entry?.data.status === 'published') {
      categories = entry.data.categories
      resources = entry.data.resources
      pathways = entry.data.careerPathways.map((pathway) => [pathway.from, pathway.to] as const)
    }
  } catch {
    // Keep the built-in catalog available if the CMS files are unavailable.
  }

  const byId = new Map(resources.map((resource) => [resource.id, resource]))
  try {
    const overrides = await db
      .select()
      .from(contentItems)
      .where(eq(contentItems.userType, 'digital_empowerment'))

    for (const override of overrides) {
      const id = override.icon?.startsWith('digital-course:')
        ? override.icon.slice('digital-course:'.length)
        : null
      if (!id) continue
      try {
        const resource = JSON.parse(override.description) as LearningResource
        if (resource.id !== id || !resource.categoryId || !/^https:\/\//.test(resource.url)) continue
        if (!override.active && !options.includeUnavailable) {
          byId.delete(id)
        } else {
          byId.set(id, { ...resource, available: override.active })
        }
      } catch {
        // Ignore malformed legacy records rather than breaking the directory.
      }
    }
  } catch {
    // Course overrides are optional until the database is reachable.
  }

  if (!options.includeUnavailable) {
    for (const [id, resource] of byId) {
      if (resource.available === false) byId.delete(id)
    }
  }
  return { categories, resources: [...byId.values()], careerPathways: pathways }
}
