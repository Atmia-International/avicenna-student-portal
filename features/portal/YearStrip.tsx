import { useLayoutEffect, useRef } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { period, years } from "./finance";

// One row of academic years. `all` adds a first choice for every year at once.
export default function YearStrip({
  value,
  options,
  all = false,
  onChange,
}: {
  value: number | null;
  options: number[];
  all?: boolean;
  onChange: (year: number | null) => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const track = strip.current;
    const active = track?.querySelector<HTMLElement>('[data-state="on"]');
    if (!track || !active) return;
    const center = () => {
      track.scrollLeft =
        active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
    };
    center();
    const observer = new ResizeObserver(center);
    observer.observe(track);
    return () => observer.disconnect();
  }, [value]);
  return (
    <div ref={strip} className="yearStrip">
      <ToggleGroup
        type="single"
        aria-label="Academic year"
        value={value === null ? "all" : String(value)}
        onValueChange={(next) => {
          if (next) onChange(next === "all" ? null : Number(next));
        }}
      >
        {all && <ToggleGroupItem value="all">All years</ToggleGroupItem>}
        {options.map((year) => (
          <ToggleGroupItem
            key={year}
            value={String(year)}
            aria-label={period(year)}
            data-upcoming={year > years[0] || undefined}
          >
            {year}–{String(year + 1).slice(-2)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
