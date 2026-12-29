// shadcn/ui Base UI button recipe (base-nova): same primitive, anatomy,
// data-slot names and variants, with the page's kit classes in place of Tailwind.
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type * as React from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";
type DataAttributes = { [key: `data-${string}`]: string | boolean | undefined };

type ButtonShared = DataAttributes & {
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: React.ReactNode;
};

type NativeButtonProps = Omit<ButtonPrimitive.Props, "className" | "render" | "children"> &
  ButtonShared & { href?: never };
type LinkButtonProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> &
  ButtonShared & { href: string };
type ButtonProps = NativeButtonProps | LinkButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default: "btn--primary",
  secondary: "btn--secondary",
  outline: "btn--outline",
  ghost: "btn--ghost",
  destructive: "btn--destructive",
  link: "btn--link",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: "",
  sm: "btn--sm",
  lg: "btn--lg",
  icon: "btn--icon",
};

function isLinkProps(props: ButtonProps): props is LinkButtonProps {
  return typeof (props as Partial<LinkButtonProps>).href === "string";
}

function Button(props: ButtonProps) {
  const variant = props.variant ?? "default";
  const size = props.size ?? "default";
  const classes = cn("btn", VARIANT_CLASSES[variant], SIZE_CLASSES[size], props.className);

  if (isLinkProps(props)) {
    const { href, className, variant: _variant, size: _size, children, ...anchorProps } = props;
    return (
      <a
        href={href}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={classes}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const { className, variant: _variant, size: _size, href: _href, children, ...buttonProps } = props;
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes}
      {...buttonProps}
    >
      {children}
    </ButtonPrimitive>
  );
}

export { Button };
export type { ButtonSize, ButtonVariant };
