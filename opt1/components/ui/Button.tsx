import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "gold" | "ink" | "ghost";

const VARIANTS: Record<Variant, string> = {
  gold: "tf-btn tf-btn-solid",
  ink: "tf-btn tf-btn-solid",
  ghost: "tf-btn tf-btn-outline",
};

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  children: ReactNode;
}

export function ButtonLink({
  variant = "gold",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={`${VARIANTS[variant]} ${className}`} {...props}>
      {children}
    </Link>
  );
}
