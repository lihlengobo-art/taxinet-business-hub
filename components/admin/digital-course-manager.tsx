'use client'

import { removeDigitalCourse, saveDigitalCourse } from '@/app/actions/digital-courses'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { LearningResource } from '@/lib/digital-empowerment'
import { ArrowLeft, ArrowUpRight, BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { toast } from 'sonner'

type CategoryOption = { id: string; title: string }

const levels = ['Beginner', 'Intermediate', 'Advanced', 'Confirm with provider'] as const
const costs = ['Free', 'Paid', 'To Be Confirmed'] as const

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}

function CourseEditor({
  categories,
  resource,
  onCancel,
}: {
  categories: readonly CategoryOption[]
  resource?: LearningResource
  onCancel: () => void
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const id = String(form.get('id') ?? '').trim() || `${slugify(name)}-${crypto.randomUUID().slice(0, 6)}`
    const skills = String(form.get('skills') ?? '').split(',').map((skill) => skill.trim()).filter(Boolean)
    const payload = {
      id,
      categoryId: String(form.get('categoryId') ?? ''),
      name,
      provider: String(form.get('provider') ?? '').trim(),
      description: String(form.get('description') ?? '').trim(),
      skills,
      url: String(form.get('url') ?? '').trim(),
      level: String(form.get('level') ?? 'Confirm with provider'),
      duration: String(form.get('duration') ?? 'Confirm with provider').trim(),
      cost: String(form.get('cost') ?? 'To Be Confirmed'),
      certificate: String(form.get('certificate') ?? 'Confirm with provider').trim(),
      available: form.get('available') === 'on',
    }

    startTransition(async () => {
      const result = await saveDigitalCourse(payload)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success('Learning resource saved.')
      router.refresh()
      onCancel()
    })
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div><p className="text-sm font-semibold text-primary">Course directory</p><h2 className="mt-1 text-xl font-semibold">{resource ? 'Edit learning resource' : 'Add learning resource'}</h2></div>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}><ArrowLeft data-icon="inline-start" />Cancel</Button>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">Course name<Input name="name" required minLength={2} maxLength={180} defaultValue={resource?.name ?? ''} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Provider<Input name="provider" required minLength={2} maxLength={120} defaultValue={resource?.provider ?? ''} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Category<select name="categoryId" required defaultValue={resource?.categoryId ?? categories[0]?.id} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal"><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Course URL<input name="url" type="url" required placeholder="https://provider.example/course" defaultValue={resource?.url ?? ''} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Difficulty<select name="level" defaultValue={resource?.level ?? 'Confirm with provider'} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal">{levels.map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Estimated duration<Input name="duration" required maxLength={120} defaultValue={resource?.duration ?? 'Confirm with provider'} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Cost<select name="cost" defaultValue={resource?.cost ?? 'To Be Confirmed'} className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal">{costs.map((cost) => <option key={cost} value={cost}>{cost}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Certificate availability<Input name="certificate" required maxLength={160} defaultValue={resource?.certificate ?? 'Confirm with provider'} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">Skills acquired (comma-separated)<Input name="skills" required defaultValue={resource?.skills.join(', ') ?? ''} placeholder="Digital literacy, AI fundamentals" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">Short description<Textarea name="description" required minLength={5} maxLength={1200} rows={3} defaultValue={resource?.description ?? ''} /></label>
          <label className="flex items-start gap-3 text-sm font-medium sm:col-span-2"><input name="available" type="checkbox" defaultChecked={resource?.available !== false} className="mt-0.5 size-4 accent-primary" /><span>Show this resource in the public directory</span></label>
          <input type="hidden" name="id" value={resource?.id ?? ''} />
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save resource'}</Button></div>
      </form>
    </Card>
  )
}

export function DigitalCourseManager({
  categories,
  resources,
}: {
  categories: readonly CategoryOption[]
  resources: readonly LearningResource[]
}) {
  const router = useRouter()
  const [editing, setEditing] = useState<LearningResource | null>(null)
  const [adding, setAdding] = useState(false)
  const [pending, startTransition] = useTransition()

  function remove(resource: LearningResource) {
    if (!window.confirm(`Remove “${resource.name}” from the public directory?`)) return
    startTransition(async () => {
      const result = await removeDigitalCourse(resource.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success('Resource removed from the directory.')
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><BookOpen className="size-5" aria-hidden="true" /></span><div><h2 className="font-semibold">Learning directory</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Add, update availability or remove provider resources. Confirm course details with providers before publishing.</p></div></div>
        {!adding && !editing && <Button onClick={() => setAdding(true)}><Plus data-icon="inline-start" />Add course</Button>}
      </Card>

      {(adding || editing) && <CourseEditor key={editing?.id ?? 'new'} categories={categories} resource={editing ?? undefined} onCancel={() => { setAdding(false); setEditing(null) }} />}

      <section aria-label="Managed learning resources" className="flex flex-col gap-3">
        {resources.map((resource) => {
          const category = categories.find((item) => item.id === resource.categoryId)?.title ?? 'Uncategorized'
          return <Card key={resource.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{category}</Badge><Badge variant={resource.available === false ? 'outline' : 'secondary'}>{resource.available === false ? 'Hidden' : 'Published'}</Badge></div><h3 className="mt-2 font-semibold">{resource.name}</h3><p className="mt-1 text-sm text-muted-foreground">{resource.provider} · {resource.cost} · {resource.level}</p><a href={resource.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">Open provider link <ArrowUpRight className="size-3.5" aria-hidden="true" /></a></div>
            <div className="flex shrink-0 gap-2"><Button variant="outline" size="sm" onClick={() => { setEditing(resource); setAdding(false) }}><Pencil data-icon="inline-start" />Edit</Button><Button variant="outline" size="sm" disabled={pending} onClick={() => remove(resource)}><Trash2 data-icon="inline-start" />Remove</Button></div>
          </Card>
        })}
        {resources.length === 0 && <Card className="p-8 text-center text-sm text-muted-foreground">No resources in the directory yet. Add the first course to get started.</Card>}
      </section>
    </div>
  )
}
