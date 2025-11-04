create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  adresse text,
  created_at timestamptz default now()
);
create table if not exists transports (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  telephone text,
  created_at timestamptz default now()
);
create table if not exists produits (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  reference text,
  stock integer default 0,
  created_at timestamptz default now()
);
create table if not exists chargements (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete set null,
  transporteur_id uuid references transports(id) on delete set null,
  created_at timestamptz default now()
);
create table if not exists chargement_produits (
  id uuid primary key default gen_random_uuid(),
  chargement_id uuid references chargements(id) on delete cascade,
  produit_id uuid references produits(id) on delete set null,
  quantite integer not null default 1,
  created_at timestamptz default now()
);