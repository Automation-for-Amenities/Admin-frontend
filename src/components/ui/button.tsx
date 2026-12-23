import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const variants = cva("inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-primary-light", {
  variants: { variant: {
    default: "bg-linear-to-br from-[#A97B2E] via-[#F2D48B] to-[#B8893D] text-primary-foreground",
    outline: "border border-border text-primary-light hover:bg-primary/10",
    ghost: "text-destructive hover:bg-destructive/10",
  } },
  defaultVariants: { variant: "default" },
});
export const Button = ({ className, variant, ...p }: ComponentProps<"button"> & VariantProps<typeof variants>) =>
  <button type="button" className={cn(variants({ variant }), className)} {...p} />;
