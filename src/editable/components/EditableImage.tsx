'use client'

import { useEffect, useRef, useState } from 'react'

const PLACEHOLDER = '/placeholder.svg'

/** Post image that swaps to the placeholder when the remote file is missing. */
export function EditableImage({ src, alt, className, eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const source = src && src !== failedSrc ? src : PLACEHOLDER

  // The error event can fire before hydration, so check once on mount too.
  useEffect(() => {
    const image = ref.current
    if (src && image?.complete && image.naturalWidth === 0) setFailedSrc(src)
  }, [src])

  return (
    <img
      ref={ref}
      src={source}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      onError={() => src && setFailedSrc(src)}
    />
  )
}
