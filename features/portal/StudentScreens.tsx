import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Copy,
  Check,
  RotateCcw,
  ChevronRight,
  CreditCard,
  Download,
  Landmark,
  GraduationCap,
  History,
  LogOut,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import PortalSelect from "./PortalSelect";
import {
  student,
  years,
  period,
  money,
  deduction,
  date,
  today,
  total,
  amount,
  semesters,
  type Semester,
  type Payment,
} from "./finance";
import { download } from "./download";
import "./student-screens.css";

export function Screen({
  title,
  back,
  children,
}: {
  title: string;
  back: () => void;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [title]);
  return (
    <main className="ui studentScreen">
      <div className="screenHeading">
        <Button variant="outline" size="icon" aria-label="Back" onClick={back}>
          <ArrowLeft />
        </Button>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
      </div>
      {children}
    </main>
  );
}

function StudentIdentity() {
  return (
    <div className="studentIdentity">
      <Avatar className="avatar">
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>
      <div>
        <b className="name">{student.name}</b>
        <small>
          {student.id}, {student.program}
        </small>
      </div>
    </div>
  );
}

export function Review({
  year,
  options,
  choice,
  select,
  selected,
  confirm,
}: {
  year: number;
  options: Semester[];
  choice: number;
  select: (choice: number) => void;
  selected: Semester[];
  confirm: () => void;
}) {
  const [method, setMethod] = useState("online");
  const [pending, setPending] = useState(false);
  if (!selected.length)
    return (
      <section className="sheet screenCard">
        <h2>No payment due</h2>
        <p>This balance has already been paid.</p>
      </section>
    );
  const payable = total(selected, "remaining");
  const scholarship = total(selected, "scholarship");
  const paid = total(selected, "paid");
  return (
    <>
      <div className="reviewBody review">
        <section className="sheet bill" aria-labelledby="review-total">
          <h2 id="review-total">Total to pay</h2>
          <strong aria-live="polite">{money(payable)}</strong>
          <p>
            {selected.length > 1
              ? `All fees due for ${period(year)}`
              : `Semester ${selected[0].number}, due ${date(selected[0].deadline)}`}
          </p>
          <dl className="lines">
            {selected.map((s) => (
              <div key={s.number}>
                <dt>
                  Semester {s.number} tuition
                  {selected.length > 1 && <small>Due {date(s.deadline)}</small>}
                </dt>
                <dd>{money(s.tuition + s.extraCredit)}</dd>
              </div>
            ))}
            {!!scholarship && (
              <div>
                <dt>Scholarship</dt>
                <dd>{deduction(scholarship)}</dd>
              </div>
            )}
            {!!paid && (
              <div>
                <dt>Already paid</dt>
                <dd>{deduction(paid)}</dd>
              </div>
            )}
          </dl>
        </section>
        <section className="sheet choices" aria-label="Payment details">
          <StudentIdentity />
          {options.length > 1 ? (
            <PortalSelect
              row
              label="What to pay"
              icon={BookOpen}
              disabled={pending}
              value={String(choice)}
              onValueChange={(v) => select(Number(v))}
              options={[
                ...options.map((s) => ({
                  value: String(s.number),
                  label: `Semester ${s.number}, ${s.term}`,
                })),
                { value: "0", label: "Full year, all fees due" },
              ]}
            />
          ) : (
            <div className="choiceRow">
              <span className="tag">
                <BookOpen />
              </span>
              <span className="choiceText">
                <small>What to pay</small>
                <span>
                  Semester {selected[0].number}, {selected[0].term}
                </span>
              </span>
            </div>
          )}
          <PortalSelect
            row
            label="Payment method"
            icon={method === "online" ? CreditCard : Landmark}
            value={method}
            onValueChange={setMethod}
            disabled={pending}
            options={methods}
          />
        </section>
      </div>
      <PaymentFooter
        key={selected.map((s) => s.number).join("-")}
        selected={selected}
        confirm={confirm}
        method={method}
        pending={pending}
        setPending={setPending}
      />
    </>
  );
}

const methods = [
  { value: "online", label: "CCAvenue, pay online" },
  { value: "swift", label: "SWIFT bank transfer" },
];

function ActionFooter({ children }: { children: ReactNode }) {
  return <footer className="confirmArea">{children}</footer>;
}

