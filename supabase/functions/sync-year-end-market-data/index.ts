import { createClient } from "npm:@supabase/supabase-js@2";

import {
  addDays,
  fetchInstrumentQuote,
  fetchBitvavoQuote,
  fetchNbpFx,
  isIsoDate,
  jsonResponse,
  mapWithConcurrency,
} from "../_shared/market-data-providers.ts";

import type {
  InstrumentRow,
  SourceRow,
} from "../_shared/market-data-providers.ts";

import {
  isWeekendDate,
  isExpectedYearEndSession,
  previousYearEndSession,
} from "../_shared/year-end-dates.ts";

const EUROPE_EXCHANGES = new Set(["GPW", "XETRA", "LSE"]);
const US_EXCHANGES = new Set(["NASDAQ", "NYSE"]);
type YearEndRequest = {
  targetDate: string;
  workspaceId: string;
  dryRun?: boolean;
};

type PriceProposal = {
  instrumentId: string;
  ticker: string | null;
  priceDate: string;
  price: number;
  currency: string;
  provider: string;
  priceType: "open" | "close";
};

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const secret = Deno.env.get("MARKET_SYNC_CRON_SECRET");

  if (!secret) {
    return jsonResponse({ error: "Missing server configuration" }, 500);
  }

  if (request.headers.get("x-market-sync-secret") !== secret) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  try {
    const body = await request.json() as YearEndRequest;
    const targetDate = body.targetDate;

    const workspaceId = body.workspaceId;

    if (
      typeof workspaceId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workspaceId)
    ) {
      return jsonResponse({
        error: "A valid workspaceId is required",
      }, 400);
    }

    if (
      typeof targetDate !== "string" ||
      !isIsoDate(targetDate) ||
      !targetDate.endsWith("-12-29")
    ) {
      return jsonResponse({
        error: "targetDate must be December 29",
      }, 400);
    }

    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (targetDate !== today) {
      return jsonResponse({
        error: "Current-holdings preview requires today as targetDate",
      }, 400);
    }

    if (typeof body.dryRun !== "boolean") {
      return jsonResponse({
        error: "Explicit dryRun flag is required",
      }, 400);
    }

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !key) {
      return jsonResponse({ error: "Missing database configuration" }, 500);
    }

    const supabase = createClient(url, key, {
      auth: { persistSession: false },
    });

    const { data: positions, error: positionsError } = await supabase
      .from("portfolio_current_valued_unit_positions")
      .select("workspace_id, instrument_id, quantity")
      .eq("workspace_id", workspaceId);

    if (positionsError) throw positionsError;

    const heldIds = new Set(
      (positions ?? [])
        .filter((position) => Number(position.quantity) > 0)
        .map((position) => position.instrument_id),
    );

    if (heldIds.size === 0) {
      return jsonResponse({
        error: "No held unit positions found",
      }, 400);
    }

    const [instrumentResult, sourceResult] = await Promise.all([
      supabase.from("instruments")
        .select("id, workspace_id, name, ticker, exchange, default_currency, tracking_mode, is_active")
        .eq("is_active", true)
        .eq("workspace_id", workspaceId),

      supabase.from("market_data_instrument_sources")
        .select("workspace_id, instrument_id, provider, provider_symbol, priority, is_enabled")
        .eq("is_enabled", true)
        .eq("workspace_id", workspaceId),
    ]);

    if (instrumentResult.error) throw instrumentResult.error;
    if (sourceResult.error) throw sourceResult.error;

    const sources = sourceResult.data as SourceRow[];
    const instruments = (instrumentResult.data as InstrumentRow[])
      .filter((instrument) =>
        heldIds.has(instrument.id) &&
        (
          EUROPE_EXCHANGES.has(instrument.exchange ?? "") ||
          US_EXCHANGES.has(instrument.exchange ?? "") ||
          sources.some((source) =>
            source.instrument_id === instrument.id &&
            source.provider === "bitvavo"
          )
        )
      );

    const excludedHeldInstrumentIds = [...heldIds].filter(
      (id) => !instruments.some((instrument) => instrument.id === id),
    );

    const missingSourceInstrumentIds = instruments
      .filter((instrument) =>
        !sources.some((source) =>
          source.instrument_id === instrument.id
        )
      )
      .map((instrument) => instrument.id);

    const previousDate = addDays(targetDate, -1);
    const isWeekend = isWeekendDate(targetDate);

    const workspaces = [...new Set(
      instruments.map((instrument) => instrument.workspace_id),
    )];

    const results = [];

    for (const workspaceId of workspaces) {
      const workspaceInstruments = instruments.filter(
        (instrument) => instrument.workspace_id === workspaceId,
      );

      const proposals: PriceProposal[] = [];
      const errors: string[] = [];

      const usInstruments: InstrumentRow[] = [];

      for (const instrument of workspaceInstruments) {
        const instrumentSources = sources.filter(
          (source) =>
            source.workspace_id === workspaceId &&
            source.instrument_id === instrument.id,
        );


        if (instrumentSources.length === 0) {
          errors.push(`${instrument.name}: no enabled market data source`);
          continue;
        }
        const bitvavoSource = instrumentSources
          .filter((source) => source.provider === "bitvavo")
          .sort((a, b) => a.priority - b.priority)[0];

        if (bitvavoSource) {
          try {
            const quote = await fetchBitvavoQuote(
              bitvavoSource.provider_symbol,
              targetDate,
              "open",
            );

            if (
              quote.priceDate !== targetDate ||
              quote.currency !== instrument.default_currency ||
              !Number.isFinite(quote.price) ||
              quote.price <= 0
            ) {
              throw new Error("Invalid BTC daily open");
            }

            proposals.push({
              instrumentId: instrument.id,
              ticker: instrument.ticker,
              priceDate: quote.priceDate,
              price: quote.price,
              currency: quote.currency,
              provider: quote.provider,
              priceType: "open",
            });
          } catch {
            errors.push(`${instrument.name}: missing or invalid BTC daily open`);
          }

          continue;
        }

        if (US_EXCHANGES.has(instrument.exchange ?? "")) {
          usInstruments.push(instrument);
          continue;
        }

        if (!EUROPE_EXCHANGES.has(instrument.exchange ?? "")) {
          errors.push(`${instrument.name}: unsupported exchange`);
          continue;
        }

        if (!isExpectedYearEndSession(targetDate, instrument.exchange ?? "")) {
          const result = await fetchInstrumentQuote(
            instrument,
            instrumentSources,
            previousDate,
            Deno.env.get("EODHD_API_KEY"),
            Deno.env.get("ALPHA_VANTAGE_API_KEY"),
            Deno.env.get("TWELVE_DATA_API_KEY"),
          );

          const quote = result.quote;

          if (
            result.status !== "success" ||
            !quote ||
            quote.priceDate !== previousYearEndSession(targetDate, instrument.exchange ?? "") ||
            quote.currency !== instrument.default_currency ||
            !Number.isFinite(quote.price) ||
            quote.price <= 0
          ) {
            errors.push(`${instrument.name}: missing valid weekend close`);
            continue;
          }

          proposals.push({
            instrumentId: instrument.id,
            ticker: instrument.ticker,
            priceDate: quote.priceDate,
            price: quote.price,
            currency: quote.currency,
            provider: quote.provider,
            priceType: "close",
          });

          continue;
        }

        const { data, error } = await supabase
          .from("instrument_daily_open_prices")
          .select("trading_date, open_price, currency, provider")
          .eq("workspace_id", workspaceId)
          .eq("instrument_id", instrument.id)
          .eq("trading_date", targetDate)
          .maybeSingle();

        if (
          error ||
          !data ||
          data.currency !== instrument.default_currency ||
          !Number.isFinite(Number(data.open_price)) ||
          Number(data.open_price) <= 0
        ) {
          errors.push(`${instrument.name}: missing or invalid daily open`);
          continue;
        }

        proposals.push({
          instrumentId: instrument.id,
          ticker: instrument.ticker,
          priceDate: data.trading_date,
          price: Number(data.open_price),
          currency: data.currency,
          provider: data.provider,
          priceType: "open",
        });
      }

      const usResults = await mapWithConcurrency(
        usInstruments,
        2,
        async (instrument) => {
          return await fetchInstrumentQuote(
            instrument,
            sources.filter((source) =>
              source.workspace_id === workspaceId &&
              source.instrument_id === instrument.id
            ),
            previousDate,
            Deno.env.get("EODHD_API_KEY"),
            Deno.env.get("ALPHA_VANTAGE_API_KEY"),
            Deno.env.get("TWELVE_DATA_API_KEY"),
          );
        },
      );

      for (const result of usResults) {
        const quote = result.quote;
        const instrument = usInstruments.find(
          (item) => item.id === result.instrumentId
        );

        if (
          result.status !== "success" ||
          !quote ||
          !instrument || quote.priceDate !== previousYearEndSession(targetDate, instrument.exchange ?? "")
        ) {
          errors.push(
            `${result.ticker}: missing valid preceding-session close`,
          );
          continue;
        }

        proposals.push({
          instrumentId: result.instrumentId,
          ticker: result.ticker,
          priceDate: quote.priceDate,
          price: quote.price,
          currency: quote.currency,
          provider: quote.provider,
          priceType: "close",
        });
      }

      results.push({
        workspaceId,
        expectedInstrumentCount: workspaceInstruments.length,
        proposalCount: proposals.length,
        proposals,
        errors,
      });
    }

    const fxQuotes = await fetchNbpFx(targetDate);

    for (const code of ["EUR", "USD"]) {
      const quote = fxQuotes.find((item) => item.code === code);

      if (
        !quote ||
        !Number.isFinite(quote.rate) ||
        quote.rate <= 0 ||
        quote.rateDate > targetDate
      ) {
        throw new Error(`Missing or invalid NBP rate: ${code}`);
      }
    }

    const marketDataComplete =
      instruments.length > 0 &&
      missingSourceInstrumentIds.length === 0 &&
      results.length === 1 &&
      results.every((result) =>
        result.errors.length === 0 &&
        result.proposalCount === result.expectedInstrumentCount
      );

    const fxReady = ["EUR", "USD"].every((code) => {
      const quote = fxQuotes.find((item) => item.code === code);
      return quote &&
        quote.rateDate >= addDays(targetDate, -7) &&
        (isWeekend || quote.rateDate === targetDate);
    });

    let previewId: string | null = null;

    if (!body.dryRun) {
      if (!marketDataComplete || !fxReady) {
        return jsonResponse({
          error: "Market data or FX rates are incomplete",
          marketDataComplete,
          fxReady,
          workspaces: results,
        }, 409);
      }

      const { data, error } = await supabase.rpc(
        "stage_year_end_market_preview",
        {
          p_workspace_id: workspaceId,
          p_target_date: targetDate,
          p_proposals: results[0].proposals,
          p_fx_quotes: fxQuotes,
        },
      );

      if (error || typeof data !== "string") {
        throw new Error("Could not stage year-end preview");
      }

      previewId = data;
    }

    return jsonResponse({
      targetDate,
      previousDate,
      dryRun: body.dryRun,
      writesPerformed: previewId !== null,
      snapshotsWritten: false,
      implementationStage: previewId
        ? "staged-preview"
        : "validated-preview",
      previewId,
      heldInstrumentCount: heldIds.size,
      excludedHeldInstrumentIds,
      missingSourceInstrumentIds,
      marketDataComplete,
      fxReady,
      readyToApply: previewId !== null,
      fxQuotes,
      workspaces: results,
    });
  } catch (error) {
    console.error("Year-end market data preview failed");

    return jsonResponse({
      error: "Year-end market data preview failed",
    }, 500);
  }
});
