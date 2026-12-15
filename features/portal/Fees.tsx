import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  FileText,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@/components/ui/empty";
import {
  courseYears,
  years,
  firstSemester,
  date,
  period,
  money,
  deduction,
  total,
  type Semester,
} from "./finance";
import { download } from "./download";
import TuitionArt from "./TuitionArt";
import YearStrip from "./YearStrip";
import SemesterStatus from "./SemesterStatus";
import "./fees.css";

type FeesProps = {
  year: number;
  changeYear: (year: number) => void;
  rows: Semester[];
  filter: string;
  setFilter: (value: string) => void;
  start: (semester: Semester) => void;
  payYear: () => void;
};

function YearBill({
  year,
  rows,
  payYear,
}: Pick<FeesProps, "year" | "rows" | "payYear">) {
  const remaining = total(rows, "remaining");
  const paid = total(rows, "paid");
  const percent = Math.round((paid / (paid + remaining)) * 100);
  return (
    <section className="sheet bill" aria-labelledby="year-bill">
      <TuitionArt />
      <h2 id="year-bill">
        {remaining ? "Left to pay" : "Paid in full"} for {period(year)}
      </h2>
      <strong>{money(remaining || paid)}</strong>
      <div className="paidBar" aria-hidden="true">
        <span style={{ width: percent + "%" }} />
      </div>
      <p className="billNote">
        <span>
          {money(paid)} of {money(paid + remaining)} paid
        </span>
        <span>{percent}%</span>
      </p>
      {/* With one semester left, its own Pay button already covers the year. */}
      {rows.filter((s) => s.remaining > 0).length > 1 && (
        <Button variant="ghost" className="soft" onClick={payYear}>
          Pay {money(remaining)} in full
        </Button>
      )}
    </section>
  );
}

function SemesterCard({
  s,
  expanded,
  start,
}: { s: Semester; expanded: boolean } & Pick<FeesProps, "start">) {
  return (
    <article className="sheet semesterCard">
      <div className="semesterHead">
        <span className="tag">
          <BookOpen />
        </span>
        <div>
          <h2>Semester {s.number}</h2>
          <small>{s.term}</small>
        </div>
        <SemesterStatus s={s} />
      </div>
      <div className="semesterDue">
        <dl>
          <div>
            <dt>{s.remaining > 0 ? "Left to pay" : "Paid"}</dt>
            <dd>
              <strong>{money(s.remaining || s.paid)}</strong>
            </dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>
              <time dateTime={s.deadline}>{date(s.deadline)}</time>
            </dd>
          </div>
        </dl>
        {s.remaining > 0 && (
          <div className="semesterActions">
            <Button
              variant="ghost"
              className="soft"
              aria-label={`Download demand note for semester ${s.number}`}
              onClick={() => download([s])}
            >
              <FileText data-icon="inline-start" />
              Demand note
            </Button>
            <Button className="solid" onClick={() => start(s)}>
              Pay {money(s.remaining)}
            </Button>
          </div>
        )}
      </div>
      <details open={expanded}>
        <summary>
          <ReceiptText aria-hidden="true" />
          Fee breakdown
          <ChevronDown aria-hidden="true" />
        </summary>
        <dl className="lines">
          <div>
            <dt>Tuition fees</dt>
            <dd>{money(s.tuition)}</dd>
          </div>
          <div>
            <dt>Extra credit</dt>
            <dd>{money(s.extraCredit)}</dd>
          </div>
          <div>
            <dt>Scholarship</dt>
            <dd>{deduction(s.scholarship)}</dd>
          </div>
          <div className="subtotal">
            <dt>Payable</dt>
            <dd>{money(s.payable)}</dd>
          </div>
          <div>
            <dt>Paid</dt>
            <dd>{deduction(s.paid)}</dd>
          </div>
          <div className="subtotal">
            <dt>Remaining</dt>
            <dd>{money(s.remaining)}</dd>
          </div>
        </dl>
      </details>
    </article>
  );
}

export default function Fees({
  year,
  changeYear,
  rows,
  start,
  payYear,
  filter,
  setFilter,
}: FeesProps) {
  const visible = rows.filter(
    (s) =>
      filter === "All semesters" ||
      (filter === "Paid" ? s.remaining === 0 : s.remaining > 0),
  );
  const nextDue = rows.find((s) => s.remaining > 0);
  const first = firstSemester(year);
  return (
    <>
      <YearStrip
        value={year}
        options={courseYears}
        onChange={(value) => {
          if (value === null) return;
          setFilter("All semesters");
          changeYear(value);
        }}
      />
      {rows.length === 0 ? (
        <Empty className="sheet feeEmpty">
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
            variant="ghost"
            className="soft"
            onClick={() => changeYear(years[0])}
          >
            Back to {period(years[0])}
          </Button>
        </Empty>
      ) : (
        <div className="split" key={year}>
          <YearBill year={year} rows={rows} payYear={payYear} />
          {visible.length ? (
            <div className="semesterList">
              {visible.map((s) => (
                <SemesterCard
                  key={s.number}
                  s={s}
                  expanded={s === nextDue}
                  start={start}
                />
              ))}
            </div>
          ) : (
            <Empty className="sheet feeEmpty">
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
                variant="ghost"
                className="soft"
                onClick={() => setFilter("All semesters")}
              >
                Show all semesters
              </Button>
            </Empty>
          )}
        </div>
      )}
    </>
  );
}
