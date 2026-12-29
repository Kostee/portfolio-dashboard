export const WARSAW_TIME_ZONE = "Europe/Warsaw";
export const BASE_CURRENCY = "PLN";
export const ALPHA_VANTAGE_MIN_INTERVAL_MS = 12_500;

export const TWELVE_DATA_MIN_INTERVAL_MS = 8_000;

let twelveDataNextRequestAt = 0;

export async function waitForTwelveDataSlot(): Promise<void> {
  const now = Date.now();

  const scheduledAt = Math.max(
    now,
    twelveDataNextRequestAt,
  );

  twelveDataNextRequestAt =
    scheduledAt +
    TWELVE_DATA_MIN_INTERVAL_MS;

  const waitMs = scheduledAt - now;

  if (waitMs > 0) {
    await new Promise<void>(
      (resolve) =>
        setTimeout(resolve, waitMs),
    );
  }
}

let alphaVantageNextRequestAt = 0;

export async function waitForAlphaVantageSlot(): Promise<void> {
  const now = Date.now();

  const scheduledAt =
    Math.max(
      now,
      alphaVantageNextRequestAt,
    );

  alphaVantageNextRequestAt =
    scheduledAt +
    ALPHA_VANTAGE_MIN_INTERVAL_MS;

  const waitMs =
    scheduledAt - now;

  if (waitMs > 0) {
    await new Promise<void>(
      (resolve) =>
        setTimeout(
          resolve,
          waitMs,
        ),
    );
  }
}

export function roundToMinorUnit(
  value: number,
): number {
  return Math.round(
    (value + Number.EPSILON) * 100,
  ) / 100;
}

export function sanitizeProviderMessage(
  message: string,
): string {
  return message.replace(
    /API key as [A-Za-z0-9_-]+/gi,
    "API key as [REDACTED]",
  );
}

export type SyncRequest = {
  trigger?: "cron" | "manual";
  force?: boolean;
  dryRun?: boolean;
  retryFailedOnly?: boolean;
  targetSaturday?: string;
};

export type InstrumentRow = {
  id: string;
  workspace_id: string;
  name: string;
  ticker: string | null;
  exchange: string | null;
  default_currency: string;
  tracking_mode: string;
  is_active: boolean;
};

export type SourceRow = {
  workspace_id: string;
  instrument_id: string;
  provider:
    | "eodhd"
    | "alpha_vantage"
    | "twelve_data"
    | "bitvavo";
  provider_symbol: string;
  priority: number;
  is_enabled: boolean;
};

export type Quote = {
  provider: SourceRow["provider"];
  symbol: string;
  priceDate: string;
  price: number;
  currency: string;
  metadata: Record<string, unknown>;
};

export type FxQuote = {
  code: "USD" | "EUR";
  rateDate: string;
  rate: number;
  tableNo: string;
};

export type InstrumentResult = {
  instrumentId: string;
  ticker: string | null;
  status: "success" | "failed";
  quote?: Quote;
  errors: string[];
};

export function jsonResponse(
  body: unknown,
  status = 200,
): Response {
  return new Response(
    JSON.stringify(body, null, 2),
    {
      status,
      headers: {
        "Content-Type":
          "application/json; charset=utf-8",
      },
    },
  );
}

export function isIsoDate(
  value: string | undefined,
): value is string {
  return Boolean(
    value &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(
        Date.parse(`${value}T00:00:00Z`),
      ),
  );
}

export function addDays(
  dateValue: string,
  days: number,
): string {
  const date =
    new Date(`${dateValue}T00:00:00Z`);

  date.setUTCDate(
    date.getUTCDate() + days,
  );

  return date
    .toISOString()
    .slice(0, 10);
}

export function isSaturday(
  dateValue: string,
): boolean {
  return (
    new Date(
      `${dateValue}T00:00:00Z`,
    ).getUTCDay() === 6
  );
}

