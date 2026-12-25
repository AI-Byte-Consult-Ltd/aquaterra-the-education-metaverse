import type { ReactNode } from "react";
import { ChevronDown, Info } from "lucide-react";

/** Long explanations, one tap away instead of in the way. */
export const Fold = ({ title, children }: { title: string; children: ReactNode }) => (
  <details className="group rounded-xl border border-border bg-card/60 px-4 py-3">
    <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
      <Info className="h-4 w-4 shrink-0 text-muted-foreground" />{title}<ChevronDown className="ms-auto h-4 w-4 transition group-open:rotate-180" />
    </summary>
    <div className="mt-3 space-y-2 text-sm text-muted-foreground">{children}</div>
  </details>
);
