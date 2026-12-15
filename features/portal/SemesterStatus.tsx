import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, CircleDashed, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { today, type Semester } from "./finance";

// Read the student's local day only after hydration.
export function useLocalDay() {
  const [localDay, setLocalDay] = useState<string | null>(null);
  useEffect(() => {
    setLocalDay(today());
  }, []);
  return localDay;
}

export default function SemesterStatus({ s }: { s: Semester }) {
  const localDay = useLocalDay();
  const overdue = localDay !== null && s.deadline < localDay && s.remaining > 0;
  const Icon = !s.remaining
    ? CircleCheck
    : overdue
      ? CircleAlert
      : s.paid
        ? CircleDashed
        : Clock;
  return (
    <Badge
      variant="secondary"
      className={cn(
        "status",
        !s.remaining ? "green" : overdue ? "red" : s.paid ? "orange" : "",
      )}
    >
      <Icon aria-hidden="true" />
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
