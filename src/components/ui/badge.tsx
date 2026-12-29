// shadcn/ui badge anatomy with the kit's .badge pill and one muted variant.
import type * as React from "react";

import { cn } from "@/lib/utils";

type BadgeVariant = "accent" | "muted";

function Badge({
  className,
  variant = "accent",
  ...props
}: React.ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      data-slot="badge"
      className={cn("badge", variant === "muted" && "badge--muted", className)}
      {...props}
    />
  );
}

export { Badge };
export type { BadgeVariant };
