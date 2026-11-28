import type { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonStyles = cva(
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      tone: {
        accent: "bg-accent text-accent-ink hover:bg-ink hover:text-canvas",
        quiet: "bg-raised text-ink hover:bg-surface",
        ghost: "text-ink hover:bg-raised",
        line: "bg-canvas text-ink shadow-ring hover:bg-raised",
      },
    },
    defaultVariants: { tone: "accent" },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;

export function Button({ className, tone, type = "button", ...props }: Props) {
  return <button type={type} className={cn(buttonStyles({ tone }), className)} {...props} />;
}
