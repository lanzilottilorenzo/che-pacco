-- Che Pacco? Classifica mondiale.
-- Da incollare una volta sola nell'editor SQL del progetto Supabase ("SQL Editor", poi "Run").
-- Salva solo: una chiave casuale creata dal gioco, il soprannome e i punti della settimana.

create table if not exists public.punteggi (
  chiave    text not null,
  settimana date not null,
  nick      text not null,
  punti     integer not null,
  quando    timestamptz not null default now(),
  primary key (chiave, settimana)
);
create index if not exists punteggi_top on public.punteggi (settimana, punti desc, quando);

-- Nessuno legge o scrive la tabella direttamente: si passa solo dalle funzioni qui sotto.
alter table public.punteggi enable row level security;
revoke all on public.punteggi from public, anon, authenticated;

create or replace function public.segna_punti(p_chiave text, p_nick text, p_punti integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  s date := date_trunc('week', now() at time zone 'utc')::date;
  n text := left(btrim(regexp_replace(coalesce(p_nick, ''), '[[:cntrl:]<>&"]', '', 'g')), 14);
begin
  if p_chiave is null or p_chiave !~ '^[0-9a-f]{32}$' then raise exception 'chiave non valida'; end if;
  if length(n) < 2 then raise exception 'soprannome non valido'; end if;
  if p_punti is null or p_punti < 0 or p_punti > 15000 then raise exception 'punti non validi'; end if;
  insert into public.punteggi as p (chiave, settimana, nick, punti) values (p_chiave, s, n, p_punti)
  on conflict (chiave, settimana) do update
    set nick = excluded.nick,
        quando = case when excluded.punti > p.punti then now() else p.quando end,
        punti = greatest(p.punti, excluded.punti);
  delete from public.punteggi where settimana < s - 60;
end $$;

-- I primi 50 della settimana, più la riga di chi chiede. Le chiavi non escono mai.
create or replace function public.classifica(p_chiave text)
returns table (posto bigint, nick text, punti integer, tu boolean)
language sql stable security definer set search_path = '' as $$
  select t.posto, t.nick, t.punti, t.tu from (
    select row_number() over (order by p.punti desc, p.quando, p.chiave) as posto,
           p.nick, p.punti, (p.chiave = coalesce(p_chiave, '')) as tu
    from public.punteggi p
    where p.settimana = date_trunc('week', now() at time zone 'utc')::date
  ) t where t.posto <= 50 or t.tu order by t.posto;
$$;

create or replace function public.esci(p_chiave text)
returns void language sql security definer set search_path = '' as $$
  delete from public.punteggi where chiave = p_chiave;
$$;

revoke all on function public.segna_punti(text, text, integer), public.classifica(text), public.esci(text) from public;
grant execute on function public.segna_punti(text, text, integer), public.classifica(text), public.esci(text) to anon, authenticated;
