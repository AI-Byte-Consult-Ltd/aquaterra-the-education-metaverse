import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The arrow back at the top of a page. It answers the tap at once: the arrow turns into a turning ring, and only when
 * that is on the screen does the next page load. The ring is a CSS animation, so it turns even while the map is drawn.
 */
export function BackLink({ to, children, className, label }: { to: string; children?: ReactNode; className?: string; label?: string }) {
  const navigate = useNavigate();
  const [going, setGoing] = useState(false);
  const left = useRef(false);

  const click = (e: MouseEvent) => {
    // a new tab or window is the browser's business
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (left.current) return;
    left.current = true;
    setGoing(true);
    // two frames, so the ring is painted before the work of the next page begins
    requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(() => navigate(to), 30)));
  };

  return (
    <Link
      to={to}
      onClick={click}
      aria-label={label}
      aria-busy={going}
      className={cn(
        "transition-[transform,color,background-color] active:scale-95",
        className ?? "-ms-2 flex min-h-10 items-center gap-1.5 rounded-full px-2 text-sm text-muted-foreground hover:text-foreground active:bg-primary/20",
        going && "text-primary",
        going && !className && "bg-primary/15",
      )}
    >
      {going ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowLeft className="h-4 w-4 rtl:rotate-180" />}
      {children}
    </Link>
  );
}
