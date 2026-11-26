-- Track last write so clients can merge local vs remote drafts.

alter table public.assessments
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.touch_assessment_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists assessments_touch_updated_at on public.assessments;
create trigger assessments_touch_updated_at
  before update on public.assessments
  for each row
  execute procedure public.touch_assessment_updated_at();
