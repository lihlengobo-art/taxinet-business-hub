import { defineCollection, defineConfig } from 'v0-cms/config'
import { z } from 'zod'

const category = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  topics: z.array(z.string()),
  icon: z.enum([
    'Sparkles',
    'BriefcaseBusiness',
    'ChartNoAxesCombined',
    'ShieldCheck',
    'Store',
    'Route',
    'MapPinned',
  ]),
})

const resource = z.object({
  id: z.string().min(1),
  categoryId: z.string().min(1),
  name: z.string().min(1),
  provider: z.string().min(1),
  description: z.string().min(1),
  skills: z.array(z.string()),
  url: z.url(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Confirm with provider']),
  duration: z.string().min(1),
  cost: z.enum(['Free', 'Paid', 'To Be Confirmed']),
  certificate: z.string().min(1),
  available: z.boolean().default(true),
})

export default defineConfig({
  collections: {
    directory: defineCollection({
      label: 'Digital Empowerment Directory',
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        status: z.enum(['draft', 'published']).default('published'),
        categories: z.array(category),
        resources: z.array(resource),
        careerPathways: z.array(
          z.object({ from: z.string().min(1), to: z.string().min(1) }),
        ),
      }),
    }),
  },
})
