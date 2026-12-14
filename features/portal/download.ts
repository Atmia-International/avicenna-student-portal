import {
  student,
  Payment,
  Semester,
  money,
  date,
  total,
  amount,
  today,
} from "./finance";

export async function download(record: Payment | Semester[]) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const demand = Array.isArray(record);
  const id = demand
    ? "Demand-" + record.map((s) => s.number).join("-")
    : "Receipt-" + record.id;
  const logo = new Image();
  logo.src = "/branding/avicenna-logo.png";
  await logo.decode();
  doc.addImage(logo, "PNG", 17, 14, 23, 23, undefined, "FAST");
  doc.setTextColor("#302879").setFontSize(19).text("Avicenna", 43, 28);
  doc.setFontSize(23).text(demand ? "Fee demand" : "Payment receipt", 20, 57);
  let y = 71;
  function line(label: string, value: string) {
    doc.setFontSize(11).setTextColor("#51576a").text(label, 20, y);
    doc.setTextColor("#191c34").text(value, 190, y, { align: "right" });
    doc.setDrawColor("#e6e7f0").line(20, y + 4, 190, y + 4);
    y += 12;
  }
  line("Student", student.name + " / " + student.id);
  line("Program", student.program);
  line(
    demand ? "Issued" : "Payment date",
    date(demand ? today() : record.date),
  );
  if (demand) {
    for (const s of record) {
      line("Semester " + s.number + " / " + s.term, "Due " + date(s.deadline));
      line("Tuition", money(s.tuition));
      if (s.extraCredit) line("Extra credit", money(s.extraCredit));
      line("Scholarship", money(s.scholarship));
      line("Already paid", money(s.paid));
      line("Outstanding", money(s.remaining));
    }
  } else {
    line("Reference", record.id);
    line("Payment method", record.method);
    for (const [n, value] of Object.entries(record.amounts))
      line("Semester " + n, money(value));
  }
  doc
    .setFontSize(15)
    .text(demand ? "Total due (USD)" : "Total paid (USD)", 20, y + 6)
    .text(
      money(demand ? total(record, "remaining") : amount(record)),
      190,
      y + 6,
      { align: "right" },
    );
  doc
    .setFontSize(10)
    .text("DEMO  /  Sample only. No funds transferred.", 20, 273);
  doc.save("Avicenna-" + id + ".pdf");
}
