create function public.expected_year_end_prior_session(
    p_date date,
    p_exchange text
)
returns date
language plpgsql
immutable
strict
security invoker
set search_path = ''
as $$
declare
    d date := p_date - 1;
    christmas date := make_date(extract(year from p_date)::int, 12, 25);
    observed date;
    holidays date[];
    h date;
    candidate date;
begin
    if p_exchange in ('NYSE', 'NASDAQ') then
        observed := christmas;
        if extract(isodow from christmas) = 6 then
            observed := christmas - 1;
        elsif extract(isodow from christmas) = 7 then
            observed := christmas + 1;
        end if;
        holidays := array[observed];

    elsif p_exchange = 'LSE' then
        holidays := array[christmas, christmas + 1];

        foreach h in array array[christmas, christmas + 1] loop
            if extract(isodow from h) in (6, 7) then
                candidate := h + 1;

                while extract(isodow from candidate) in (6, 7)
                   or candidate = any(holidays) loop
                    candidate := candidate + 1;
                end loop;

                holidays := array_append(holidays, candidate);
            end if;
        end loop;

    elsif p_exchange in ('GPW', 'XETRA') then
        holidays := array[
            christmas - 1,
            christmas,
            christmas + 1,
            christmas + 6
        ];
    else
        raise exception 'Unsupported exchange';
    end if;

    while extract(isodow from d) in (6, 7)
       or d = any(holidays) loop
        d := d - 1;
    end loop;

    return d;
end;
$$;

revoke all on function
    public.expected_year_end_prior_session(date, text)
    from public, anon;

grant execute on function
    public.expected_year_end_prior_session(date, text)
    to authenticated, service_role;

create table public.year_end_market_previews (
    id uuid primary key default gen_random_uuid(),
    workspace_id uuid not null references public.workspaces(id),
    target_date date not null,
    positions jsonb not null,
    proposals jsonb not null,
    fx_quotes jsonb not null,
    created_at timestamptz not null default now(),

    check (
        extract(month from target_date) = 12
        and extract(day from target_date) = 29
    ),
    check (jsonb_typeof(positions) = 'array'),
    check (jsonb_typeof(proposals) = 'array'),
    check (jsonb_typeof(fx_quotes) = 'array')
);

alter table public.year_end_market_previews
    enable row level security;

revoke all on public.year_end_market_previews
    from public, anon, authenticated, service_role;

grant select on public.year_end_market_previews
    to authenticated;

grant select, insert on public.year_end_market_previews
    to service_role;

create policy "Members can read year-end previews"
on public.year_end_market_previews
for select to authenticated
using (private.is_workspace_member(workspace_id));

