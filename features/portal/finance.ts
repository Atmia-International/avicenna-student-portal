export const student = {
  name: "Aarav Sharma",
  id: "AV20240186",
  program: "Doctor of Medicine",
  entryYear: 2024,
  courseYears: 7,
};
export function academicYears(entryYear: number, duration: number) {
  return Array.from({ length: duration }, (_, index) => entryYear + index);
}
export const courseYears = academicYears(
  student.entryYear,
  student.courseYears,
);
const latestPublishedYear = 2026;
export const years = courseYears
  .filter((year) => year <= latestPublishedYear)
  .reverse();
export const firstSemester = (year: number) =>
  (year - student.entryYear) * 2 + 1;

export const semesterYear = (semester: number) =>
  student.entryYear + Math.floor((semester - 1) / 2);

export const period = (year: number) => year + "–" + (year + 1);
export const money = (amount: number) => "$" + amount.toLocaleString("en-US");
// ISO calendar dates must render identically across browser and server locales.
const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
export function date(iso: string) {
  const [year, month, day] = iso.split("-");
  const label = months[Number(month) - 1];
  return label && day ? `${day} ${label} ${year}` : iso;
}
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
export type Payment = {
  id: string;
  date: string;
  method: string;
  amounts: Record<number, number>;
};
export const payments: Payment[] = [
  {
    id: "AV-260921",
    date: "2026-09-21",
    method: "CCAvenue",
    amounts: { 5: 2000 },
  },
  {
    id: "AV-260302",
    date: "2026-03-02",
    method: "Bank transfer",
    amounts: { 4: 2500 },
  },
  {
    id: "AV-250915",
    date: "2025-09-15",
    method: "CCAvenue",
    amounts: { 3: 2500 },
  },
  {
    id: "AV-250305",
    date: "2025-03-05",
    method: "Bank transfer",
    amounts: { 2: 3000 },
  },
  {
    id: "AV-240910",
    date: "2024-09-10",
    method: "CCAvenue",
    amounts: { 1: 3000 },
  },
];
export function schedule(year: number, ledger: Payment[]) {
  if (!years.includes(year)) return [];
  return [0, 1].map((i) => {
    const number = firstSemester(year) + i;
    const tuition = 3000,
      extraCredit = 0,
      scholarship = year === student.entryYear ? 0 : 500;
    const payable = tuition + extraCredit - scholarship;
    const paid = ledger.reduce((sum, p) => sum + (p.amounts[number] ?? 0), 0);
    return {
      number,
      term: i ? "Spring " + (year + 1) : "Fall " + year,
      deadline: i ? year + 1 + "-03-15" : year + "-12-20",
      tuition,
      extraCredit,
      payable,
      scholarship,
      paid,
      remaining: payable - paid,
    };
  });
}
export type Semester = ReturnType<typeof schedule>[number];
export const deduction = (value: number) =>
  value ? "−" + money(value) : money(0);
export const total = (
  rows: Semester[],
  key: "extraCredit" | "tuition" | "scholarship" | "paid" | "remaining",
) => rows.reduce((sum, row) => sum + row[key], 0);
export const semesters = (p: Payment) =>
  "Semester" +
  (Object.keys(p.amounts).length > 1 ? "s " : " ") +
  Object.keys(p.amounts).join(" & ");
export const amount = (p: Payment) =>
  Object.values(p.amounts).reduce((a, b) => a + b, 0);
