import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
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
import { Field, FieldLabel } from "@/components/ui/field";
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
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  student,
  years,
  period,
  money,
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
    <main className="studentScreen">
      <div className="screenHeading">
        <Button variant="outline" size="icon" aria-label="Back" onClick={back}>
          <ArrowLeft />
        </Button>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <img src="/branding/avicenna-logo.png" alt="Avicenna" />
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
        <b>{student.name}</b>
        <small>
          {student.id} · {student.program}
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
      <Card className="panel screenCard">
        <CardTitle>No payment due</CardTitle>
        <CardDescription>This balance has already been paid.</CardDescription>
      </Card>
    );
  const payable = total(selected, "remaining");
  const scholarship = total(selected, "scholarship");
  const paid = total(selected, "paid");
  return (
    <>
      <div className="reviewBody">
        <Card className="panel screenCard reviewCard">
          <CardHeader>
            <StudentIdentity />
          </CardHeader>
          <CardContent>
            <div className="reviewLine">
              <h2>Tuition fees</h2>
              <span>{period(year)}</span>
            </div>
            {options.length > 1 && (
              <Select
                disabled={pending}
                value={String(choice)}
                onValueChange={(v) => select(Number(v))}
              >
                <SelectTrigger aria-label="Payment selection">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {options.map((s) => (
                      <SelectItem key={s.number} value={String(s.number)}>
                        Semester {s.number} · {s.term}
                      </SelectItem>
                    ))}
                    <SelectItem value="0">
                      Full year · All outstanding fees
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
            <Field className="paymentMethod">
              <FieldLabel htmlFor="payment-method">Payment method</FieldLabel>
              <Select
                value={method}
                onValueChange={setMethod}
                disabled={pending}
              >
                <SelectTrigger id="payment-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {methods.map(({ id, name, description, Icon }) => (
                      <SelectItem key={id} value={id}>
                        <Icon aria-hidden="true" />
                        {name} · {description}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <dl className="screenLines">
              {selected.map((s) => (
                <div key={s.number}>
                  <dt>
                    {selected.length === 1 && options.length > 1
                      ? "Tuition before deductions"
                      : "Semester " + s.number}
                    <small>Due {date(s.deadline)}</small>
                  </dt>
                  <dd>{money(s.tuition + s.extraCredit)}</dd>
                </div>
              ))}
              {!!scholarship && (
                <div>
                  <dt>Scholarship</dt>
                  <dd className="credit">−{money(scholarship)}</dd>
                </div>
              )}
              {!!paid && (
                <div>
                  <dt>Already paid</dt>
                  <dd>−{money(paid)}</dd>
                </div>
              )}
            </dl>
          </CardContent>
          <CardFooter>
            <span>
              Total to pay <small>USD</small>
            </span>
            <strong>{money(payable)}</strong>
          </CardFooter>
        </Card>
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
  {
    id: "online",
    name: "CCAvenue",
    description: "Pay online",
    Icon: CreditCard,
  },
  { id: "swift", name: "SWIFT", description: "Bank transfer", Icon: Landmark },
] as const;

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
    <footer className="confirmArea">
      {method === "online" ? (
        <>
          <p>Demo payment only. No money will be charged.</p>
          <Button className="primary" onClick={confirm}>
            Confirm payment · {money(total(selected, "remaining"))}
            <ChevronRight data-icon="inline-end" />
          </Button>
        </>
      ) : (
        <>
          <p role="status">
            {failed
              ? "Couldn’t create the PDF. Please try again."
              : ready
                ? "Demand note generated. Balance due until verification."
                : "Sample demand note only. No transfer will be initiated."}
          </p>
          <Button className="primary" disabled={pending} onClick={generate}>
            <Download data-icon="inline-start" />
            {pending
              ? "Preparing PDF…"
              : ready
                ? "Download again"
                : "Download demand note"}
          </Button>
        </>
      )}
    </footer>
  );
}

export function Confirmation({
  payment,
  history,
}: {
  payment: Payment;
  history: () => void;
}) {
  return (
    <Card className="panel screenCard confirmation">
      <CardHeader>
        <CheckCircle2 />
        <CardTitle>Payment successful</CardTitle>
        <CardDescription>
          Demo payment recorded. No money was charged.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <strong>{money(amount(payment))}</strong>
        <p>
          {semesters(payment)} · {date(payment.date)}
        </p>
        <small>
          {payment.method} · {payment.id}
        </small>
      </CardContent>
      <Button className="primary" onClick={() => download(payment)}>
        <Download data-icon="inline-start" />
        Download receipt
      </Button>
      <Button className="link" variant="link" onClick={history}>
        View payment history
      </Button>
    </Card>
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
        <Card className="panel noticeList">
          {alerts.length ? (
            alerts.map((s) => (
              <Button variant="ghost" key={s.number} onClick={() => start(s)}>
                <span className="tile">
                  <CalendarDays />
                </span>
                <span>
                  Semester {s.number} · {money(s.remaining)}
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
        <Card className="panel noticeList">
          {ledger.slice(0, 3).map((p) => (
            <Button
              variant="ghost"
              key={p.id}
              aria-label={"Download receipt " + p.id}
              onClick={() => download(p)}
            >
              <span className="tile">
                <ReceiptText />
              </span>
              <span>
                {money(amount(p))} received
                <small>
                  {semesters(p)} · {date(p.date)}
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
      <Card className="panel screenCard">
        <CardHeader>
          <StudentIdentity />
        </CardHeader>
        <CardContent>
          <h2 className="inline">
            <GraduationCap />
            Academic details
          </h2>
          <dl className="screenLines">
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
      <Card className="panel noticeList">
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
      <Button variant="outline" className="bordered signOut" onClick={logout}>
        <LogOut data-icon="inline-start" />
        Sign out
      </Button>
    </>
  );
}