function PaymentFooter({
  selected,
  confirm,
  method,
  pending,
  setPending,
}: {
  selected: Semester[];
  confirm: () => void;
  method: string;
  pending: boolean;
  setPending: (pending: boolean) => void;
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  async function generate() {
    setPending(true);
    setFailed(false);
    try {
      await download(selected);
      setReady(true);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <ActionFooter>
      {method === "online" ? (
        <Button className="solid" onClick={confirm}>
          Confirm and pay {money(total(selected, "remaining"))}
        </Button>
      ) : (
        <>
          <p role="status">
            {failed
              ? "Couldn’t create the PDF. Please try again."
              : ready
                ? "Demand note generated. Balance due until verification."
                : "Sample demand note only. No transfer will be initiated."}
          </p>
          <Button className="solid" disabled={pending} onClick={generate}>
            <Download data-icon="inline-start" />
            {pending
              ? "Preparing PDF…"
              : ready
                ? "Download again"
                : "Download demand note"}
          </Button>
        </>
      )}
    </ActionFooter>
  );
}

type PaymentResultProps = { payment: Payment } & (
  | { failure?: never; history: () => void }
  | { failure: "declined" | "storage"; retry: () => void; fees: () => void }
);

export function PaymentResult(props: PaymentResultProps) {
  const { payment, failure } = props;
  const [preparing, setPreparing] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  async function saveReceipt() {
    setPreparing(true);
    setDownloadError(false);
    try {
      await download(payment);
    } catch {
      setDownloadError(true);
    } finally {
      setPreparing(false);
    }
  }

  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(payment.id);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  const StatusIcon = failure ? CircleX : CheckCircle2;
  const reference = failure ? "Attempt ID" : "Receipt ID";
  const message = failure === "storage"
    ? "Couldn’t save this demo payment. Your balance is unchanged."
    : failure
      ? "Demo payment declined. Your balance is unchanged."
      : "Demo payment only. No money was charged.";

  return (
    <>
      <div className="reviewBody">
        <Card className="sheet screenCard paymentResult" data-failed={!!failure}>
          <CardHeader>
            <CardTitle role="heading" aria-level={2}>
              <StatusIcon aria-hidden="true" />
              {failure ? "Amount still due" : "Payment successful"}
            </CardTitle>
            <div className="resultAmount">
              <strong>{money(amount(payment))}</strong>
            </div>
            <CardDescription role="status">{message}</CardDescription>
          </CardHeader>
          <CardContent>
            <StudentIdentity />
            <dl className="lines">
              <div>
                <dt><GraduationCap />Tuition</dt>
                <dd>{semesters(payment)}</dd>
              </div>
              <div>
                <dt><CalendarDays />{failure ? "Attempt date" : "Payment date"}</dt>
                <dd><time dateTime={payment.date}>{date(payment.date)}</time></dd>
              </div>
              <div>
                <dt><CreditCard />Method</dt>
                <dd>{payment.method}</dd>
              </div>
            </dl>
          </CardContent>
          <CardFooter>
            <div>
              <span>{reference}</span>
              <code>{payment.id}</code>
            </div>
            <span role="status">
              {copyState === "copied" && "Copied"}
              {copyState === "manual" && "Select ID to copy"}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label={`Copy ${reference}`}
              onClick={copyReference}
            >
              {copyState === "copied" ? <Check /> : <Copy />}
            </Button>
          </CardFooter>
        </Card>
      </div>
      <ActionFooter>
        {downloadError && <p role="alert">Couldn’t download the receipt. Please try again.</p>}
        {props.failure ? (
          <>
            <Button className="solid" onClick={props.retry}>
              <RotateCcw data-icon="inline-start" />
              Try again
            </Button>
            <Button className="textLink" variant="link" onClick={props.fees}>
              Back to fees
            </Button>
          </>
        ) : (
          <>
            <Button className="solid" disabled={preparing} onClick={saveReceipt}>
              <Download data-icon="inline-start" />
              {preparing ? "Preparing receipt…" : "Download receipt"}
            </Button>
            <Button className="textLink" variant="link" onClick={props.history}>
              View payment history
            </Button>
          </>
        )}
      </ActionFooter>
    </>
  );
}

export function Notifications({
  alerts,
  ledger,
  start,
}: {
  alerts: Semester[];
  ledger: Payment[];
  start: (s: Semester) => void;
}) {
  return (
    <>
      <section>
        <h2>Payment reminders</h2>
        <Card className="sheet noticeList">
          {alerts.length ? (
            alerts.map((s) => (
              <Button variant="ghost" key={s.number} onClick={() => start(s)}>
                <span className="tag">
                  <CalendarDays />
                </span>
                <span>
                  <b>Semester {s.number}, {money(s.remaining)}</b>
                  <small>
                    {today() > s.deadline ? "Overdue since" : "Due"}{" "}
                    {date(s.deadline)}
                  </small>
                </span>
                <ChevronRight data-icon="inline-end" />
              </Button>
            ))
          ) : (
            <div className="caughtUp">
              <CheckCircle2 />
              All published fees are paid.
            </div>
          )}
        </Card>
      </section>
      <section>
        <h2>Recent payments</h2>
        <Card className="sheet noticeList">
          {ledger.slice(0, 3).map((p) => (
            <Button
              variant="ghost"
              key={p.id}
              aria-label={"Download receipt " + p.id}
              onClick={() => download(p)}
            >
              <span className="tag">
                <ReceiptText />
              </span>
              <span>
                <b>{money(amount(p))} received</b>
                <small>
                  {semesters(p)}, {date(p.date)}
                </small>
              </span>
              <Download data-icon="inline-end" />
            </Button>
          ))}
        </Card>
      </section>
    </>
  );
}

export function Profile({
  go,
  logout,
}: {
  go: (page: "Fees" | "Payment history") => void;
  logout: () => void;
}) {
  const current = years[0];
  return (
    <>
      <Card className="sheet screenCard">
        <CardHeader>
          <StudentIdentity />
        </CardHeader>
        <CardContent>
          <h2 className="inline">
            <GraduationCap />
            Academic details
          </h2>
          <dl className="lines">
            <div>
              <dt>Academic year</dt>
              <dd>{period(current)}</dd>
            </div>
            <div>
              <dt>Course progress</dt>
              <dd>
                Year {current - student.entryYear + 1} of {student.courseYears}
              </dd>
            </div>
            <div>
              <dt>Enrollment year</dt>
              <dd>{student.entryYear}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Card className="sheet noticeList">
        <Button variant="ghost" onClick={() => go("Fees")}>
          <Wallet data-icon="inline-start" />
          Semester fees
          <ChevronRight data-icon="inline-end" />
        </Button>
        <Button variant="ghost" onClick={() => go("Payment history")}>
          <History data-icon="inline-start" />
          Payment history
          <ChevronRight data-icon="inline-end" />
        </Button>
      </Card>
      <Button variant="ghost" className="soft signOut" onClick={logout}>
        <LogOut data-icon="inline-start" />
        Sign out
      </Button>
    </>
  );
}
