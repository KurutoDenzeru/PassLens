// shadcn/ui Base UI accordion recipe (base-nova): same primitive, anatomy and
// data-slot names, with the page's kit classes in place of Tailwind.
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";

import { cn } from "@/lib/utils";

type AccordionProps = Omit<AccordionPrimitive.Root.Props, "className"> & { className?: string };
type ItemProps = Omit<AccordionPrimitive.Item.Props, "className"> & { className?: string };
type TriggerProps = Omit<AccordionPrimitive.Trigger.Props, "className"> & { className?: string };
type ContentProps = Omit<AccordionPrimitive.Panel.Props, "className"> & { className?: string };

function Accordion({ className, ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("accordion", className)}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: ItemProps) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("accordion__item", className)}
      {...props}
    />
  );
}

function AccordionTrigger({ className, children, ...props }: TriggerProps) {
  return (
    <AccordionPrimitive.Header className="accordion__header">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn("accordion__trigger", className)}
        {...props}
      >
        {children}
        <svg
          data-slot="accordion-trigger-icon"
          className="accordion__chevron"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <path
            d="m6 9 6 6 6-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: ContentProps) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="accordion__panel"
      {...props}
    >
      <div className={cn("accordion__content", className)}>{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
