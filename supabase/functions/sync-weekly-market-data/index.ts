import { createClient } from "npm:@supabase/supabase-js@2";
import { BASE_CURRENCY, jsonResponse, isIsoDate, addDays, isSaturday, getWarsawParts, fetchNbpFx, mapWithConcurrency, fetchInstrumentQuote } from "../_shared/market-data-providers.ts";
import type { SyncRequest, InstrumentRow, SourceRow, FxQuote } from "../_shared/market-data-providers.ts";

Deno.serve(
  async (
    request: Request,
  ): Promise<Response> => {
    if (
      request.method !== "POST"
    ) {
      return jsonResponse(
        {
          error:
            "Method not allowed.",
        },
        405,
      );
    }

    const cronSecret =
      Deno.env.get(
        "MARKET_SYNC_CRON_SECRET",
      );

    if (!cronSecret) {
      return jsonResponse(
        {
          error:
            "MARKET_SYNC_CRON_SECRET is not configured.",
        },
        500,
      );
    }

    if (
      request.headers.get(
        "x-market-sync-secret",
      ) !== cronSecret
    ) {
      return jsonResponse(
        {
          error: "Unauthorized.",
        },
        401,
      );
    }

    const supabaseUrl =
      Deno.env.get(
        "SUPABASE_URL",
      );

    const serviceRoleKey =
      Deno.env.get(
        "SUPABASE_SERVICE_ROLE_KEY",
      );

    if (
      !supabaseUrl ||
      !serviceRoleKey
    ) {
      return jsonResponse(
        {
          error:
            "Supabase runtime secrets are unavailable.",
        },
        500,
      );
    }

    let body: SyncRequest = {};

    try {
      body =
        await request.json();
    } catch {
      body = {};
    }

    const now = new Date();
    const warsaw =
      getWarsawParts(now);

    const force =
      body.force === true;

    const dryRun =
      body.dryRun === true;

    const retryFailedOnly =
      body.retryFailedOnly === true;

    if (
      !force &&
      (
        warsaw.weekday !== "Sat" ||
        warsaw.hour !== 8 ||
        warsaw.minute < 5 ||
        warsaw.minute > 20
      )
    ) {
      return jsonResponse({
        status:
          "skipped_outside_warsaw_window",
        warsawNow: warsaw,
      });
    }

    const targetSaturday =
      body.targetSaturday ??
      warsaw.date;

    if (
      !isIsoDate(
        targetSaturday,
      ) ||
      !isSaturday(
        targetSaturday,
      )
    ) {
      return jsonResponse(
        {
          error:
            "targetSaturday must be a valid Saturday in YYYY-MM-DD format.",
        },
        400,
      );
    }

    const targetFriday =
      addDays(
        targetSaturday,
        -1,
      );

    const triggerSource:
      "cron" | "manual" =
      body.trigger === "manual" ||
      force ||
      dryRun
        ? "manual"
        : "cron";

    const supabase =
      createClient(
        supabaseUrl,
        serviceRoleKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        },
      );

    const {
      data: allSources,
      error: sourceError,
    } = await supabase
      .from(
        "market_data_instrument_sources",
      )
      .select(
        "workspace_id, instrument_id, provider, provider_symbol, priority, is_enabled",
      )
      .eq(
        "is_enabled",
        true,
      )
      .order(
        "priority",
        { ascending: true },
      );

    if (sourceError) {
      console.error(
        "Market source query failed:",
        sourceError,
      );

      return jsonResponse(
        {
          error:
            "Could not load market source mappings.",
        },
        500,
      );
    }

    const sources =
      (allSources ??
        []) as SourceRow[];

    const workspaceIds =
      [
        ...new Set(
          sources.map(
            (source) =>
              source.workspace_id,
          ),
        ),
      ];

    const eodhdApiKey =
      Deno.env.get(
        "EODHD_API_KEY",
      ) ?? undefined;

    const alphaVantageApiKey =
      Deno.env.get(
        "ALPHA_VANTAGE_API_KEY",
      ) ?? undefined;

    const twelveDataApiKey =
      Deno.env.get(
        "TWELVE_DATA_API_KEY",
      ) ?? undefined;

    let fxQuotes:
      FxQuote[] = [];

    let fxFetchError:
      string | null = null;

    try {
      fxQuotes =
        await fetchNbpFx(
          targetFriday,
        );
    } catch (error) {
      fxFetchError =
        error instanceof Error
          ? error.message
          : String(error);

      console.error(
        "NBP FX fetch failed:",
        fxFetchError,
      );
    }

    const workspaceSummaries:
      Array<
        Record<
          string,
          unknown
        >
      > = [];

    for (
      const workspaceId of
      workspaceIds
    ) {
      const workspaceSources =
        sources.filter(
          (source) =>
            source.workspace_id ===
            workspaceId,
        );

      const {
        data:
          existingCompletedRun,
      } = await supabase
        .from(
          "market_data_sync_runs",
        )
        .select(
          "id, status",
        )
        .eq(
          "workspace_id",
          workspaceId,
        )
        .eq(
          "target_saturday",
          targetSaturday,
        )
        .eq(
          "status",
          "completed",
        )
        .maybeSingle();

      if (
        existingCompletedRun &&
        !force &&
        !dryRun
      ) {
        workspaceSummaries.push({
          workspaceId,
          status:
            "already_completed",
          runId:
            existingCompletedRun.id,
        });

        continue;
      }

      const {
        data: positions,
        error:
          positionsError,
      } = await supabase.rpc(
        "get_portfolio_unit_positions_as_of",
        {
          p_workspace_id:
            workspaceId,
          p_as_of_date:
            targetSaturday,
        },
      );

      if (positionsError) {
        console.error(
          "Unit positions query failed:",
          positionsError,
        );

        workspaceSummaries.push({
          workspaceId,
          status: "failed",
          error:
            "Could not load current unit positions.",
        });

        continue;
      }

      const heldInstrumentIds =
        new Set(
          (positions ?? [])
            .filter(
              (
                position: {
                  instrument_id:
                    string | null;
                  quantity:
                    number | string | null;
                },
              ) =>
                Boolean(
                  position.instrument_id,
                ) &&
                Number(
                  position.quantity ??
                    0,
                ) > 0,
            )
            .map(
              (
                position: {
                  instrument_id:
                    string;
                },
              ) =>
                position.instrument_id,
            ),
        );

      const mappedHeldIds =
        [
          ...new Set(
            workspaceSources
              .filter(
                (source) =>
                  heldInstrumentIds.has(
                    source.instrument_id,
                  ),
              )
              .map(
                (source) =>
                  source.instrument_id,
              ),
          ),
        ];

      let instruments:
        InstrumentRow[] = [];

      if (
        mappedHeldIds.length > 0
      ) {
        const {
          data,
          error,
        } = await supabase
          .from("instruments")
          .select(
            "id, workspace_id, name, ticker, exchange, default_currency, tracking_mode, is_active",
          )
          .eq(
            "workspace_id",
            workspaceId,
          )
          .in(
            "id",
            mappedHeldIds,
          );

        if (error) {
          console.error(
            "Instrument query failed:",
            error,
          );

          workspaceSummaries.push({
            workspaceId,
            status: "failed",
            error:
              "Could not load mapped instruments.",
          });

          continue;
        }

        instruments =
          (data ??
            []) as InstrumentRow[];
      }

      let runId:
        string | null = null;

      if (!dryRun) {
        const {
          data: run,
          error: runError,
        } = await supabase
          .from(
            "market_data_sync_runs",
          )
          .upsert(
            {
              workspace_id:
                workspaceId,
              target_saturday:
                targetSaturday,
              market_data_through_date:
                targetFriday,
              status: "running",
              trigger_source:
                triggerSource,
              instrument_success_count:
                0,
              instrument_failure_count:
                0,
              fx_success_count: 0,
              fx_failure_count: 0,
              started_at:
                new Date()
                  .toISOString(),
              completed_at: null,
              notes: null,
              updated_at:
                new Date()
                  .toISOString(),
            },
            {
              onConflict:
                "workspace_id,target_saturday",
            },
          )
          .select("id")
          .single();

        if (
          runError ||
          !run
        ) {
          console.error(
            "Sync run upsert failed:",
            runError,
          );

          workspaceSummaries.push({
            workspaceId,
            status: "failed",
            error:
              "Could not create market sync run.",
          });

          continue;
        }

        runId = run.id;
      }

      const existingSuccessfulInstrumentIds =
        new Set<string>();

      if (
        retryFailedOnly &&
        !dryRun &&
        runId
      ) {
        const {
          data:
            existingSuccessfulItems,
          error:
            existingSuccessfulItemsError,
        } = await supabase
          .from(
            "market_data_sync_items",
          )
          .select(
            "instrument_id",
          )
          .eq(
            "run_id",
            runId,
          )
          .eq(
            "item_type",
            "instrument",
          )
          .eq(
            "status",
            "success",
          );

        if (
          existingSuccessfulItemsError
        ) {
          console.error(
            "Existing successful sync item query failed:",
            existingSuccessfulItemsError,
          );

          workspaceSummaries.push({
            workspaceId,
            runId,
            status: "failed",
            error:
              "Could not load existing successful market sync items.",
          });

          continue;
        }

        for (
          const item of
          existingSuccessfulItems ??
          []
        ) {
          if (
            item.instrument_id
          ) {
            existingSuccessfulInstrumentIds.add(
              item.instrument_id,
            );
          }
        }
      } else if (
        !dryRun &&
        runId
      ) {
        await supabase
          .from(
            "market_data_sync_items",
          )
          .delete()
          .eq(
            "run_id",
            runId,
          );
      }

      const instrumentsToFetch =
        retryFailedOnly
          ? instruments.filter(
              (instrument) =>
                !existingSuccessfulInstrumentIds.has(
                  instrument.id,
                ),
            )
          : instruments;

      const instrumentResults =
        await mapWithConcurrency(
          instrumentsToFetch,
          6,
          async (
            instrument,
          ) => {
            const instrumentSources =
              workspaceSources.filter(
                (source) =>
                  source.instrument_id ===
                  instrument.id,
              );

            return await fetchInstrumentQuote(
              instrument,
              instrumentSources,
              targetFriday,
              eodhdApiKey,
              alphaVantageApiKey,
              twelveDataApiKey,
            );
          },
        );

      let instrumentSuccessCount =
        retryFailedOnly
          ? existingSuccessfulInstrumentIds.size
          : 0;

      let instrumentFailureCount =
        0;

      for (
        const result of
        instrumentResults
      ) {
        if (
          result.status ===
            "success" &&
          result.quote
        ) {
          instrumentSuccessCount +=
            1;

          if (!dryRun) {
            const quote =
              result.quote;

            const {
              error:
                priceError,
            } = await supabase
              .from(
                "instrument_prices",
              )
              .upsert(
                {
                  workspace_id:
                    workspaceId,
                  instrument_id:
                    result.instrumentId,
                  price_date:
                    quote.priceDate,
                  price:
                    quote.price,
                  currency:
                    quote.currency,
                  source:
                    "automatic",
                  notes:
                    `Weekly market sync for ${targetSaturday}; provider=${quote.provider}; symbol=${quote.symbol}; close_date=${quote.priceDate}.`,
                  updated_at:
                    new Date()
                      .toISOString(),
                },
                {
                  onConflict:
                    "workspace_id,instrument_id,price_date,currency",
                },
              );

            if (priceError) {
              console.error(
                "Instrument price upsert failed:",
                priceError,
              );

              instrumentSuccessCount -=
                1;

              instrumentFailureCount +=
                1;

              if (runId) {
                await supabase
                  .from(
                    "market_data_sync_items",
                  )
                  .upsert(
                    {
                      run_id:
                        runId,
                      workspace_id:
                        workspaceId,
                      item_key:
                        `instrument:${result.instrumentId}`,
                      item_type:
                        "instrument",
                      instrument_id:
                        result.instrumentId,
                      provider:
                        quote.provider,
                      provider_symbol:
                        quote.symbol,
                      status:
                        "failed",
                      error_message:
                        `Database price upsert failed: ${priceError.message}`,
                      raw_metadata:
                        quote.metadata,
                    },
                    {
                      onConflict:
                        "run_id,item_key",
                    },
                  );
              }

              continue;
            }

            if (runId) {
              await supabase
                .from(
                  "market_data_sync_items",
                )
                .upsert(
                  {
                    run_id:
                      runId,
                    workspace_id:
                      workspaceId,
                    item_key:
                      `instrument:${result.instrumentId}`,
                    item_type:
                      "instrument",
                    instrument_id:
                      result.instrumentId,
                    provider:
                      quote.provider,
                    provider_symbol:
                      quote.symbol,
                    source_date:
                      quote.priceDate,
                    value:
                      quote.price,
                    currency:
                      quote.currency,
                    status:
                      "success",
                    error_message:
                      result.errors.length >
                      0
                        ? result.errors.join(
                            " | ",
                          )
                        : null,
                    raw_metadata:
                      quote.metadata,
                  },
                  {
                    onConflict:
                      "run_id,item_key",
                  },
                );
            }
          }
        } else {
          instrumentFailureCount +=
            1;

          if (
            !dryRun &&
            runId
          ) {
            await supabase
              .from(
                "market_data_sync_items",
              )
              .upsert(
                {
                  run_id:
                    runId,
                  workspace_id:
                    workspaceId,
                  item_key:
                    `instrument:${result.instrumentId}`,
                  item_type:
                    "instrument",
                  instrument_id:
                    result.instrumentId,
                  provider:
                    "none",
                  provider_symbol:
                    null,
                  status:
                    "failed",
                  error_message:
                    result.errors.join(
                      " | ",
                    ),
                  raw_metadata: {
                    errors:
                      result.errors,
                  },
                },
                {
                  onConflict:
                    "run_id,item_key",
                },
              );
          }
        }
      }

      let fxSuccessCount = 0;
      let fxFailureCount =
        fxFetchError
          ? 2
          : 0;

      const fxErrors:
        string[] =
          fxFetchError
            ? [
                `NBP: ${fxFetchError}`,
              ]
            : [];

      if (
        fxFetchError &&
        !dryRun &&
        runId
      ) {
        for (
          const code of [
            "USD",
            "EUR",
          ] as const
        ) {
          await supabase
            .from(
              "market_data_sync_items",
            )
            .upsert(
              {
                run_id: runId,
                workspace_id:
                  workspaceId,
                item_key:
                  `fx:${code}/${BASE_CURRENCY}`,
                item_type: "fx",
                instrument_id:
                  null,
                provider: "nbp",
                provider_symbol:
                  `${code}/${BASE_CURRENCY}`,
                source_date:
                  null,
                value: null,
                currency:
                  null,
                status:
                  "failed",
                error_message:
                  fxFetchError,
                raw_metadata: {
                  fromCurrency:
                    code,
                  toCurrency:
                    BASE_CURRENCY,
                },
              },
              {
                onConflict:
                  "run_id,item_key",
              },
            );
        }
      }

      for (
        const fx of fxQuotes
      ) {
        if (dryRun) {
          fxSuccessCount += 1;
          continue;
        }

        const {
          error: fxError,
        } = await supabase
          .from(
            "exchange_rates",
          )
          .upsert(
            {
              workspace_id:
                workspaceId,
              rate_date:
                fx.rateDate,
              from_currency:
                fx.code,
              to_currency:
                BASE_CURRENCY,
              rate:
                fx.rate,
              source:
                "automatic",
              notes:
                `Weekly market sync for ${targetSaturday}; NBP table A ${fx.tableNo}; effective_date=${fx.rateDate}.`,
              updated_at:
                new Date()
                  .toISOString(),
            },
            {
              onConflict:
                "workspace_id,rate_date,from_currency,to_currency",
            },
          );

        if (fxError) {
          fxFailureCount += 1;
          fxErrors.push(
            `${fx.code}/PLN: ${fxError.message}`,
          );
        } else {
          fxSuccessCount += 1;
        }

        if (runId) {
          await supabase
            .from(
              "market_data_sync_items",
            )
            .upsert(
              {
                run_id: runId,
                workspace_id:
                  workspaceId,
                item_key:
                  `fx:${fx.code}/${BASE_CURRENCY}`,
                item_type: "fx",
                instrument_id:
                  null,
                provider: "nbp",
                provider_symbol:
                  `${fx.code}/${BASE_CURRENCY}`,
                source_date:
                  fx.rateDate,
                value:
                  fxError
                    ? null
                    : fx.rate,
                currency:
                  fxError
                    ? null
                    : BASE_CURRENCY,
                status:
                  fxError
                    ? "failed"
                    : "success",
                error_message:
                  fxError
                    ? fxError.message
                    : null,
                raw_metadata: {
                  tableNo:
                    fx.tableNo,
                  fromCurrency:
                    fx.code,
                  toCurrency:
                    BASE_CURRENCY,
                },
              },
              {
                onConflict:
                  "run_id,item_key",
              },
            );
        }
      }

      const finalStatus =
        instrumentFailureCount ===
          0 &&
        fxFailureCount === 0
          ? "completed"
          : instrumentSuccessCount >
                0 ||
              fxSuccessCount > 0
            ? "partial"
            : "failed";

      if (
        !dryRun &&
        runId
      ) {
        const {
          error: finalError,
        } = await supabase
          .from(
            "market_data_sync_runs",
          )
          .update({
            status: finalStatus,
            instrument_success_count:
              instrumentSuccessCount,
            instrument_failure_count:
              instrumentFailureCount,
            fx_success_count:
              fxSuccessCount,
            fx_failure_count:
              fxFailureCount,
            completed_at:
              new Date()
                .toISOString(),
            notes:
              fxErrors.length > 0
                ? fxErrors.join(
                    " | ",
                  )
                : null,
            updated_at:
              new Date()
                .toISOString(),
          })
          .eq(
            "id",
            runId,
          );

        if (finalError) {
          console.error(
            "Sync run final update failed:",
            finalError,
          );
        }
      }

      workspaceSummaries.push({
        workspaceId,
        runId,
        status:
          dryRun
            ? "dry_run"
            : finalStatus,
        targetSaturday,
        marketDataThrough:
          targetFriday,
        mappedHeldInstrumentCount:
          instruments.length,
        instrumentSuccessCount,
        instrumentFailureCount,
        fxSuccessCount,
        fxFailureCount,
        instrumentResults:
          instrumentResults.map(
            (result) => ({
              ticker:
                result.ticker,
              status:
                result.status,
              provider:
                result.quote
                  ?.provider ??
                null,
              symbol:
                result.quote
                  ?.symbol ??
                null,
              priceDate:
                result.quote
                  ?.priceDate ??
                null,
              price:
                result.quote
                  ?.price ??
                null,
              currency:
                result.quote
                  ?.currency ??
                null,
              errors:
                result.errors,
            }),
          ),
        fxQuotes,
      });
    }

    return jsonResponse({
      status: "ok",
      dryRun,
      force,
      retryFailedOnly,
      warsawNow: warsaw,
      targetSaturday,
      marketDataThrough:
        targetFriday,
      providers: {
        eodhd:
          eodhdApiKey
            ? "configured"
            : "not configured",
        alphaVantage:
          alphaVantageApiKey
            ? "configured"
            : "not configured",
        twelveData:
          twelveDataApiKey
            ? "configured"
            : "not configured",
        bitvavo:
          "public BTC-EUR candles",
        nbp:
          "public table A FX",
      },
      workspaces:
        workspaceSummaries,
    });
  },
);