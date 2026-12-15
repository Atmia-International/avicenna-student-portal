"use client";
import { useEffect, useState } from "react";
import {
  Bell,
  ChevronRight,
  IdCard,
  House,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Download,
  GraduationCap,
  History,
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
  Screen,
  Review,
  Confirmation,
  Notifications,
  Profile,
} from "@/features/portal/StudentScreens";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ItemGroup, Item, ItemContent, ItemMedia } from "@/components/ui/item";

import { Progress } from "@/components/ui/progress";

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
function Overview({
  rows,
  pay,
}: {
  rows: Semester[];
  pay: (semester: Semester) => void;
}) {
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
              <Button variant="default" onClick={() => pay(next)}>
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
type Detail =
  | { screen: "Notifications" | "Profile" }
  | { screen: "Review and confirm"; year: number; choice: number }
  | { screen: "Payment receipt"; id: string };
type View = { page: Page; year: number; detail?: Detail };
const initialView: View = { page: "Dashboard", year: years[0] };

export default function Portal() {
  const [logged, setLogged] = useState(true);
  const [view, setView] = useState<View>(initialView);
  const { page, year, detail } = view;
  const [ledger, setLedger] = useState(payments);
  const [seen, setSeen] = useState("");

  function navigate(next: View, replace = false) {
    const url = next.detail
      ? "#" + next.detail.screen.toLowerCase().replaceAll(" ", "-")
      : location.pathname + location.search;
    const state = { portal: next };
    if (replace) window.history.replaceState(state, "", url);
    else window.history.pushState(state, "", url);
    setView(next);
    window.scrollTo(0, 0);
  }
  function go(destination: Page) {
    navigate(
      {
        page: destination,
        year: destination === "Fees" || years.includes(year) ? year : years[0],
      },
      true,
    );
  }
  function setYear(value: number) {
    navigate({ page, year: value }, true);
  }
  function open(next: Detail) {
    if (!detail)
      window.history.replaceState({ portal: view }, "", location.href);
    navigate({ page, year, detail: next });
  }
  function logout() {
    navigate(initialView, true);
    sessionStorage.setItem("avicenna-logout", "yes");
    setLogged(false);
  }
  useEffect(() => {
    function restore() {
      setView(window.history.state?.portal ?? initialView);
    }
    restore();
    window.addEventListener("popstate", restore);
    setSeen(sessionStorage.getItem("avicenna-seen") ?? "");
    const saved = sessionStorage.getItem("avicenna-demo");
    if (saved) setLedger(JSON.parse(saved));
    setLogged(sessionStorage.getItem("avicenna-logout") !== "yes");
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const rows = schedule(year, ledger);
  const alerts = schedule(years[0], ledger).filter((s) => s.remaining > 0);
  const notificationKey = ledger[0]?.id ?? "";
  useEffect(() => {
    if (detail?.screen === "Notifications" && notificationKey !== seen) {
      setSeen(notificationKey);
      sessionStorage.setItem("avicenna-seen", notificationKey);
    }
  }, [detail, notificationKey, seen]);
  const review = detail?.screen === "Review and confirm" ? detail : null;
  const outstanding = review
    ? schedule(review.year, ledger).filter((s) => s.remaining > 0)
    : [];
  const selected = outstanding.filter(
    (s) => !review?.choice || s.number === review.choice,
  );
  function start(s: Semester) {
    open({
      screen: "Review and confirm",
      choice: s.number,
      year: detail?.screen === "Notifications" ? years[0] : year,
    });
  }
  function confirmPayment() {
    if (
      !review ||
      !selected.length ||
      window.history.state?.portal?.detail?.screen !== "Review and confirm"
    )
      return;
    const entry = {
      id: "AV-" + Date.now(),
      date: today(),
      method: "CCAvenue",
      amounts: Object.fromEntries(selected.map((s) => [s.number, s.remaining])),
    };
    const updated = [entry, ...ledger];
    sessionStorage.setItem("avicenna-demo", JSON.stringify(updated));
    setLedger(updated);
    navigate(
      { page, year, detail: { screen: "Payment receipt", id: entry.id } },
      true,
    );
  }
  const dashboard = page === "Dashboard";
  if (!logged)
    return (
      <Login
        enter={() => {
          sessionStorage.removeItem("avicenna-logout");
          navigate(initialView, true);
          setLogged(true);
        }}
      />
    );
  if (detail) {
    const receipt =
      detail.screen === "Payment receipt"
        ? ledger.find((p) => p.id === detail.id)
        : undefined;
    return (
      <Screen title={detail.screen} back={() => window.history.back()}>
        {detail.screen === "Profile" && <Profile go={go} logout={logout} />}
        {detail.screen === "Notifications" && (
          <Notifications alerts={alerts} ledger={ledger} start={start} />
        )}
        {review && (
          <Review
            year={review.year}
            choice={review.choice}
            options={outstanding}
            selected={selected}
            select={(choice) =>
              navigate({ page, year, detail: { ...review, choice } }, true)
            }
            confirm={confirmPayment}
          />
        )}
        {detail.screen === "Payment receipt" &&
          (receipt ? (
            <Confirmation
              payment={receipt}
              history={() => go("Payment history")}
            />
          ) : (
            <p>Receipt unavailable in this session.</p>
          ))}
      </Screen>
    );
  }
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
              onClick={() => open({ screen: "Notifications" })}
            >
              <Bell data-icon="inline-start" />
              {seen !== notificationKey && <i />}
            </Button>
            <Button
              variant="ghost"
              aria-label="Profile"
              onClick={() => open({ screen: "Profile" })}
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
            payYear={() =>
              open({ screen: "Review and confirm", year, choice: 0 })
            }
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
            {dashboard && <Overview rows={rows} pay={start} />}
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
    </>
  );
}
