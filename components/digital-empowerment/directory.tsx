'use client'

import { trackDigitalEvent } from '@/app/actions/content'
import { Brand } from '@/components/brand'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { careerPathways as defaultPathways, learningCategories as defaultCategories, learningResources as defaultResources, type LearningCategory, type LearningCategoryId, type LearningResource } from '@/lib/digital-empowerment'
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, ChartNoAxesCombined, ExternalLink, MapPinned, Search, ShieldCheck, Sparkles, Store, Route } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

const icons = { Sparkles, BriefcaseBusiness, ChartNoAxesCombined, ShieldCheck, Store, Route, MapPinned }

type Category = LearningCategory
type CareerPathway = readonly [string, string]

export function DigitalEmpowermentDirectory({
  categories = defaultCategories,
  resources: allResources = defaultResources,
  pathways = defaultPathways,
}: {
  categories?: readonly Category[]
  resources?: readonly LearningResource[]
  pathways?: readonly CareerPathway[]
}) {
  const [activeCategory, setActiveCategory] = useState<LearningCategoryId | 'all'>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    void trackDigitalEvent({ eventType: 'digital_visit' }).catch(() => {})
  }, [])

  const resources = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return allResources.filter((resource) => {
      const categoryMatches = activeCategory === 'all' || resource.categoryId === activeCategory
      const searchable = [resource.name, resource.provider, resource.description, ...resource.skills].join(' ').toLowerCase()
      return categoryMatches && (!needle || searchable.includes(needle))
    })
  }, [activeCategory, allResources, query])

  function selectCategory(categoryId: LearningCategoryId | 'all') {
    setActiveCategory(categoryId)
    document.getElementById('learning-resources')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="min-h-svh bg-muted/30">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" aria-label="Back to Community Space" className="flex items-center gap-3">
            <Brand showName={false} />
            <span className="hidden border-l pl-3 text-sm font-semibold sm:block">Digital Empowerment</span>
          </Link>
          <nav aria-label="Taxinet destinations" className="flex items-center gap-2">
            <Link href="/" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-primary">Community Space</Link>
            <span aria-current="page" className="rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">Digital Empowerment</span>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:pt-10">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Community Space
        </Link>

        <section className="overflow-hidden rounded-3xl bg-primary px-5 py-8 text-primary-foreground sm:px-10 sm:py-12">
          <div className="max-w-3xl">
            <Badge className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground">Taxinet Connect · Skills & opportunity</Badge>
            <h1 className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">Welcome to Digital Empowerment</h1>
            <p className="mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-primary-foreground/85">Preparing you for the evolving world of work.</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-primary-foreground/80">Explore learning resources, build practical digital skills and discover pathways that connect your experience to new opportunities.</p>
            <Button nativeButton={false} render={<a href="#learning-categories" />} variant="secondary" className="mt-6">
              Explore learning areas <ArrowDown data-icon="inline-end" />
            </Button>
          </div>
        </section>

        <section id="learning-categories" className="scroll-mt-24 pt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-sm font-semibold text-primary">Find your next step</p><h2 className="mt-1 text-balance text-2xl font-semibold tracking-tight">Learning areas</h2></div>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">Choose an area to see its learning resources. Course details are confirmed with each provider.</p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = icons[category.icon]
              const count = allResources.filter((resource) => resource.categoryId === category.id).length
              return (
                <button key={category.id} type="button" onClick={() => selectCategory(category.id)} className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-2xl">
                  <Card className="group h-full p-5 transition-all hover:border-primary/50 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span>
                      <Badge variant="secondary">{count} {count === 1 ? 'resource' : 'resources'}</Badge>
                    </div>
                    <h3 className="mt-4 font-semibold leading-snug">{category.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">View resources <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                  </Card>
                </button>
              )
            })}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border bg-background p-5 sm:p-7">
          <div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Route className="size-5" aria-hidden="true" /></span><div><h2 className="text-xl font-semibold">Career transition pathways</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Examples of how existing work experience may connect to digital skills. These are exploration pathways, not guaranteed job placements.</p></div></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {pathways.map(([from, to]) => <div key={from} className="flex flex-col gap-2 rounded-xl bg-muted/60 p-4 sm:flex-row sm:items-center"><span className="text-sm font-medium">{from}</span><ArrowRight className="hidden size-4 shrink-0 text-primary sm:block" aria-hidden="true" /><span className="text-sm text-primary">{to}</span></div>)}
          </div>
          <div className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><p>Explore the resources below for learning options related to these pathways.</p></div>
        </section>

        <section id="learning-resources" className="scroll-mt-24 pt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-sm font-semibold text-primary">Learn at your pace</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Learning resources</h2><p className="mt-1 text-sm text-muted-foreground">{resources.length} {resources.length === 1 ? 'resource' : 'resources'} listed · Opens on the provider’s website</p></div>
            <label className="relative block w-full sm:max-w-xs"><span className="sr-only">Search learning resources</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search skills or provider" className="pl-9" /></label>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Filter learning resources">
            <button type="button" onClick={() => setActiveCategory('all')} aria-pressed={activeCategory === 'all'} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${activeCategory === 'all' ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-secondary'}`}>All resources</button>
            {categories.map((category) => <button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} aria-pressed={activeCategory === category.id} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${activeCategory === category.id ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground hover:bg-secondary'}`}>{category.title}</button>)}
          </div>
          <div className="mt-3 flex flex-col gap-4">
            {resources.map((resource) => {
              const category = categories.find((item) => item.id === resource.categoryId)
              return (
                <Card key={resource.id} className="p-5 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{category?.title}</Badge><Badge variant="outline">{resource.level}</Badge></div>
                      <h3 className="mt-3 text-lg font-semibold leading-snug">{resource.name}</h3>
                      <p className="mt-1 text-sm font-medium text-muted-foreground">{resource.provider}</p>
                      <p className="mt-3 max-w-3xl text-sm leading-relaxed">{resource.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2" aria-label="Skills listed"><span className="text-sm font-medium">Skills:</span>{resource.skills.map((skill) => <Badge key={skill} variant="secondary">{skill}</Badge>)}</div>
                      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-sm sm:grid-cols-4">
                        <div><dt className="text-muted-foreground">Difficulty</dt><dd className="mt-1 font-medium">{resource.level}</dd></div>
                        <div><dt className="text-muted-foreground">Duration</dt><dd className="mt-1 font-medium">{resource.duration}</dd></div>
                        <div><dt className="text-muted-foreground">Cost</dt><dd className="mt-1 font-medium">{resource.cost}</dd></div>
                        <div><dt className="text-muted-foreground">Certificate</dt><dd className="mt-1 font-medium">{resource.certificate}</dd></div>
                      </dl>
                    </div>
                    <Button nativeButton={false} render={<a href={resource.url} target="_blank" rel="noopener noreferrer" />} className="w-full shrink-0 lg:w-auto" onClick={() => void trackDigitalEvent({ eventType: 'course_click', target: resource.id }).catch(() => {})}>
                      Start learning <ExternalLink data-icon="inline-end" />
                    </Button>
                  </div>
                </Card>
              )
            })}
            {resources.length === 0 && <Card className="p-8 text-center"><p className="font-semibold">No matching resources</p><p className="mt-1 text-sm text-muted-foreground">Try another search or choose a different learning area.</p></Card>}
          </div>
        </section>

        <aside className="mt-10 rounded-2xl border border-primary/15 bg-secondary/60 p-5 sm:p-6" aria-label="Course information">
          <h2 className="font-semibold">A note about external courses</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Taxinet Connect is a directory connecting you to external providers. Course availability, cost, difficulty, duration and certificates can change; confirm current details directly with the provider. Taxinet Connect does not deliver or accredit these courses.</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">We distinguish resource clicks from enrolments and verified completions. Enrolments, certificates and employment outcomes are not verified here. Learner outcome reporting should be collected only with informed consent and in line with POPIA.</p>
        </aside>

        <footer className="mt-8 border-t pt-5 text-center text-xs text-muted-foreground">Inclusive digital infrastructure connecting communities with connectivity, skills and economic opportunities.</footer>
      </div>
    </main>
  )
}
