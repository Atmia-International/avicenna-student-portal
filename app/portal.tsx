"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ListFilter,
  Bell,
  ChevronRight,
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
import Login, { Brand } from "@/features/portal/Login";
import {
  student,
  firstSemester,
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
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Screen,
  Review,
  PaymentResult,
  Notifications,
  Profile,
} from "@/features/portal/StudentScreens";
import { ItemGroup, Item, ItemContent, ItemMedia } from "@/components/ui/item";

import { Progress } from "@/components/ui/progress";

import PortalSelect from "@/features/portal/PortalSelect";
import Fees from "@/features/portal/Fees";
import SemesterStatus from "@/features/portal/SemesterStatus";
import { cn } from "@/lib/utils";
const pages = ["Dashboard", "Fees", "Payment history"] as const;
const icons = [House, Wallet, History];
type Page = (typeof pages)[number];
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
          Outstanding balance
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
  const [periodFilter, setPeriodFilter] = useState("all");
  const first = periodFilter === "all" ? null : firstSemester(Number(periodFilter));
  const visible = !all
    ? items.slice(0, 2)
    : first === null
      ? items
      : items.filter((p) => first in p.amounts || first + 1 in p.amounts);
  return (
    <section>
      <div className="heading">
        {all ? (
          <>
            <div aria-live="polite">
              <h2>{money(visible.reduce((sum, p) => sum + amount(p), 0))} paid</h2>
              <small>
                {visible.length} {visible.length === 1 ? "payment" : "payments"} · USD
              </small>
            </div>
            <PortalSelect
              label="Academic year"
              icon={CalendarDays}
              value={periodFilter}
              onValueChange={setPeriodFilter}
              options={[
                { value: "all", label: "All years" },
                ...years.map((year) => ({
                  value: String(year),
                  label: period(year),
                })),
              ]}
            />
          </>
        ) : (
          <>
            <h2 className="inline">
              <ReceiptText />
              Recent payments
            </h2>
            <Button variant="link" className="link" onClick={open}>
              View all <ChevronRight data-icon="inline-end" />
            </Button>
          </>
        )}
      </div>
      <Card className="panel">
        {!visible.length && <p className="p-5">No payments for this academic year.</p>}
        <ItemGroup>
          {visible.map((p) => (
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
  | { screen: "Payment receipt"; id: string }
  | {
      screen: "Payment failed";
      attempt: Payment;
      review: { screen: "Review and confirm"; year: number; choice: number };
      reason: "declined" | "storage";
    };
type View = { page: Page; year: number; detail?: Detail };
const initialView: View = { page: "Dashboard", year: years[0] };

export default function Portal() {
  const [logged, setLogged] = useState(true);
  const [view, setView] = useState<View>(initialView);
  const { page, year, detail } = view;
  const content = useRef<HTMLElement>(null);
  const previousPage = useRef(page);
  const [filter, setFilter] = useState("All semesters");
  const feesOrigin = useRef<Page>("Dashboard");

  useLayoutEffect(() => {
    const from = previousPage.current;
    previousPage.current = page;
    if (page === "Fees" && from !== page) feesOrigin.current = from;
    if (from === page || !content.current) return;

    // Reset only after the destination mounts, before the browser paints.
    window.scrollTo({ top: 0, behavior: "instant" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const offset = pages.indexOf(page) > pages.indexOf(from) ? 10 : -10;
    const animation = content.current.animate(
      [
        { opacity: 0, transform: `translateX(${offset}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 240, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" },
    );
    return () => animation.cancel();
  }, [page]);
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
    if (next.detail?.screen !== detail?.screen) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  function go(destination: Page) {
    if (!detail && destination === page) return;
    setFilter("All semesters");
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
    function fail(reason: "declined" | "storage") {
      if (!review) return;
      navigate(
        { page, year, detail: { screen: "Payment failed", attempt: entry, review, reason } },
        true,
      );
    }
    // Consume the demo decline once so the same selection can be retried.
    const url = new URL(window.location.href);
    if (url.searchParams.get("demoPayment") === "fail") {
      url.searchParams.delete("demoPayment");
      window.history.replaceState(window.history.state, "", url);
      return fail("declined");
    }
    try {
      sessionStorage.setItem("avicenna-demo", JSON.stringify(updated));
    } catch {
      return fail("storage");
    }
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
        {detail.screen === "Payment failed" && (
          <PaymentResult
            payment={detail.attempt}
            failure={detail.reason}
            retry={() => navigate({ page, year, detail: detail.review }, true)}
            fees={() => go("Fees")}
          />
        )}
        {detail.screen === "Payment receipt" &&
          (receipt ? (
            <PaymentResult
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
          {dashboard ? (
            <Brand />
          ) : (
            <div className="inline pageTitle">
              <Button
                variant="outline"
                size="icon"
                aria-label="Go back"
                onClick={() => go(page === "Fees" ? feesOrigin.current : "Dashboard")}
              >
                <ArrowLeft />
              </Button>
              <h1>{page}</h1>
            </div>
          )}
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
                  <span>{name === "Payment history" ? "History" : name}</span>
                </Button>
              );
            })}
          </nav>
          {dashboard && (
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
          )}
          {page === "Fees" && rows.length > 0 && (
            <PortalSelect
              label="Semester status"
              icon={ListFilter}
              value={filter}
              onValueChange={(value) => {
                setFilter(value);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
              options={["All semesters", "To pay", "Paid"].map((label) => ({
                label,
                value: label,
              }))}
            />
          )}
        </div>
      </header>
      <main
        key={page}
        ref={content}
        className={cn(
          "portalPage",
          dashboard && "dashboard",
          page === "Fees" && "feesPage",
          page === "Payment history" && "historyPage",
        )}
      >
        {page === "Fees" ? (
          <Fees
            year={year}
            changeYear={setYear}
            rows={rows}
            start={start}
            payYear={() =>
              open({ screen: "Review and confirm", year, choice: 0 })
            }
            filter={filter}
            setFilter={setFilter}
          />
        ) : (
          <>
            {dashboard && (
              <div className="intro studentIntro">
                <div>
                  <h1>{student.name}</h1>
                  <Badge variant="secondary" className="identity">
                    {student.id}
                    <span aria-hidden="true" />
                    {student.program}
                  </Badge>
                </div>
              </div>
            )}
            {dashboard && (
              <div className="sectionTitle">
                <h2 className="inline">
                  <Wallet />
                  Payments
                </h2>
                <PortalSelect
                  label="Academic year"
                  icon={CalendarDays}
                  value={String(year)}
                  onValueChange={(v) => setYear(Number(v))}
                  options={years.map((y) => ({
                    value: String(y),
                    label: period(y),
                  }))}
                />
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
