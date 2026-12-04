import { useEffect, useState } from 'react'
import { resourceApi } from '../../api/admin'
import type { Category, Service } from '../../api/types'
import ResourceManager from '../../components/admin/ResourceManager'
import type { FieldDef } from '../../components/admin/ResourceManager'

const SORT: FieldDef = { name: 'sort_order', label: 'Display order', type: 'number', hint: 'Lower numbers appear first.' }
const ACTIVE: FieldDef = { name: 'is_active', label: 'Visible on the website', type: 'checkbox' }
const IMAGE_HINT = 'Use /images/... for files in the website, or a full https:// link.'
const SLUG_HINT = 'Lowercase letters, numbers and hyphens, e.g. custom-caps. Used in the page URL.'

/** Loads reference lists (categories, services) that select fields need. */
function useOptions<T extends { id: string; name: string }>(resource: string) {
  const [options, setOptions] = useState<{ value: string; label: string }[] | null>(null)
  useEffect(() => {
    resourceApi<T>(resource).list().then((rows) => setOptions(rows.map((r) => ({ value: r.id, label: r.name })))).catch(() => setOptions([]))
  }, [resource])
  return options
}

export function ServicesPage() {
  const categories = useOptions<Category>('categories')
  if (!categories) return <div className="skeleton h-32" role="status" aria-label="Loading" />
  return (
    <ResourceManager
      title="Services" subtitle="Each service gets its own page on the website." noun="Service" resource="services"
      blank={{ is_active: true, features: [], price_info: 'Contact us for a quote', sort_order: 100, category_id: categories[0]?.value }}
      primary={(i) => String(i.name)} secondary={(i) => String(i.summary)}
      fields={[
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'slug', label: 'URL slug', type: 'text', required: true, hint: SLUG_HINT },
        { name: 'category_id', label: 'Category', type: 'select', required: true, options: categories },
        { name: 'summary', label: 'Short summary', type: 'text', required: true },
        { name: 'description', label: 'Full description', type: 'textarea', hint: 'Leave a blank line between paragraphs.' },
        { name: 'features', label: 'What can be customised', type: 'lines', hint: 'One item per line (max 12).' },
        { name: 'price_info', label: 'Price note', type: 'text', hint: 'e.g. “Contact us for a quote”.' },
        { name: 'image_path', label: 'Image', type: 'text', required: true, hint: IMAGE_HINT },
        { name: 'image_alt', label: 'Image description (alt text)', type: 'text', hint: 'Describe the picture for screen readers and Google.' },
        { name: 'meta_title', label: 'Google title', type: 'text', hint: 'Up to 60 characters. Include the service and Surulere or Lagos.' },
        { name: 'meta_description', label: 'Google description', type: 'text', hint: 'Up to 155 characters.' },
        { name: 'is_featured', label: 'Feature on the home page', type: 'checkbox' },
        SORT, ACTIVE,
      ]}
    />
  )
}

export function CategoriesPage() {
  return (
    <ResourceManager
      title="Categories" noun="Category" resource="categories" blank={{ sort_order: 100 }}
      primary={(i) => String(i.name)} secondary={(i) => String(i.description ?? '')}
      fields={[
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'slug', label: 'Slug', type: 'text', required: true, hint: SLUG_HINT },
        { name: 'description', label: 'Description', type: 'textarea' },
        SORT,
      ]}
    />
  )
}

export function ShowcasePage() {
  const services = useOptions<Service>('services')
  if (!services) return <div className="skeleton h-32" role="status" aria-label="Loading" />
  return (
    <ResourceManager
      title="Our work gallery" subtitle="Photos shown on the “Our work” page." noun="Gallery item" resource="showcase"
      blank={{ is_active: true, sort_order: 100 }}
      primary={(i) => String(i.title)} secondary={(i) => String(i.image_path)}
      fields={[
        { name: 'title', label: 'Title', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'text' },
        { name: 'image_path', label: 'Image', type: 'text', required: true, hint: IMAGE_HINT },
        { name: 'image_alt', label: 'Image description (alt text)', type: 'text' },
        { name: 'service_id', label: 'Related service', type: 'select', options: services },
        SORT, ACTIVE,
      ]}
    />
  )
}

export function FaqsPage() {
  const services = useOptions<Service>('services')
  if (!services) return <div className="skeleton h-32" role="status" aria-label="Loading" />
  return (
    <ResourceManager
      title="FAQs" noun="FAQ" resource="faqs" blank={{ is_active: true, sort_order: 100 }}
      primary={(i) => String(i.question)} secondary={(i) => String(i.answer)}
      fields={[
        { name: 'question', label: 'Question', type: 'text', required: true },
        { name: 'answer', label: 'Answer', type: 'textarea', required: true },
        { name: 'service_id', label: 'Show on a service page', type: 'select', options: services, hint: 'Leave empty for a general FAQ.' },
        SORT, ACTIVE,
      ]}
    />
  )
}

export function TestimonialsPage() {
  return (
    <ResourceManager
      title="Testimonials" subtitle="Only add genuine feedback from real customers. The section stays hidden while this list is empty."
      noun="Testimonial" resource="testimonials" blank={{ is_active: true, sort_order: 100 }}
      primary={(i) => String(i.author_name)} secondary={(i) => String(i.quote)}
      fields={[
        { name: 'author_name', label: 'Customer name', type: 'text', required: true },
        { name: 'author_context', label: 'Context (optional)', type: 'text', hint: 'e.g. “Church event, Surulere”.' },
        { name: 'quote', label: 'What they said', type: 'textarea', required: true },
        SORT, ACTIVE,
      ]}
    />
  )
}
