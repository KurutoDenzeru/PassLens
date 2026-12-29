// shadcn/ui Base UI progress recipe (base-nova): same anatomy and data-slot
// names, styled by the page's .progress classes in place of Tailwind.
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";

import { cn } from "@/lib/utils";

type ProgressProps = Omit<ProgressPrimitive.Root.Props, "className"> & {
  className?: string;
  indicatorClassName?: string;
  bindWidth?: "vercel" | "routerplus";
};

function Progress({ className, indicatorClassName, bindWidth, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("progress", className)}
      {...props}
    >
      <ProgressPrimitive.Track className="progress__track">
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn("progress__indicator", indicatorClassName)}
          {...(bindWidth ? { "data-bind-width": bindWidth } : {})}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
