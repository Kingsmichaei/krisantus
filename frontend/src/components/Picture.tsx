import { imageSrcSet } from '../lib/images'

type Props = {
  src: string
  alt: string
  /** Tailwind aspect utility for the frame, e.g. "aspect-[4/3]". Reserves space so nothing shifts while loading. */
  frame?: string
  fit?: 'contain' | 'cover'
  sizes?: string
  priority?: boolean
  className?: string
}

/** Responsive, lazy-loaded image inside a fixed-ratio frame. Local images come from the site's own assets. */
export default function Picture({ src, alt, frame = 'aspect-[4/3]', fit = 'contain', sizes, priority = false, className = '' }: Props) {
  return (
    <div className={`img-frame ${frame} ${className}`}>
      <img
        src={src}
        srcSet={imageSrcSet(src)}
        sizes={sizes}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
      />
    </div>
  )
}
