export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export const focusInput =
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/24"

export const hasErrorInput = "border-destructive/64 ring-2 ring-destructive/24"

export type StyledProps<Props> = Omit<Props, "className"> & {
  className?: string
}
