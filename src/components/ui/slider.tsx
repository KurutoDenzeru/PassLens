// shadcn/ui Base UI slider recipe (base-nova): the same primitive, anatomy and
// data-slot names, with the page's kit classes in place of Tailwind utilities.
// https://ui.shadcn.com/docs/components/base/slider
import { Slider as SliderPrimitive } from "@base-ui/react/slider";

import { cn } from "@/lib/utils";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabel,
  ...props
}: SliderPrimitive.Root.Props & { thumbLabel?: string }) {
  const values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max];

  return (
    <SliderPrimitive.Root
      className={cn("slider", typeof className === "string" ? className : undefined)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="slider__control" data-slot="slider-control">
        <SliderPrimitive.Track className="slider__track" data-slot="slider-track">
          <SliderPrimitive.Indicator className="slider__range" data-slot="slider-range" />
        </SliderPrimitive.Track>
        {values.map((_, index) => (
          <SliderPrimitive.Thumb
            key={`thumb-${index}`}
            data-slot="slider-thumb"
            className="slider__thumb"
            aria-label={thumbLabel}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
