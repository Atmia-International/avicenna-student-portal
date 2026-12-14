import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { today, type Semester } from "./finance";

export default function SemesterStatus({ s }: { s: Semester }) {
  // Read the student's local day only after hydration.
  const [localDay, setLocalDay] = useState<string | null>(null);
  useEffect(() => {
    setLocalDay(today());
  }, []);
  const overdue = localDay !== null && s.deadline < localDay && s.remaining > 0;
  return (
    <Badge
      variant="secondary"
      className={cn(
        "status",
        !s.remaining ? "green" : overdue ? "red" : s.paid ? "orange" : "",
      )}
    >
      {!s.remaining
        ? "Paid"
        : overdue
          ? "Overdue"
          : s.paid
            ? "Partially paid"
            : "Upcoming"}
    </Badge>
  );
}
