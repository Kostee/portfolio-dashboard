alter table public.portfolio_report_runs
add column is_year_end_checkpoint boolean
generated always as (
    report_type = 'monthly'
    and extract(month from as_of_date) = 12
    and extract(day from as_of_date) = 29
) stored;

comment on column
    public.portfolio_report_runs.is_year_end_checkpoint
is 'Annual portfolio checkpoint dated December 29.';
