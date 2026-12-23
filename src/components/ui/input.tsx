import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export const Input = ({ className, ...p }: ComponentProps<"input">) =>
  <input className={cn("h-11 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-sm outline-none focus:border-primary", className)} {...p} />;
