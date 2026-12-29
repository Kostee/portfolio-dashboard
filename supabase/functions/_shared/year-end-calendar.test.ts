import {
  isExpectedYearEndSession,
  previousYearEndSession,
} from "./year-end-dates.ts";

function equal(actual: unknown, expected: unknown) {
  if (actual !== expected) {
    throw new Error(`Expected ${expected}, got ${actual}`);
  }
}

Deno.test("2026 checkpoint", () => {
  equal(previousYearEndSession("2026-12-29", "NYSE"), "2026-12-28");
  equal(previousYearEndSession("2026-12-29", "LSE"), "2026-12-24");
});

Deno.test("2027 checkpoint", () => {
  equal(previousYearEndSession("2027-12-29", "NYSE"), "2027-12-28");
  equal(previousYearEndSession("2027-12-29", "LSE"), "2027-12-24");
  equal(isExpectedYearEndSession("2027-12-29", "GPW"), true);
});

Deno.test("Weekend checkpoints", () => {
  equal(isExpectedYearEndSession("2029-12-29", "GPW"), false);
  equal(previousYearEndSession("2029-12-29", "GPW"), "2029-12-28");
  equal(previousYearEndSession("2030-12-29", "NYSE"), "2030-12-27");
});

Deno.test("Christmas closures", () => {
  equal(isExpectedYearEndSession("2027-12-24", "NYSE"), false);
  equal(isExpectedYearEndSession("2027-12-27", "LSE"), false);
  equal(isExpectedYearEndSession("2027-12-28", "LSE"), false);
  equal(isExpectedYearEndSession("2027-12-24", "XETRA"), false);
});
