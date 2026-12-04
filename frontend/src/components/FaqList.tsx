import type { Faq } from '../api/types'

/** Accessible FAQ built on native <details> (works without JavaScript, crawlable text). */
export default function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-white">
      {faqs.map((faq) => (
        <details key={faq.id} className="group p-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold">
            <span>{faq.question}</span>
            <span aria-hidden="true" className="mt-0.5 text-xl leading-none text-brand transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 max-w-prose text-ink-soft">{faq.answer}</p>
        </details>
      ))}
    </div>
  )
}
