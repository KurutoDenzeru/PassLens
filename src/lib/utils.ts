// Join truthy class names. Same contract as shadcn's cn(), without pulling a
// Tailwind merge in: this page has no Tailwind, the design-taste kit has the
// classes.
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
