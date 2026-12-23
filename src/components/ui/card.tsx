import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }: ComponentProps<"div">) =>
  <div className={cn("rounded-2xl border border-border bg-card p-5 backdrop-blur", className)} {...p} />;
