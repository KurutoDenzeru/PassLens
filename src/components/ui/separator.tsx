// shadcn/ui Base UI separator recipe (base-nova): same primitive, anatomy and
// data-slot names, with the page's hairline class in place of Tailwind.
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";

import { cn } from "@/lib/utils";

type SeparatorProps = Omit<SeparatorPrimitive.Props, "className"> & { className?: string };

function Separator({ className, ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      className={cn("separator", className)}
      {...props}
    />
  );
}

export { Separator };
