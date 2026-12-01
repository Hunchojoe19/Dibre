import { cn } from "@/lib/utils"

type MarkProps = { className?: string; animated?: boolean; title?: string }

/**
 * Dibre "face-off" mark: two halves of a ball (two teams) split by a strike line.
 * Colours follow currentColor for the right half; the left half uses the brand lime.
 */
export function DibreMark({ className, animated = false, title = "Dibre" }: MarkProps) {
  return (
    <svg viewBox="0 0 100 100" className={cn("shrink-0", className)} role="img" aria-label={title}>
      <defs>
        <clipPath id="dibre-l">
          <polygon points="0,0 58,0 44,44 58,56 42,100 0,100" />
        </clipPath>
        <clipPath id="dibre-r">
          <polygon points="58,0 100,0 100,100 42,100 58,56 44,44" />
        </clipPath>
      </defs>
      <g className={animated ? "origin-center animate-[dibre-spin-in_0.9s_cubic-bezier(.2,.8,.2,1)_both]" : undefined}>
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="#C6F432"
          clipPath="url(#dibre-l)"
          className={animated ? "animate-[dibre-left_0.8s_cubic-bezier(.2,.8,.2,1)_both]" : undefined}
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="currentColor"
          clipPath="url(#dibre-r)"
          className={animated ? "animate-[dibre-right_0.8s_cubic-bezier(.2,.8,.2,1)_both]" : undefined}
        />
      </g>
    </svg>
  )
}

export function DibreLogo({
  className,
  markClassName,
  textClassName,
  animated,
}: {
  className?: string
  markClassName?: string
  textClassName?: string
  animated?: boolean
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <DibreMark className={cn("h-8 w-8", markClassName)} animated={animated} />
      <span className={cn("font-display text-2xl font-extrabold tracking-[-0.04em] leading-none", textClassName)}>dibre</span>
    </span>
  )
}
