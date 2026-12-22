import { ChevronDown, ChevronUp } from "lucide-react";

/** How many rows a long admin table shows before it is opened. */
export const FOLDED_ROWS = 10;

/** The button under a folded table. Nothing to unfold, nothing shown. */
export const ShowAll = ({ total, open, onToggle }: { total: number; open: boolean; onToggle: () => void }) =>
  total <= FOLDED_ROWS ? null : (
    <button onClick={onToggle} aria-expanded={open} className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
      {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      {open ? `Show only ${FOLDED_ROWS}` : `Show all ${total.toLocaleString("en")}`}
    </button>
  );
