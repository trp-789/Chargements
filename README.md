# Next.js — Page de chargements (README)

Résumé rapide
- Lancer le projet : installation, variables d'environnement, démarrage.
- Configurer Supabase : créer les tables depuis `sql/schema.sql`, ajouter les clés dans `.env.local`.  

---
I - Prérequis
- Node.js (v16+), npm
- Un projet Supabase (Création d'un projet sur https://app.supabase.com → "New project". Nom et un mot de passe pour la base requis pour la création)

---
II - Installation & démarrage  

1. Installation 
- Ouvrez un terminal dans le dossier du projet (même dossier que `package.json`).
- Installez les dépendances via la commande suivante :

```cmd
npm install
```

2. Fichier `.env.local` et récupération des clés
- Créez un fichier `.env.local` à la racine du projet et ajoutez les variables (remplacez par vos valeurs) :

```text
NEXT_PUBLIC_SUPABASE_URL=https://<votre-projet>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clé-anonyme>
```

- Pour obtenir `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` depuis Supabase :
  1. Connectez-vous sur https://app.supabase.com et ouvrez votre projet.
  2. Dans la barre latérale allez dans `Settings` → `API`.
  3. Copiez la valeur `Project URL` → utilisez-la pour `NEXT_PUBLIC_SUPABASE_URL`.
  4. Dans la section `API keys` copiez la clé `anon public` (ou `anon key`) → utilisez-la pour `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. Démarrage en mode développement :

```cmd
npm run dev
```

- Ouvrez http://localhost:3000

---
III - Création des tables (schéma)
- Ouvrez `sql/schema.sql` et copiez son contenu directement dans Supabase → SQL Editor → New Query → Run.

- Ou, si vous avez psql :

```cmd
psql "postgres://<user>:<password>@<host>:<port>/<dbname>" -f sql/schema.sql
```

---
IV - Seed (données de test)
- Exemple rapide à coller dans Supabase → SQL Editor :

```sql
BEGIN;

-- === Clients ===
INSERT INTO clients (id, nom, adresse)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Client Alpha', '1 Rue de la Paix, Paris'),
  ('22222222-2222-2222-2222-222222222222', 'Client Beta', '42 Avenue des Champs, Lyon'),
  ('33333333-3333-3333-3333-333333333333', 'Client Gamma', '10 Boulevard Central, Marseille')
ON CONFLICT (id) DO NOTHING;

-- === Transports  ===
INSERT INTO transports (id, nom, telephone)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Transports Rapides', '+33 1 23 45 67 89'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Camions & Co', '+33 4 98 76 54 32')
ON CONFLICT (id) DO NOTHING;

-- === Produits ===
INSERT INTO produits (id, nom, reference, stock)
VALUES
  ('00000001-0000-0000-0000-000000000001', 'Produit A', 'REF-A-001', 100),
  ('00000002-0000-0000-0000-000000000002', 'Produit B', 'REF-B-002', 50),
  ('00000003-0000-0000-0000-000000000003', 'Produit C', 'REF-C-003', 200),
  ('00000004-0000-0000-0000-000000000004', 'Produit D', 'REF-D-004', 0),
  ('00000005-0000-0000-0000-000000000005', 'Produit E', 'REF-E-005', 30)
ON CONFLICT (id) DO NOTHING;

COMMIT;
```

---
V - Vider la base (opération destructive) 
- Commande TRUNCATE :

```sql
TRUNCATE TABLE chargement_produits, chargements, produits, transports, clients RESTART IDENTITY CASCADE;
```
