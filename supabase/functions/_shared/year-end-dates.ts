export function isWeekendDate(date: string): boolean {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

export function isValidPriorClose(
  priceDate: string,
  targetDate: string,
): boolean {
  const target = new Date(`${targetDate}T00:00:00Z`);
  const quote = new Date(`${priceDate}T00:00:00Z`);

  const ageDays =
    (target.getTime() - quote.getTime()) / 86400000;

  return Number.isInteger(ageDays) &&
    ageDays >= 1 &&
    ageDays <= 7 &&
    !isWeekendDate(priceDate);
}

export function previousWeekday(date: string): string {
  const day = new Date(`${date}T12:00:00Z`);

  do {
    day.setUTCDate(day.getUTCDate() - 1);
  } while (day.getUTCDay() === 0 || day.getUTCDay() === 6);

  return day.toISOString().slice(0, 10);
}

export function isExpectedYearEndSession(
  date: string,
  exchange: string,
): boolean {
  if (isWeekendDate(date)) return false;

  const monthDay = date.slice(5);

  if (exchange === "NASDAQ" || exchange === "NYSE") {
    const christmas = new Date(`${date.slice(0, 4)}-12-25T12:00:00Z`);
    if (christmas.getUTCDay() === 6) {
      christmas.setUTCDate(24);
    } else if (christmas.getUTCDay() === 0) {
      christmas.setUTCDate(26);
    }

    return date !== christmas.toISOString().slice(0, 10);
  }

  if (exchange === "LSE") {
    const year = date.slice(0, 4);
    const holidays = new Set([`${year}-12-25`, `${year}-12-26`]);

    for (const day of [25, 26]) {
      const holiday = new Date(`${year}-12-${day}T12:00:00Z`);

      if (holiday.getUTCDay() === 0 || holiday.getUTCDay() === 6) {
        do {
          holiday.setUTCDate(holiday.getUTCDate() + 1);
        } while (
          holiday.getUTCDay() === 0 ||
          holiday.getUTCDay() === 6 ||
          holidays.has(holiday.toISOString().slice(0, 10))
        );

        holidays.add(holiday.toISOString().slice(0, 10));
      }
    }

    return !holidays.has(date);
  }

  if (exchange === "GPW" || exchange === "XETRA") {
    return !["12-24", "12-25", "12-26", "12-31"].includes(monthDay);
  }

  throw new Error(`Unsupported exchange: ${exchange}`);
}

export function previousYearEndSession(
  date: string,
  exchange: string,
): string {
  let candidate = previousWeekday(date);

  for (let i = 0; i < 7; i++) {
    if (isExpectedYearEndSession(candidate, exchange)) {
      return candidate;
    }

    candidate = previousWeekday(candidate);
  }

  throw new Error("Cannot determine preceding session");
}
