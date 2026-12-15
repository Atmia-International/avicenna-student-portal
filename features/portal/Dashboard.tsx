import {
  BookOpen,
  BookOpenText,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  CreditCard,
  Download,
  GraduationCap,
  History,
  IdCard,
  Landmark,
  ReceiptText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  student,
  years,
  period,
  money,
  deduction,
  date,
  daysBetween,
  total,
  amount,
  semesters,
  type Payment,
  type Semester,
} from "./finance";
import { download } from "./download";
import Campus from "./Campus";
import PortalSelect from "./PortalSelect";
import YearSummary from "./YearSummary";
import SemesterStatus, { useLocalDay } from "./SemesterStatus";
import "./dashboard.css";

function TimeLeft({ deadline }: { deadline: string }) {
  const day = useLocalDay();
  if (!day) return null;
  const left = daysBetween(day, deadline);
  const days = Math.abs(left) + (Math.abs(left) === 1 ? " day" : " days");
  if (left < 0) return <span className="timeLeft overdue">{days} overdue</span>;
  if (left > 14) return null;
  return (
    <span className="timeLeft soon">{left ? days + " left" : "Due today"}</span>
  );
}

function Account({
  year,
  rows,
  pay,
}: {
  year: number;
  rows: Semester[];
  pay: (semester: Semester) => void;
}) {
  const next = rows.find((s) => s.remaining);
  return (
    <div className="columns account">
      <section className="due" aria-labelledby="next-payment">
        <Campus />
        <div className="dueAmount">
          <h2 id="next-payment">
            {next ? <CalendarClock /> : <CircleCheck />}
            {next ? "Next payment" : "No payment due"}
          </h2>
          {next && <strong>{money(next.remaining)}</strong>}
          <p>
            {next
              ? "Semester " + next.number + " tuition"
              : "All fees for " + period(year) + " are paid."}
          </p>
        </div>
        {next && (
          <div className="dueAction">
            <p>
              Due {date(next.deadline)} <TimeLeft deadline={next.deadline} />
            </p>
            <Button className="pay" onClick={() => pay(next)}>
              Pay {money(next.remaining)}
            </Button>
          </div>
        )}
      </section>
      <YearSummary year={year} rows={rows} />
    </div>
  );
}

// Explicit roles keep the table readable to assistive tech when it stacks on phones.
function FeeTable({ rows }: { rows: Semester[] }) {
  const billed = total(rows, "tuition") + total(rows, "extraCredit");
  return (
    <table role="table" className="feeTable">
      <thead role="rowgroup">
        <tr role="row">
          {["Semester", "Fees", "Scholarship", "Paid", "Remaining", "Status"].map(
            (label) => (
              <th role="columnheader" scope="col" key={label}>
                {label}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((s) => (
          <tr role="row" key={s.number}>
            <th role="rowheader" scope="row">
              <span className="term">
                <span className="tag">
                  <BookOpen />
                </span>
                <span>
                  <b>Semester {s.number}</b>
                  <small>
                    {s.term}, due {date(s.deadline)}
                  </small>
                </span>
              </span>
            </th>
            <td role="cell" data-label="Fees">{money(s.tuition + s.extraCredit)}</td>
            <td role="cell" data-label="Scholarship">{deduction(s.scholarship)}</td>
            <td role="cell" data-label="Paid">{deduction(s.paid)}</td>
            <td role="cell" data-label="Remaining">{money(s.remaining)}</td>
            <td role="cell" className="statusCell">
              <SemesterStatus s={s} />
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot role="rowgroup">
        <tr role="row">
          <th role="rowheader" scope="row">Year total</th>
          <td role="cell" data-label="Fees">{money(billed)}</td>
          <td role="cell" data-label="Scholarship">{deduction(total(rows, "scholarship"))}</td>
          <td role="cell" data-label="Paid">{deduction(total(rows, "paid"))}</td>
          <td role="cell" data-label="Remaining">{money(total(rows, "remaining"))}</td>
          <td role="cell" className="blank" />
        </tr>
      </tfoot>
    </table>
  );
}

export default function Dashboard({
  year,
  changeYear,
  rows,
  ledger,
  pay,
  openFees,
  openHistory,
}: {
  year: number;
  changeYear: (year: number) => void;
  rows: Semester[];
  ledger: Payment[];
  pay: (semester: Semester) => void;
  openFees: () => void;
  openHistory: () => void;
}) {
  const studyYear = years[0] - student.entryYear + 1;

  return (
    <>
      <section className="student" aria-label="Student">
        <div className="who">
          <h1>{student.name}</h1>
          <p>
            <GraduationCap />
            {student.program}
          </p>
        </div>
        <dl className="record">
          <div>
            <dt><IdCard /><span className="sr-only">Student ID</span></dt>
            <dd>{student.id}</dd>
          </div>
          <div>
            <dt><BookOpenText /><span className="sr-only">Year of study</span></dt>
            <dd>
              Year {studyYear} of {student.courseYears}
              <span className="yearMarks" aria-hidden="true">
                {Array.from({ length: student.courseYears }, (_, i) => (
                  <i key={i} className={i < studyYear ? "reached" : undefined} />
                ))}
              </span>
            </dd>
          </div>
        </dl>
        <div className="yearPick">
          <span aria-hidden="true">Academic year</span>
          <PortalSelect
            label="Academic year"
            icon={CalendarDays}
            value={String(year)}
            onValueChange={(value) => changeYear(Number(value))}
            options={years.map((y) => ({ value: String(y), label: period(y) }))}
          />
        </div>
      </section>

      <Account key={"account" + year} year={year} rows={rows} pay={pay} />

      <div className="columns">
        <section>
          <div className="sectionHead">
            <h2><ReceiptText />Semester fees</h2>
            <Button variant="ghost" className="more" onClick={openFees}>
              View details
              <ChevronRight />
            </Button>
          </div>
          <div className="sheet">
            <FeeTable key={year} rows={rows} />
          </div>
        </section>

        <section>
          <div className="sectionHead">
            <h2><History />Recent payments</h2>
            <Button variant="ghost" className="more" onClick={openHistory}>
              View all
              <ChevronRight />
            </Button>
          </div>
          <ul className="sheet paymentList">
            {ledger.slice(0, 3).map((p) => (
              <li key={p.id}>
                <span className="tag">
                  {p.method === "Bank transfer" ? <Landmark /> : <CreditCard />}
                </span>
                <div>
                  <b>{semesters(p)}</b>
                  <small>
                    {date(p.date)}, {p.method}
                  </small>
                </div>
                <b className="sum">{money(amount(p))}</b>
                <Button
                  variant="ghost"
                  size="icon"
                  className="receipt"
                  title="Download receipt"
                  aria-label={"Download receipt " + p.id}
                  onClick={() => download(p)}
                >
                  <Download />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