export function getWarsawParts(
  date: Date,
): {
  date: string;
  weekday: string;
  hour: number;
  minute: number;
} {
  const formatter =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone: WARSAW_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      },
    );

  const parts =
    Object.fromEntries(
      formatter
        .formatToParts(date)
        .filter(
          (part) =>
            part.type !== "literal",
        )
        .map((part) => [
          part.type,
          part.value,
        ]),
    );

  return {
    date:
      `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
}

export function formatDateInTimeZone(
  date: Date,
  timeZone: string,
): string {
  const parts =
    Object.fromEntries(
      new Intl.DateTimeFormat(
        "en-CA",
        {
          timeZone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        },
      )
        .formatToParts(date)
        .filter(
          (part) =>
            part.type !== "literal",
        )
        .map((part) => [
          part.type,
          part.value,
        ]),
    );

  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function parseNumber(
  value: unknown,
): number | null {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN;

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

export async function fetchJson(
  url: string,
  options?: {
    attempts?: number;
  },
): Promise<unknown> {
  const attempts =
    options?.attempts ?? 1;

  let latestError:
    Error | null = null;

  for (
    let attempt = 1;
    attempt <= attempts;
    attempt += 1
  ) {
    try {
      const response = await fetch(
        url,
        {
          headers: {
            Accept: "application/json",
            "User-Agent":
              "PortfolioDashboard/1.0 market-data-sync",
          },
          signal:
            AbortSignal.timeout(12_000),
        },
      );

      if (!response.ok) {
        const body =
          await response.text();

        throw new Error(
          `HTTP ${response.status}: ${body.slice(0, 300)}`,
        );
      }

      return await response.json();
    } catch (error) {
      latestError =
        error instanceof Error
          ? error
          : new Error(
              String(error),
            );

      if (attempt < attempts) {
        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              600 * attempt,
            ),
        );
      }
    }
  }

  throw latestError ??
    new Error("Request failed.");
}

export async function fetchEodhdQuote(
  symbol: string,
  targetFriday: string,
  apiKey: string,
  expectedCurrency: string,
): Promise<Quote> {
  const params =
    new URLSearchParams({
      api_token: apiKey,
      fmt: "json",
      period: "d",
      order: "d",
      from:
        addDays(
          targetFriday,
          -14,
        ),
      to: targetFriday,
    });

  const payload =
    await fetchJson(
      `https://eodhd.com/api/eod/${encodeURIComponent(symbol)}?${params.toString()}`,
    ) as Array<{
      date?: string;
      close?: number | string;
    }>;

  if (!Array.isArray(payload)) {
    throw new Error(
      `EODHD returned an invalid EOD payload for ${symbol}.`,
    );
  }

  const latest =
    payload
      .map((item) => ({
        date:
          item.date ?? "",
        close:
          parseNumber(
            item.close,
          ),
      }))
      .filter(
        (
          item,
        ): item is {
          date: string;
          close: number;
        } =>
          Boolean(item.date) &&
          item.close !== null &&
          item.date <=
            targetFriday,
      )
      .sort(
        (first, second) =>
          second.date.localeCompare(
            first.date,
          ),
      )[0];

  if (!latest) {
    throw new Error(
      `EODHD returned no completed daily close through ${targetFriday} for ${symbol}.`,
    );
  }

  return {
    provider: "eodhd",
    symbol,
    priceDate: latest.date,
    price: latest.close,
    currency:
      expectedCurrency,
    metadata: {
      endpoint: "eod",
      period: "d",
    },
  };
}

export async function fetchAlphaVantageQuote(
  symbol: string,
  targetFriday: string,
  apiKey: string,
  expectedCurrency: string,
): Promise<Quote> {
  const params =
    new URLSearchParams({
      function:
        "TIME_SERIES_DAILY",
      symbol,
      outputsize: "compact",
      apikey: apiKey,
    });

  await waitForAlphaVantageSlot();

  const payload =
    await fetchJson(
      `https://www.alphavantage.co/query?${params.toString()}`,
    ) as Record<string, unknown>;

  const providerMessage =
    payload.Note ??
    payload.Information ??
    payload["Error Message"];

  if (providerMessage) {
    throw new Error(
      String(providerMessage),
    );
  }

  const series =
    payload[
      "Time Series (Daily)"
    ] as
      | Record<
          string,
          Record<string, string>
        >
      | undefined;

  if (!series) {
    throw new Error(
      `Alpha Vantage returned no daily series for ${symbol}.`,
    );
  }

  const latest =
    Object.entries(series)
      .filter(
        ([date]) =>
          date <= targetFriday,
      )
      .sort(
        ([first], [second]) =>
          second.localeCompare(first),
      )
      .map(
        ([date, values]) => ({
          date,
          close:
            parseNumber(
              values["4. close"],
            ),
        }),
      )
      .find(
        (
          item,
        ): item is {
          date: string;
          close: number;
        } =>
          item.close !== null,
      );

  if (!latest) {
    throw new Error(
      `Alpha Vantage returned no completed daily close through ${targetFriday} for ${symbol}.`,
    );
  }

  return {
    provider: "alpha_vantage",
    symbol,
    priceDate: latest.date,
    price: latest.close,
    currency:
      expectedCurrency,
    metadata: {
      function:
        "TIME_SERIES_DAILY",
    },
  };
}

