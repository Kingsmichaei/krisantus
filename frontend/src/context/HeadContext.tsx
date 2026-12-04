import { createContext } from 'react'
import type { HeadModel } from '../lib/head'

/** Set only during prerendering: <Seo> reports its head model here instead of touching the DOM. */
export const HeadCollectorContext = createContext<{ set: (model: HeadModel) => void } | null>(null)
