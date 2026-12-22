import type { Noble } from "./api";
import { Arms } from "./Arms";
import { useTitleOf } from "./hooks";

/** Small arms with the title beside a name in a list. */
export function NobleMark({ noble }: { noble: Noble }) {
  const titleOf = useTitleOf();
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-200">
      <Arms arms={noble.arms} rank={noble.rank} tradition={noble.tradition} className="h-7" />
      {titleOf(noble.rank, noble)}
    </span>
  );
}
