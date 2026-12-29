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