export async function fetchTwelveDataQuote(
  symbol: string,
  targetFriday: string,
  apiKey: string,
  expectedCurrency: string,
): Promise<Quote> {
  const params =
    new URLSearchParams({
      symbol,
      interval: "1day",
      outputsize: "10",
      apikey: apiKey,
    });

  await waitForTwelveDataSlot();

  const payload =
    await fetchJson(
      `https://api.twelvedata.com/time_series?${params.toString()}`,
    ) as {
      status?: string;
      message?: string;
      values?: Array<{
        datetime?: string;
        close?: string | number;
      }>;
    };

  if (
    payload.status === "error"
  ) {
    throw new Error(
      payload.message ??
        `Twelve Data returned an error for ${symbol}.`,
    );
  }

  const latest =
    (payload.values ?? [])
      .map((row) => ({
        date: row.datetime ?? "",
        close:
          parseNumber(row.close),
      }))
      .filter(
        (
          row,
        ): row is {
          date: string;
          close: number;
        } =>
          row.date.length > 0 &&
          row.date <= targetFriday &&
          row.close !== null,
      )
      .sort(
        (first, second) =>
          second.date.localeCompare(
            first.date,
          ),
      )[0];

  if (!latest) {
    throw new Error(
      `Twelve Data returned no completed daily close through ${targetFriday} for ${symbol}.`,
    );
  }

  return {
    provider: "twelve_data",
    symbol,
    priceDate: latest.date,
    price: latest.close,
    currency: expectedCurrency,
    metadata: {
      endpoint: "time_series",
      interval: "1day",
    },
  };
}

export async function fetchBitvavoQuote(
  market: string,
  targetFriday: string,
  priceType: "open" | "close" = "close",
): Promise<Quote> {
  const payload =
    await fetchJson(
      `https://api.bitvavo.com/v2/${encodeURIComponent(market)}/candles?interval=1d&limit=10`,
      { attempts: 2 },
    ) as Array<
      [
        string | number,
        string,
        string,
        string,
        string,
        string,
      ]
    >;

  if (!Array.isArray(payload)) {
    throw new Error(
      `Bitvavo returned an invalid candle payload for ${market}.`,
    );
  }

  const latest =
    payload
      .map((candle) => {
        const timestamp =
          Number(candle[0]);

        return {
          date:
            formatDateInTimeZone(
              new Date(timestamp),
              "Europe/Amsterdam",
            ),
          close:
            parseNumber(candle[priceType === "open" ? 1 : 4]),
          timestamp,
        };
      })
      .filter(
        (
          item,
        ): item is {
          date: string;
          close: number;
          timestamp: number;
        } =>
          item.close !== null &&
          Number.isFinite(
            item.timestamp,
          ) &&
          item.date <= targetFriday,
      )
      .sort(
        (first, second) =>
          second.date.localeCompare(
            first.date,
          ),
      )[0];

  if (!latest) {
    throw new Error(
      `Bitvavo returned no BTC daily ${priceType} through ${targetFriday}.`,
    );
  }

  const currency =
    market
      .split("-")
      .at(-1)
      ?.toUpperCase();

  if (
    !currency ||
    currency.length !== 3
  ) {
    throw new Error(
      `Cannot derive quote currency from Bitvavo market ${market}.`,
    );
  }

  return {
    provider: "bitvavo",
    symbol: market,
    priceDate: latest.date,
    price: latest.close,
    currency,
    metadata: {
      candleTimestamp:
        latest.timestamp,
      priceType,
      interval: "1d",
      timeZone:
        "Europe/Amsterdam",
    },
  };
}

