begin;

-- Historial independiente para regalos con pedido y envíos directos del panel.
create table if not exists public.gift_deliveries (
    id uuid primary key default gen_random_uuid(),
    item_id uuid unique,
    pedido_id uuid,
    nombre_producto text not null,
    usuario_fortnite text not null,
    offer_id text,
    pavos integer check (pavos >= 0),
    delivered_at timestamptz,
    bot_account_id text,
    bot_display_name text,
    via text not null,
    created_at timestamptz not null default now()
);

create index if not exists gift_deliveries_delivered_at_idx
    on public.gift_deliveries (delivered_at desc nulls last);

alter table public.gift_deliveries enable row level security;
revoke all on public.gift_deliveries from anon, authenticated;
grant select, insert, update on public.gift_deliveries to service_role;

-- Conservar entregas ya registradas, incluida la ausencia de una fecha histórica.
-- Los envíos antiguos sin pedido necesitan una fuente que confirme sus datos.
insert into public.gift_deliveries (
    item_id, pedido_id, nombre_producto, usuario_fortnite,
    offer_id, pavos, delivered_at, via
)
select
    item.id,
    item.pedido_id,
    coalesce(item.nombre_producto, item.offer_id, 'Regalo Fortnite'),
    coalesce(pedido.username_fortnite, 'Sin usuario registrado'),
    item.offer_id,
    item.pavos,
    item.delivered_at,
    'Pedido (histórico)'
from public.pedido_items as item
join public.pedidos as pedido on pedido.id = item.pedido_id
where item.entregado is true and item.offer_id is not null
on conflict (item_id) do nothing;

commit;
