import type { SVGProps } from 'react'

type PatientIconProps = SVGProps<SVGSVGElement>

export function SearchIcon(props: PatientIconProps) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...props}>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  )
}

export function TrashIcon(props: PatientIconProps) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" {...props}>
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 10a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-10M9 7V4h6v3" />
    </svg>
  )
}
