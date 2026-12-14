import assert from "node:assert/strict";
import test from "node:test";
import { date } from "../features/portal/finance.ts";

test("payment dates use stable three-letter months and keep calendar days", () => {
  assert.equal(date("2026-09-21"), "21 Sep 2026");
  assert.equal(date("2026-03-02"), "02 Mar 2026");
  assert.equal(date("2024-02-29"), "29 Feb 2024");
  assert.equal(date("2027-01-01"), "01 Jan 2027");
});