create function public.stage_year_end_market_preview(
    p_workspace_id uuid,
    p_target_date date,
    p_proposals jsonb,
    p_fx_quotes jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_id uuid;
    v_positions jsonb;
begin
    if p_target_date is distinct from
        (now() at time zone 'Europe/Warsaw')::date
    or extract(month from p_target_date) <> 12
    or extract(day from p_target_date) <> 29 then
        raise exception 'Invalid annual checkpoint date';
    end if;

    if not exists (
        select 1
        from public.workspaces
        where id = p_workspace_id
          and base_currency = 'PLN'
    ) then
        raise exception 'Invalid workspace or base currency';
    end if;

    if exists (
        select 1
        from public.portfolio_report_runs
        where workspace_id = p_workspace_id
          and as_of_date = p_target_date
          and report_type = 'monthly'
    ) then
        raise exception 'Monthly report already exists';
    end if;

    select jsonb_agg(
        jsonb_build_object(
            'account_id', p.account_id,
            'instrument_id', p.instrument_id,
            'quantity', p.quantity
        ) order by p.account_id, p.instrument_id
    )
    into v_positions
    from public.get_portfolio_unit_positions_as_of(
        p_workspace_id, p_target_date
    ) p
    join public.instruments i
      on i.id = p.instrument_id
     and i.workspace_id = p_workspace_id
    where i.instrument_kind <> 'government_bond';

    if v_positions is null then
        raise exception 'No market positions found';
    end if;

    if jsonb_typeof(p_proposals) is distinct from 'array'
       or jsonb_typeof(p_fx_quotes) is distinct from 'array'
    then
        raise exception 'Invalid preview payload';
    end if;

    if exists (
        select 1
        from (
            select distinct x.instrument_id
            from jsonb_to_recordset(v_positions)
                as x(instrument_id uuid)
        ) expected
        full join (
            select x."instrumentId" as instrument_id,
                   count(*) as quote_count
            from jsonb_to_recordset(p_proposals)
                as x("instrumentId" uuid)
            group by x."instrumentId"
        ) supplied using (instrument_id)
        where expected.instrument_id is null
           or supplied.instrument_id is null
           or supplied.quote_count <> 1
    ) then
        raise exception 'Incomplete or duplicate market proposals';
    end if;

    insert into public.year_end_market_previews (
        workspace_id, target_date,
        positions, proposals, fx_quotes
    )
    values (
        p_workspace_id, p_target_date,
        v_positions, p_proposals, p_fx_quotes
    )
    returning id into v_id;

    return v_id;
end;
$$;

revoke all on function public.stage_year_end_market_preview(
    uuid, date, jsonb, jsonb
) from public, anon, authenticated;

grant execute on function public.stage_year_end_market_preview(
    uuid, date, jsonb, jsonb
) to service_role;

create function public.apply_year_end_market_preview(
    p_preview_id uuid
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
    b public.year_end_market_previews%rowtype;
    p record;
    q record;
    f record;
    v_positions jsonb;
    v_currency text;
    v_rate numeric;
    v_price numeric;
    v_fx_date date;
    v_market_value numeric;
    v_base_value numeric;
    v_notes text;
    v_weekend boolean;
    v_count integer := 0;
begin
    select * into b
    from public.year_end_market_previews
    where id = p_preview_id;

    if not found or auth.uid() is null then
        raise exception 'Preview unavailable';
    end if;

    if not private.can_edit_workspace(b.workspace_id) then
        raise exception 'Permission denied';
    end if;

    perform pg_advisory_xact_lock(
        hashtextextended(
            b.workspace_id::text || ':monthly:' ||
            b.target_date::text, 0
        )
    );

    if public.get_year_end_market_request_status(
        b.workspace_id, b.target_date
    ) is distinct from 'ready' then
        raise exception 'Latest market request is not ready';
    end if;

    if exists (
        select 1
        from public.year_end_market_previews newer
        where newer.workspace_id = b.workspace_id
          and newer.target_date = b.target_date
          and newer.created_at > b.created_at
    ) then
        raise exception 'A newer market preview exists';
    end if;

    if exists (
        select 1
        from public.portfolio_report_runs
        where workspace_id = b.workspace_id
          and as_of_date = b.target_date
          and report_type = 'monthly'
    ) then
        raise exception 'Monthly report already exists';
    end if;

    select jsonb_agg(
        jsonb_build_object(
            'account_id', pos.account_id,
            'instrument_id', pos.instrument_id,
            'quantity', pos.quantity
        ) order by pos.account_id, pos.instrument_id
    )
    into v_positions
    from public.get_portfolio_unit_positions_as_of(
        b.workspace_id, b.target_date
    ) pos
    join public.instruments i
      on i.id = pos.instrument_id
     and i.workspace_id = b.workspace_id
    where i.instrument_kind <> 'government_bond';

    if v_positions is distinct from b.positions then
        raise exception 'Portfolio quantities changed';
    end if;

    v_weekend :=
        extract(isodow from b.target_date) in (6, 7);

    for p in
        select x.*, i.default_currency, i.exchange,
               i.instrument_kind
        from jsonb_to_recordset(b.positions) as x(
            account_id uuid,
            instrument_id uuid,
            quantity numeric
        )
        join public.instruments i
          on i.id = x.instrument_id
         and i.workspace_id = b.workspace_id
    loop
        select * into strict q
        from jsonb_to_recordset(b.proposals) as x(
            "instrumentId" uuid,
            "priceDate" date,
            price numeric,
            currency text,
            provider text,
            "priceType" text
        )
        where x."instrumentId" = p.instrument_id;

        if p.quantity <= 0
        or q.price is null
        or not (q.price > 0 and q.price < 1e15)
        or q.currency is distinct from
            p.default_currency::text
        or q."priceDate" is null
        or q.provider is null then
            raise exception 'Invalid market quote';
        end if;

        if p.instrument_kind = 'crypto' then
            if q.provider is distinct from 'bitvavo'
            or q."priceType" is distinct from 'open'
            or q."priceDate" <> b.target_date then
                raise exception 'Invalid BTC open';
            end if;

        elsif p.exchange in ('NASDAQ', 'NYSE')
           or (
               p.exchange in ('GPW', 'XETRA', 'LSE')
               and v_weekend
           ) then
            if q."priceType" is distinct from 'close'
            or q."priceDate" is distinct from
                public.expected_year_end_prior_session(
                    b.target_date, p.exchange
                )
            then
                raise exception 'Invalid preceding close';
            end if;

        elsif p.exchange in ('GPW', 'XETRA', 'LSE') then
            if q."priceType" is distinct from 'open'
            or q."priceDate" <> b.target_date then
                raise exception 'Invalid European open';
            end if;

        else
            raise exception 'Unsupported market instrument';
        end if;

        v_currency := q.currency;
        v_price := round(q.price, 10);
        v_rate := 1;
        v_fx_date := b.target_date;

        if v_currency <> 'PLN' then
            select * into strict f
            from jsonb_to_recordset(b.fx_quotes) as x(
                code text,
                rate numeric,
                "rateDate" date
            )
            where x.code = v_currency;

            if f.rate is null
            or not (f.rate > 0 and f.rate < 1000)
            or f."rateDate" is null
            or f."rateDate" > b.target_date
            or f."rateDate" < b.target_date - 7
            or (
                not v_weekend
                and f."rateDate" <> b.target_date
            ) then
                raise exception 'Missing or stale FX rate';
            end if;

            v_rate := round(f.rate, 10);
            v_fx_date := f."rateDate";
        end if;

        v_market_value := round(p.quantity * v_price, 2);
        v_base_value := round(
            p.quantity * v_price * v_rate, 2
        );

        v_notes := format(
            'Year-end preview %s; %s %s %s; FX date %s',
            b.id, q.provider, q."priceType",
            q."priceDate", v_fx_date
        );

        insert into public.position_snapshots (
            workspace_id, account_id, instrument_id,
            snapshot_date, quantity, unit_price,
            market_value, currency, fx_rate_to_base,
            market_value_base, source, notes, created_by
        )
        values (
            b.workspace_id, p.account_id, p.instrument_id,
            b.target_date, p.quantity, v_price,
            v_market_value, v_currency, v_rate,
            v_base_value, 'automatic', v_notes, auth.uid()
        )
        on conflict on constraint
            position_snapshots_workspace_position_date_key
        do nothing;

        if not exists (
            select 1
            from public.position_snapshots s
            where s.workspace_id = b.workspace_id
              and s.account_id = p.account_id
              and s.instrument_id = p.instrument_id
              and s.snapshot_date = b.target_date
              and s.quantity = p.quantity
              and s.unit_price = v_price
              and s.market_value = v_market_value
              and s.currency = v_currency
              and s.fx_rate_to_base = v_rate
              and s.market_value_base = v_base_value
              and s.source = 'automatic'
              and s.notes = v_notes
        ) then
            raise exception 'Conflicting snapshot exists';
        end if;

        v_count := v_count + 1;
    end loop;

    return v_count;
end;
$$;

revoke all on function public.apply_year_end_market_preview(uuid)
    from public, anon, service_role;

grant execute on function public.apply_year_end_market_preview(uuid)
    to authenticated;

create table public.year_end_market_request_limits (
    workspace_id uuid not null references public.workspaces(id),
    target_date date not null,
    requested_at timestamptz not null default now(),
    primary key (workspace_id, target_date)
);

alter table public.year_end_market_request_limits
    enable row level security;

revoke all on public.year_end_market_request_limits
    from public, anon, authenticated;

create function public.request_year_end_market_preview(
    p_workspace_id uuid,
    p_target_date date
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_request_id bigint;
    v_url text;
    v_key text;
    v_secret text;
begin
    if auth.uid() is null
       or not exists (
           select 1
           from public.workspace_members m
           where m.workspace_id = p_workspace_id
             and m.user_id = auth.uid()
             and m.role in ('admin', 'editor')
       ) then
        raise exception 'Forbidden';
    end if;

    if p_target_date is distinct from
        (now() at time zone 'Europe/Warsaw')::date
       or extract(month from p_target_date) <> 12
       or extract(day from p_target_date) <> 29 then
        raise exception 'Invalid annual checkpoint date';
    end if;

    if exists (
        select 1
        from public.portfolio_report_runs
        where workspace_id = p_workspace_id
          and report_type = 'monthly'
          and as_of_date = p_target_date
    ) then
        raise exception 'Annual report already exists';
    end if;

    perform pg_advisory_xact_lock(
        hashtextextended(
            p_workspace_id::text || ':monthly:' ||
            p_target_date::text, 0
        )
    );

    if exists (
        select 1
        from public.portfolio_report_runs
        where workspace_id = p_workspace_id
          and as_of_date = p_target_date
          and report_type = 'monthly'
    ) then
        raise exception 'Annual report already exists';
    end if;

    insert into public.year_end_market_request_limits (
        workspace_id, target_date, requested_at
    )
    values (p_workspace_id, p_target_date, now())
    on conflict (workspace_id, target_date)
    do update set requested_at = excluded.requested_at
    where public.year_end_market_request_limits.requested_at
        <= now() - interval '2 minutes';

    if not found then
        raise exception 'Please wait before requesting another preview';
    end if;

    select decrypted_secret into strict v_url
    from vault.decrypted_secrets
    where name = 'market_sync_project_url';

    select decrypted_secret into strict v_key
    from vault.decrypted_secrets
    where name = 'market_sync_publishable_key';

    select decrypted_secret into strict v_secret
    from vault.decrypted_secrets
    where name = 'market_sync_cron_secret';

    v_request_id := net.http_post(
        url := rtrim(v_url, '/') ||
            '/functions/v1/sync-year-end-market-data',
        headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'apikey', v_key,
            'x-market-sync-secret', v_secret
        ),
        body := jsonb_build_object(
            'workspaceId', p_workspace_id,
            'dryRun', false
        ),
        timeout_milliseconds := 120000
    );

    update public.year_end_market_request_limits
    set request_id = v_request_id
    where workspace_id = p_workspace_id
      and target_date = p_target_date;

    return v_request_id;
end;
$$;

revoke all on function
    public.request_year_end_market_preview(uuid, date)
    from public, anon;

grant execute on function
    public.request_year_end_market_preview(uuid, date)
    to authenticated;

-- Prevent ordinary monthly close proposals on annual checkpoints.
do $migration$
declare
    v_definition text;
    v_modified text;
begin
    v_definition := pg_get_functiondef(
        'public.apply_monthly_market_proposals(uuid,date)'::regprocedure
    );

    v_modified := regexp_replace(
        v_definition,
        '\mbegin\M',
        E'begin\n    if extract(month from p_as_of_date) = 12 and extract(day from p_as_of_date) = 29 then\n        raise exception ''Use the annual market preview workflow'';\n    end if;',
        'i'
    );

    if v_modified = v_definition then
        raise exception 'Monthly proposal function guard could not be inserted';
    end if;

    execute v_modified;
end;
$migration$;

alter table public.year_end_market_request_limits
    add column request_id bigint;

create function public.get_year_end_market_request_status(
    p_workspace_id uuid,
    p_target_date date
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
    v_requested_at timestamptz;
    v_request_id bigint;
    v_status_code integer;
    v_timed_out boolean;
    v_error text;
begin
    if auth.uid() is null or not exists (
        select 1
        from public.workspace_members
        where workspace_id = p_workspace_id
          and user_id = auth.uid()
    ) then
        raise exception 'Access denied';
    end if;

    select requested_at, request_id
    into v_requested_at, v_request_id
    from public.year_end_market_request_limits
    where workspace_id = p_workspace_id
      and target_date = p_target_date;

    if not found then
        return 'not_requested';
    end if;

    if exists (
        select 1
        from public.year_end_market_previews
        where workspace_id = p_workspace_id
          and target_date = p_target_date
          and created_at >= v_requested_at
    ) then
        return 'ready';
    end if;

    select status_code, timed_out, error_msg
    into v_status_code, v_timed_out, v_error
    from net._http_response
    where id = v_request_id;

    if found then
        if coalesce(v_timed_out, false)
            or v_error is not null
            or v_status_code is distinct from 200
        then
            return 'failed';
        end if;

        return 'failed';
    end if;

    if now() - v_requested_at > interval '3 minutes' then
        return 'expired';
    end if;

    return 'pending';
end;
$function$;

revoke all on function
    public.get_year_end_market_request_status(uuid,date)
    from public, anon;

grant execute on function
    public.get_year_end_market_request_status(uuid,date)
    to authenticated;
