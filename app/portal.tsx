"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronRight,
  IdCard,
  House,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  GraduationCap,
  History,
  LogOut,
  ReceiptText,
  Wallet,
} from "lucide-react";
import Campus from "../features/portal/Campus";
import {
  student,
  years,
  period,
  money,
  date,
  today,
  Payment,
  payments,
  schedule,
  Semester,
  total,
  amount,
  semesters,
} from "../features/portal/finance";
import { download } from "../features/portal/download";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ItemGroup, Item, ItemContent, ItemMedia } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import Fees from "@/features/portal/Fees";
import SemesterStatus from "@/features/portal/SemesterStatus";
import { cn } from "@/lib/utils";
const pages = ["Dashboard", "Fees", "Payment history"] as const;
const icons = [House, Wallet, History];
type Page = (typeof pages)[number];
function Brand() {
  return (
    <div className="brand">
      <img src="/branding/avicenna-logo.png" alt="" />
      <div>
        Avicenna<small>Student Portal</small>
      </div>
    </div>
  );
}
function Login({ enter }: { enter: () => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <main className="login">
      <div className="illustration">
        <Brand />
        <Campus />
      </div>
      <Card className="panel">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!sent) setSent(true);
            else if (code === "123456") enter();
            else setInvalid(true);
          }}
        >
          <CardHeader>
            <h1>{sent ? "Verify your email" : "Welcome back! 👋"}</h1>
            <CardDescription>
              {sent ? email : "Sign in to your student portal"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              {sent ? (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor="otp">One-time password</FieldLabel>
                  <InputOTP
                    id="otp"
                    maxLength={6}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    autoComplete="one-time-code"
                    value={code}
                    aria-invalid={invalid}
                    onChange={(v) => {
                      setCode(v);
                      setInvalid(false);
                    }}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }, (_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  {invalid && (
                    <FieldError>Enter the six-digit demo code.</FieldError>
                  )}
                  <p>
                    Demo code <b>123456</b> · No email sent
                  </p>
                </Field>
              ) : (
                <Field>
                  <FieldLabel htmlFor="email">University email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                  />
                </Field>
              )}
            </FieldGroup>
          </CardContent>
          <CardFooter>
            <Button variant="default" type="submit" className="primary">
              {sent ? "Verify and sign in" : "Send OTP"}
            </Button>
            <Button
              variant="link"
              type="button"
              className="link"
              onClick={() => {
                if (!sent) return enter();
                setCode("");
                setInvalid(false);
                setSent(false);
              }}
            >
              {sent ? "Change email" : "Preview demo account"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
function Overview({ rows, pay }: { rows: Semester[]; pay: () => void }) {
  const due = total(rows, "remaining"),
    paid = total(rows, "paid"),
    aid = total(rows, "scholarship");
  const next = rows.find((s) => s.remaining);
  const progress = Math.round((paid / (paid + due)) * 100);
  return (
    <div className="overview">
      <Card className="balance">
        <Wallet className="watermark" aria-hidden="true" />
        <CardHeader className="inline">
          <Wallet />
          Outstanding balance{" "}
          <Badge
            variant="secondary"
            className={cn("status", next ? "orange" : "green")}
          >
            {next ? "Payment due" : "All paid"}
          </Badge>
        </CardHeader>
        <CardContent>
          <strong>
            {money(due)} <small>USD</small>
          </strong>
        </CardContent>
        {next ? (
          <>
            <CardFooter className="due">
              <div className="inline">
                <CalendarDays />
                <span>
                  Due {date(next.deadline)}
                  <b>
                    {money(next.remaining)} · Semester {next.number}
                  </b>
                </span>
              </div>
              <Button variant="default" onClick={pay}>
                Pay now <ChevronRight data-icon="inline-end" />
              </Button>
            </CardFooter>
          </>
        ) : (
          <div className="inline">
            <CheckCircle2 />
            Paid in full
          </div>
        )}
      </Card>
      <Card className="panel summary">
        <CardHeader>
          <CardTitle className="inline">
            <GraduationCap />
            Fee overview
          </CardTitle>
        </CardHeader>
        <CardContent className="chart">
          <Progress
            aria-label="Fees paid"
            value={progress}
            className="paymentRing"
            style={{
              background:
                "conic-gradient(var(--brand) " +
                progress +
                "%, var(--secondary) 0)",
            }}
          >
            <div>
              <b>{progress}%</b>Paid
            </div>
          </Progress>{" "}
          <div className="legend">
            {["Total fees", "Scholarship", "Total payable", "Amount paid"].map(
              (label, i) => (
                <div key={label}>
                  <span>{label}</span>
                  <b>
                    {
                      [
                        money(
                          total(rows, "tuition") + total(rows, "extraCredit"),
                        ),
                        aid ? "−" + money(aid) : "None",
                        money(due + paid),
                        money(paid),
                      ][i]
                    }
                  </b>
                </div>
              ),
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
function Transactions({
  items,
  all,
  open,
}: {
  items: Payment[];
  all: boolean;
  open: () => void;
}) {
  return (
    <section>
      <div className="heading">
        <h2 className="inline">
          <ReceiptText />
          {all ? "All payments" : "Recent payments"}
        </h2>
        {!all && (
          <Button variant="link" className="link" onClick={open}>
            View all <ChevronRight data-icon="inline-end" />
          </Button>
        )}
      </div>
      <Card className="panel">
        <ItemGroup>
          {(all ? items : items.slice(0, 2)).map((p) => (
            <Item className="transaction" key={p.id}>
              <ItemMedia className="tile">
                <ReceiptText />
              </ItemMedia>
              <ItemContent>
                <b>{semesters(p)} tuition</b>
                <small>
                  {date(p.date)} · {p.method}
                </small>
                {all && <small>{p.id}</small>}
              </ItemContent>
              <b>{money(amount(p))}</b>
              <Button
                variant="outline"
                className="bordered"
                aria-label={"Download receipt " + p.id}
                onClick={() => download(p)}
              >
                <Download data-icon="inline-start" />
                <span>Receipt</span>
              </Button>
            </Item>
          ))}
        </ItemGroup>
      </Card>
    </section>
  );
}
type Modal = "Account" | "Notifications" | "Payment" | "Payment successful";
export default function Portal() {
  const [logged, setLogged] = useState(true);
  function go(destination: Page) {
    if (destination !== "Fees" && !years.includes(year)) setYear(years[0]);
    setPage(destination);
    window.scrollTo(0, 0);
  }
  const [page, setPage] = useState<Page>("Dashboard");
  const [year, setYear] = useState(years[0]);
  const [ledger, setLedger] = useState(payments);
  const [modal, show] = useState<Modal | null>(null);
  const [choice, select] = useState(0);

  useEffect(() => {
    const saved = sessionStorage.getItem("avicenna-demo");
    if (saved) setLedger(JSON.parse(saved));
    setLogged(sessionStorage.getItem("avicenna-logout") !== "yes");
  }, []);
  const rows = schedule(year, ledger);
  const outstanding = rows.filter((s) => s.remaining > 0);
  const selected = outstanding.filter((s) => !choice || s.number === choice);
  const alerts = schedule(years[0], ledger).filter((s) => s.remaining > 0);
  function start(s?: Semester) {
    select(s?.number ?? outstanding[0].number);
    show("Payment");
  }
  function confirmPayment() {
    const entry = {
      id: "AV-" + Date.now(),
      date: today(),
      method: "CCAvenue",
      amounts: Object.fromEntries(selected.map((s) => [s.number, s.remaining])),
    };
    const updated = [entry, ...ledger];
    sessionStorage.setItem("avicenna-demo", JSON.stringify(updated));
    setLedger(updated);
    show("Payment successful");
  }
  const dashboard = page === "Dashboard";
  if (!logged)
    return (
      <Login
        enter={() => {
          sessionStorage.removeItem("avicenna-logout");
          setLogged(true);
        }}
      />
    );
  return (
    <>
      <header>
        <div className="bar">
          <Brand />
          <nav aria-label="Student portal">
            {pages.map((name, i) => {
              const Icon = icons[i];
              return (
                <Button
                  variant="ghost"
                  key={name}
                  aria-label={name}
                  aria-current={name === page ? "page" : undefined}
                  onClick={() => go(name)}
                >
                  <Icon data-icon="inline-start" />
                  <span>{name}</span>
                </Button>
              );
            })}
          </nav>
          <div className="actions">
            <Button
              variant="ghost"
              className="bell"
              aria-label="Notifications"
              onClick={() => show("Notifications")}
            >
              <Bell data-icon="inline-start" />
              {!!alerts.length && <i />}
            </Button>
            <Button
              variant="ghost"
              aria-label="Student account"
              onClick={() => show("Account")}
            >
              <Avatar className="avatar">
                <AvatarFallback>AS</AvatarFallback>
              </Avatar>
              <ChevronDown data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </header>
      <main className={page === "Fees" ? "feesPage" : undefined}>
        {page === "Fees" ? (
          <Fees
            year={year}
            changeYear={setYear}
            rows={rows}
            start={start}
            payYear={() => {
              select(0);
              show("Payment");
            }}
            ledger={ledger}
          />
        ) : (
          <>
            <div className={cn("intro", dashboard && "studentIntro")}>
              <div>
                <h1>{dashboard ? student.name : page}</h1>
                <Badge variant="secondary" className="identity">
                  {!dashboard && <IdCard aria-hidden="true" />}
                  {student.id}
                  <span aria-hidden="true">{dashboard ? null : "•"}</span>
                  {student.program}
                </Badge>
              </div>
            </div>
            {dashboard && (
              <div className="sectionTitle">
                <h2 className="inline">
                  <Wallet />
                  Payments
                </h2>
                <Select
                  value={String(year)}
                  onValueChange={(v) => setYear(Number(v))}
                >
                  <SelectTrigger className="year" aria-label="Academic year">
                    <CalendarDays />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {years.map((y) => (
                        <SelectItem key={y} value={String(y)}>
                          {period(y)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>{" "}
              </div>
            )}
            {dashboard && <Overview rows={rows} pay={() => start()} />}
            {dashboard && (
              <section className="schedule">
                <div className="heading">
                  <h2 className="inline">
                    <BookOpen />
                    Semester breakdown
                  </h2>
                  <Button
                    variant="link"
                    className="link"
                    onClick={() => go("Fees")}
                  >
                    View fees <ChevronRight data-icon="inline-end" />
                  </Button>
                </div>
                <Card className="panel">
                  {" "}
                  <div className="row labels">
                    {[
                      "Semester",
                      "Due date",
                      "Payable",
                      "Paid",
                      "Remaining",
                      "Status",
                    ].map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </div>
                  {rows.map((s) => {
                    return (
                      <div className="semester" key={s.number}>
                        <div className="row">
                          <div className="inline">
                            <span className="tile">
                              <BookOpen />
                            </span>
                            <div>
                              <b>Semester {s.number}</b>
                              <small>{s.term}</small>
                            </div>
                          </div>
                          <span className="deadline">{date(s.deadline)}</span>
                          <span data-label="Payable">{money(s.payable)}</span>
                          <span data-label="Paid">{money(s.paid)}</span>
                          <b data-label="Remaining">{money(s.remaining)}</b>
                          <SemesterStatus s={s} />
                        </div>
                      </div>
                    );
                  })}
                </Card>{" "}
              </section>
            )}
            <Transactions
              items={ledger}
              all={!dashboard}
              open={() => go("Payment history")}
            />
          </>
        )}
      </main>
      <Dialog
        open={!!modal}
        onOpenChange={(open) => {
          if (!open) show(null);
        }}
      >
        <DialogContent aria-describedby={undefined} className="dialog">
          <DialogHeader className="heading">
            <DialogTitle>{modal}</DialogTitle>
          </DialogHeader>
          {modal === "Account" && (
            <>
              <GraduationCap />
              <b>{student.name}</b>
              <p>
                {student.program} · {student.id}
              </p>
              <Button
                variant="outline"
                className="bordered"
                onClick={() => {
                  show(null);
                  go("Dashboard");
                  setYear(years[0]);
                  sessionStorage.setItem("avicenna-logout", "yes");
                  setLogged(false);
                }}
              >
                <LogOut data-icon="inline-start" />
                Sign out
              </Button>
            </>
          )}
          {modal === "Notifications" &&
            (alerts.length ? (
              alerts.map((s) => (
                <Button
                  variant="outline"
                  className="bordered"
                  key={s.number}
                  onClick={() => {
                    setYear(years[0]);
                    start(s);
                  }}
                >
                  Semester {s.number} · {money(s.remaining)} due{" "}
                  {date(s.deadline)} <ArrowRight data-icon="inline-end" />
                </Button>
              ))
            ) : (
              <p>All fees paid.</p>
            ))}
          {modal === "Payment" && (
            <>
              <FieldSet>
                <FieldLegend className="sr-only">Payment amount</FieldLegend>
                <RadioGroup
                  aria-label="Payment amount"
                  value={String(
                    outstanding.length === 1 ? outstanding[0].number : choice,
                  )}
                  onValueChange={(v) => select(Number(v))}
                >
                  {outstanding.map((s) => (
                    <Label className="option" key={s.number}>
                      <RadioGroupItem value={String(s.number)} />{" "}
                      <span>
                        Semester {s.number}
                        <small>Due {date(s.deadline)}</small>
                      </span>
                      <b>{money(s.remaining)}</b>
                    </Label>
                  ))}
                  {outstanding.length > 1 && (
                    <Label className="option">
                      <RadioGroupItem value="0" /> Full balance
                      <b>{money(total(outstanding, "remaining"))}</b>
                    </Label>
                  )}
                </RadioGroup>
              </FieldSet>
              <Button
                variant="link"
                className="link"
                onClick={() => download(selected)}
              >
                <Download data-icon="inline-start" />
                Download fee demand
              </Button>
              <b className="inline">
                <CreditCard />
                CCAvenue
              </b>
              <p>Demo payment only. No money will be charged.</p>
              <Button
                variant="default"
                className="primary"
                onClick={confirmPayment}
              >
                Simulate payment · {money(total(selected, "remaining"))}
              </Button>
            </>
          )}
          {modal === "Payment successful" && (
            <>
              <CheckCircle2 />
              <b>
                {money(amount(ledger[0]))} · {semesters(ledger[0])}
              </b>
              <p>Demo payment recorded in payment history.</p>
              <Button
                variant="default"
                className="primary"
                onClick={() => download(ledger[0])}
              >
                <Download data-icon="inline-start" />
                Download receipt
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
