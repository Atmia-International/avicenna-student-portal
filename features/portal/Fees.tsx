import { useLayoutEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  ListFilter,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@/components/ui/empty";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  courseYears,
  years,
  firstSemester,
  date,
  period,
  money,
  total,
  type Payment,
  type Semester,
} from "./finance";
import { download } from "./download";
import SemesterStatus from "./SemesterStatus";
import "./fees.css";

type YearProps = { year: number; changeYear: (year: number) => void };
type FeesProps = YearProps & {
  rows: Semester[];
  ledger: Payment[];
  start: (semester: Semester) => void;
  payYear: () => void;
};

function YearPicker({ year, changeYear }: YearProps) {
  const index = courseYears.indexOf(year);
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
  }, [year]);
  return (
    <section className="yearPicker">
      <div className="yearCaption">
        <h2>Academic year</h2>
        <span>
          Year {index + 1} of {courseYears.length}
        </span>
      </div>
      <div className="yearControls">
        <Button
          size="icon"
          variant="outline"
          disabled={index === 0}
          aria-label="Previous academic year"
          onClick={() => changeYear(courseYears[index - 1])}
        >
          <ChevronLeft />
        </Button>
        <div ref={strip} className="yearScroll">
          <ToggleGroup
            type="single"
            aria-label="Academic year"
            value={String(year)}
            onValueChange={(value) => {
              if (value) changeYear(Number(value));
            }}
          >
            {courseYears.map((y) => (
              <ToggleGroupItem
                key={y}
                value={String(y)}
                aria-label={period(y)}
                aria-current={years[0] === y ? "date" : undefined}
              >
                {y}–{String(y + 1).slice(-2)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <Button
          size="icon"
          variant="outline"
          disabled={index === courseYears.length - 1}
          aria-label="Next academic year"
          onClick={() => changeYear(courseYears[index + 1])}
        >
          <ChevronRight />
        </Button>
      </div>
    </section>
  );
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
function SemesterCard({
  s,
  start,
  ledger,
}: { s: Semester } & Pick<FeesProps, "start" | "ledger">) {
  const paid = s.remaining === 0;
  const receipts = paid ? ledger.filter((p) => p.amounts[s.number]) : [];
  return (
    <Card className="panel semesterCard">
      <CardHeader>
        <div className="termTitle">
          <CardTitle role="heading" aria-level={2}>
            Semester {s.number}
          </CardTitle>
          <SemesterStatus s={s} />
        </div>
        <CardDescription>
          {s.term} · Due <time dateTime={s.deadline}>{date(s.deadline)}</time>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="termTotals">
          <div>
            <dt>Payable</dt>
            <dd>{usd.format(s.payable)}</dd>
          </div>
          <div>
            <dt>Paid</dt>
            <dd className={s.paid ? "credited" : undefined}>
              {usd.format(s.paid)}
            </dd>
          </div>
          <div>
            <dt>Remaining</dt>
            <dd className={paid ? undefined : "outstanding"}>
              {usd.format(s.remaining)}
            </dd>
          </div>
        </dl>
        <dl className="termLines">
          <div>
            <dt>Tuition fees</dt>
            <dd>{usd.format(s.tuition)}</dd>
          </div>
          <div>
            <dt>Extra credit</dt>
            <dd>{usd.format(s.extraCredit)}</dd>
          </div>
          <div>
            <dt>Scholarship discount</dt>
            <dd>{usd.format(-s.scholarship || 0)}</dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter>
        {paid ? (
          receipts.map((p) => (
            <Button
              key={p.id}
              variant="outline"
              className="bordered"
              onClick={() => download(p)}
            >
              <Download data-icon="inline-start" />
              Receipt · {date(p.date)}
            </Button>
          ))
        ) : (
          <>
            <Button
              variant="outline"
              className="bordered"
              onClick={() => download([s])}
            >
              <FileText data-icon="inline-start" />
              Generate demand
            </Button>
            <Button className="primary" onClick={() => start(s)}>
              Pay {money(s.remaining)}
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

export default function Fees({
  year,
  changeYear,
  rows,
  start,
  payYear,
  ledger,
}: FeesProps) {
  const [filter, setFilter] = useState("All semesters");
  const balance = total(rows, "remaining");
  const visible = rows.filter(
    (s) =>
      filter === "All semesters" ||
      (filter === "Paid" ? s.remaining === 0 : s.remaining > 0),
  );
  const first = firstSemester(year);
  return (
    <>
      <div className="feesHeading">
        <h1>Fees</h1>
        {!!rows.length && (
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger aria-label="Semester status">
              <ListFilter />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {["All semesters", "To pay", "Paid"].map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      </div>
      <YearPicker
        year={year}
        changeYear={(value) => {
          setFilter("All semesters");
          changeYear(value);
        }}
      />
      {rows.length === 0 ? (
        <Empty className="panel feeEmpty">
          <EmptyHeader>
            <EmptyMedia>
              <CalendarDays />
            </EmptyMedia>
            <EmptyTitle>
              Semesters {first} &amp; {first + 1}
            </EmptyTitle>
            <EmptyDescription>
              Fees for {period(year)} have not been published.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            className="bordered"
            onClick={() => changeYear(years[0])}
          >
            Back to {period(years[0])}
          </Button>
        </Empty>
      ) : (
        <>
          <Card
            className="panel yearBalance"
            aria-label={"Fees for " + period(year)}
          >
            <CardContent>
              <dl>
                <div>
                  <dt>Paid this year</dt>
                  <dd className="credited">{money(total(rows, "paid"))}</dd>
                </div>
                <div>
                  <dt>Remaining</dt>
                  <dd>{money(balance)}</dd>
                </div>
              </dl>
            </CardContent>
            {balance ? (
              <Button className="primary" onClick={payYear}>
                Pay in full
              </Button>
            ) : (
              <Badge className="status green">All paid</Badge>
            )}
          </Card>
          {visible.length ? (
            <div className="termGrid">
              {visible.map((s) => (
                <SemesterCard
                  key={s.number}
                  s={s}
                  ledger={ledger}
                  start={start}
                />
              ))}
            </div>
          ) : (
            <Empty className="panel feeEmpty">
              <EmptyHeader>
                <EmptyMedia>
                  <Wallet />
                </EmptyMedia>
                <EmptyTitle>
                  {filter === "Paid"
                    ? "No fully paid semesters yet"
                    : "No outstanding fees"}
                </EmptyTitle>
              </EmptyHeader>
              <Button
                variant="outline"
                className="bordered"
                onClick={() => setFilter("All semesters")}
              >
                Show all semesters
              </Button>
            </Empty>
          )}
        </>
      )}
    </>
  );
}
