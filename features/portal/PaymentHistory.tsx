import {
  ChevronRight,
  CreditCard,
  Download,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ReceiptArt from "./ReceiptArt";
import YearStrip from "./YearStrip";
import {
  amount,
  date,
  money,
  period,
  semesters,
  semesterYear,
  years,
  type Payment,
} from "./finance";
import { download } from "./download";
import "./history.css";

const sum = (items: Payment[]) => items.reduce((n, p) => n + amount(p), 0);
const byBank = (p: Payment) => p.method === "Bank transfer";

export default function PaymentHistory({
  items,
  year,
  changeYear,
  openReceipt,
}: {
  items: Payment[];
  year: number | null;
  changeYear: (year: number | null) => void;
  openReceipt: (id: string) => void;
}) {
  // Payments belong to the year whose semester they cover, not the day they were made.
  const groups = years
    .filter((y) => year === null || y === year)
    .map((y) => ({
      year: y,
      items: items.filter(
        (p) => semesterYear(Number(Object.keys(p.amounts)[0])) === y,
      ),
    }))
    .filter((group) => group.items.length);
  const visible = groups.flatMap((group) => group.items);
  const bank = sum(visible.filter(byBank));
  const online = sum(visible) - bank;
  return (
    <>
      <YearStrip all value={year} options={years} onChange={changeYear} />
      <div className="split">
        <section className="sheet bill" aria-labelledby="total-paid">
          <ReceiptArt />
          <h2 id="total-paid">
            Total paid{year === null ? "" : " for " + period(year)}
          </h2>
          <strong aria-live="polite">{money(sum(visible))}</strong>
          <p>
            {visible.length} {visible.length === 1 ? "payment" : "payments"}
          </p>
          {visible.length > 0 && (
            <dl className="lines">
              {online > 0 && (
                <div>
                  <dt>Paid online</dt>
                  <dd>{money(online)}</dd>
                </div>
              )}
              {bank > 0 && (
                <div>
                  <dt>Bank transfer</dt>
                  <dd>{money(bank)}</dd>
                </div>
              )}
            </dl>
          )}
        </section>
        <div className="paymentYears">
          {groups.map((group) => (
            <section key={group.year} aria-labelledby={"paid-" + group.year}>
              <div className="paymentYear">
                <h2 id={"paid-" + group.year}>{period(group.year)}</h2>
                {year === null && <span>{money(sum(group.items))}</span>}
              </div>
              <ul className="sheet payments">
                {group.items.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => openReceipt(p.id)}>
                      <span className="tag">
                        {byBank(p) ? <Landmark /> : <CreditCard />}
                      </span>
                      <span className="paymentText">
                        <b className="name">{semesters(p)} tuition</b>
                        <small>
                          {date(p.date)}, {p.method}
                        </small>
                      </span>
                      <small className="reference">{p.id}</small>
                      <b className="name sum">{money(amount(p))}</b>
                      <ChevronRight aria-hidden="true" />
                    </button>
                    <Button
                      variant="ghost"
                      className="receipt"
                      aria-label={"Download receipt " + p.id}
                      onClick={() => download(p)}
                    >
                      <Download />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!groups.length && (
            <p className="sheet noPayments">
              No payments for this academic year.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
