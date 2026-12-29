import {
  isWeekendDate,
  isValidPriorClose,
} from "./year-end-dates.ts";

function expect(actual: boolean, expected: boolean) {
  if (actual !== expected) {
    throw new Error(`Expected ${expected}, received ${actual}`);
  }
}

Deno.test("December 29 weekdays and weekends", () => {
  expect(isWeekendDate("2026-12-29"), false);
  expect(isWeekendDate("2027-12-29"), false);
  expect(isWeekendDate("2028-12-29"), false);
  expect(isWeekendDate("2029-12-29"), true);
  expect(isWeekendDate("2030-12-29"), true);
  expect(isWeekendDate("2031-12-29"), false);
});

Deno.test("Valid preceding closes", () => {
  expect(isValidPriorClose("2026-12-28", "2026-12-29"), true);
  expect(isValidPriorClose("2029-12-28", "2029-12-29"), true);
  expect(isValidPriorClose("2030-12-27", "2030-12-29"), true);
  expect(isValidPriorClose("2031-12-26", "2031-12-29"), true);
});

Deno.test("Reject same-day, future and stale closes", () => {
  expect(isValidPriorClose("2026-12-29", "2026-12-29"), false);
  expect(isValidPriorClose("2026-12-30", "2026-12-29"), false);
  expect(isValidPriorClose("2026-12-21", "2026-12-29"), false);
});

Deno.test("Reject weekend close and invalid date", () => {
  expect(isValidPriorClose("2030-12-28", "2030-12-29"), false);
  expect(isValidPriorClose("invalid", "2026-12-29"), false);
});