export async function fetchNbpFx(
  targetFriday: string,
): Promise<FxQuote[]> {
  const startDate =
    addDays(
      targetFriday,
      -7,
    );

  const payload =
    await fetchJson(
      `https://api.nbp.pl/api/exchangerates/tables/A/${startDate}/${targetFriday}/?format=json`,
      { attempts: 2 },
    ) as Array<{
      no?: string;
      effectiveDate?: string;
      rates?: Array<{
        code?: string;
        mid?: number;
      }>;
    }>;

  if (
    !Array.isArray(payload) ||
    payload.length === 0
  ) {
    throw new Error(
      "NBP returned no table A data.",
    );
  }

  const latestTable =
    [...payload]
      .filter(
        (table) =>
          Boolean(
            table.effectiveDate,
          ) &&
          table.effectiveDate! <=
            targetFriday,
      )
      .sort(
        (first, second) =>
          second.effectiveDate!
            .localeCompare(
              first.effectiveDate!,
            ),
      )[0];

  if (
    !latestTable?.effectiveDate
  ) {
    throw new Error(
      `NBP returned no table A through ${targetFriday}.`,
    );
  }

  const result: FxQuote[] = [];

  for (
    const code of [
      "USD",
      "EUR",
    ] as const
  ) {
    const rate =
      latestTable.rates?.find(
        (item) =>
          item.code === code,
      );

    const value =
      parseNumber(rate?.mid);

    if (
      value === null ||
      value <= 0
    ) {
      throw new Error(
        `NBP table ${latestTable.no ?? "A"} has no valid ${code}/PLN rate.`,
      );
    }

    result.push({
      code,
      rateDate:
        latestTable.effectiveDate,
      rate: value,
      tableNo:
        latestTable.no ?? "A",
    });
  }

  return result;
}

export async function fetchBySource(
  source: SourceRow,
  instrument: InstrumentRow,
  targetFriday: string,
  eodhdApiKey:
    string | undefined,
  alphaVantageApiKey:
    string | undefined,
  twelveDataApiKey:
    string | undefined,
): Promise<Quote> {
  switch (source.provider) {
    case "eodhd":
      if (!eodhdApiKey) {
        throw new Error(
          "EODHD_API_KEY is not configured.",
        );
      }

      return await fetchEodhdQuote(
        source.provider_symbol,
        targetFriday,
        eodhdApiKey,
        instrument.default_currency,
      );

    case "alpha_vantage":
      if (!alphaVantageApiKey) {
        throw new Error(
          "ALPHA_VANTAGE_API_KEY is not configured.",
        );
      }

      return await fetchAlphaVantageQuote(
        source.provider_symbol,
        targetFriday,
        alphaVantageApiKey,
        instrument.default_currency,
      );

    case "twelve_data":
      if (!twelveDataApiKey) {
        throw new Error(
          "TWELVE_DATA_API_KEY is not configured.",
        );
      }

      return await fetchTwelveDataQuote(
        source.provider_symbol,
        targetFriday,
        twelveDataApiKey,
        instrument.default_currency,
      );

    case "bitvavo":
      return await fetchBitvavoQuote(
        source.provider_symbol,
        targetFriday,
      );
  }
}


export async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results =
    new Array<R>(
      items.length,
    );

  let nextIndex = 0;

  async function runWorker() {
    while (true) {
      const index =
        nextIndex;

      nextIndex += 1;

      if (
        index >=
        items.length
      ) {
        return;
      }

      results[index] =
        await worker(
          items[index],
        );
    }
  }

  await Promise.all(
    Array.from(
      {
        length:
          Math.min(
            concurrency,
            items.length,
          ),
      },
      () => runWorker(),
    ),
  );

  return results;
}

export async function fetchInstrumentQuote(
  instrument: InstrumentRow,
  sources: SourceRow[],
  targetFriday: string,
  eodhdApiKey:
    string | undefined,
  alphaVantageApiKey:
    string | undefined,
  twelveDataApiKey:
    string | undefined,
): Promise<InstrumentResult> {
  const errors: string[] = [];

  for (
    const source of sources
      .filter(
        (item) =>
          item.is_enabled,
      )
      .sort(
        (first, second) =>
          first.priority -
          second.priority,
      )
  ) {
    try {
      const quote =
        await fetchBySource(
          source,
          instrument,
          targetFriday,
          eodhdApiKey,
          alphaVantageApiKey,
          twelveDataApiKey,
        );

      if (
        quote.currency !==
        instrument.default_currency
      ) {
        throw new Error(
          `Currency mismatch: provider returned ${quote.currency}, instrument expects ${instrument.default_currency}.`,
        );
      }

      if (
        quote.price <= 0
      ) {
        throw new Error(
          `Invalid non-positive close ${quote.price}.`,
        );
      }

      return {
        instrumentId:
          instrument.id,
        ticker:
          instrument.ticker,
        status: "success",
        quote: {
          ...quote,
          price: roundToMinorUnit(
            quote.price,
          ),
        },
        errors,
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : String(error);

      const safeMessage =
        sanitizeProviderMessage(
          message,
        );

      errors.push(
        `${source.provider}:${source.provider_symbol}: ${safeMessage}`,
      );
    }
  }

  return {
    instrumentId:
      instrument.id,
    ticker:
      instrument.ticker,
    status: "failed",
    errors,
  };
}
