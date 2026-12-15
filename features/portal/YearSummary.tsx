import { money, period, total, type Semester } from "./finance";

// The year's fees at a glance, for the dashboard.
export default function YearSummary({
  year,
  rows,
}: {
  year: number;
  rows: Semester[];
}) {
  const remaining = total(rows, "remaining");
  const paid = total(rows, "paid");
  const payable = paid + remaining;
  const percent = payable ? Math.round((paid / payable) * 100) : 0;
  return (
    <section className="sheet summary" aria-labelledby="year-fees">
      <div>
        <h2 id="year-fees">Fees for {period(year)}</h2>
        <p className="payable">
          <strong>{money(payable)}</strong> {percent}% paid
        </p>
      </div>
      <div>
        <div className="paidBar" aria-hidden="true">
          <span style={{ width: percent + "%" }} />
        </div>
        <dl>
          <div>
            <dt className="isPaid">Paid</dt>
            <dd>{money(paid)}</dd>
          </div>
          <div>
            <dt>Remaining</dt>
            <dd>{money(remaining)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
