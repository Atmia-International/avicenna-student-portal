"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ListFilter,
  Bell,
  House,
  ChevronDown,
  History,
  Wallet,
} from "lucide-react";
import Login, { Brand } from "@/features/portal/Login";
import {
  years,
  today,
  Payment,
  payments,
  schedule,
  Semester,
} from "../features/portal/finance";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Screen,
  Review,
  PaymentResult,
  Notifications,
  Profile,
} from "@/features/portal/StudentScreens";

import PortalSelect from "@/features/portal/PortalSelect";
import Dashboard from "@/features/portal/Dashboard";
import PaymentHistory from "@/features/portal/PaymentHistory";
import Fees from "@/features/portal/Fees";
import { cn } from "@/lib/utils";
const pages = ["Dashboard", "Fees", "Payment history"] as const;
const icons = [House, Wallet, History];
type Page = (typeof pages)[number];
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
    // The dashboard brings its cards in with CSS.
    if (page === "Dashboard") return;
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
  // Kept here so the choice survives opening a receipt and coming back.
  const [historyYear, setHistoryYear] = useState<number | null>(null);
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
    setHistoryYear(null);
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
              label="Show semesters"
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
          "ui",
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
        ) : dashboard ? (
          <Dashboard
            year={year}
            changeYear={setYear}
            rows={rows}
            ledger={ledger}
            pay={start}
            openFees={() => go("Fees")}
            openHistory={() => go("Payment history")}
          />
        ) : (
          <PaymentHistory
            items={ledger}
            year={historyYear}
            changeYear={setHistoryYear}
            openReceipt={(id) => open({ screen: "Payment receipt", id })}
          />
        )}
      </main>
    </>
  );
}
