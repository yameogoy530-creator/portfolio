# Portfolio de Yannick

Portfolio personnel en français, construit avec Next.js App Router, React, TypeScript, Tailwind CSS, Prisma et PostgreSQL. Les projets, articles, compétences, parcours, profil et messages sont gérés depuis une interface d'administration protégée.

## Prérequis

- Node.js LTS et npm
- PostgreSQL accessible depuis la machine
- Un compte Vercel Blob pour les images envoyées depuis l'administration

## Installation locale

1. Créer le fichier local ignoré par Git depuis le modèle et compléter les valeurs dans `.env` :

   ```powershell
   Copy-Item .env.example .env
   ```
2. Installer les dépendances :

   ```powershell
   npm ci
   ```

   Le script `postinstall` génère le client Prisma. `DATABASE_URL` doit être configurée avant l'installation.
3. Créer ou appliquer les migrations locales :

   ```powershell
   npx prisma migrate dev
   ```
4. Démarrer le serveur de développement :

   ```powershell
   npm run dev
   ```

Le site est accessible sur [http://localhost:3000](http://localhost:3000).

## Variables d'environnement

Les valeurs sont à configurer localement dans `.env` et dans les paramètres de déploiement Vercel. Ne jamais les versionner.

| Variable | Utilité |
|---|---|
| `DATABASE_URL` | URL PostgreSQL utilisée par Prisma |
| `AUTH_SECRET` | Clé secrète des sessions Auth.js |
| `BLOB_READ_WRITE_TOKEN` | Autorise l'envoi et la suppression d'images dans Vercel Blob |
| `NEXT_PUBLIC_SITE_URL` | URL publique canonique du site, par exemple `https://votre-domaine` |

Générer le secret Auth.js avec `npx auth secret`, puis le conserver dans le gestionnaire de variables d'environnement approprié.

## Administration

Créer le premier compte administrateur depuis un terminal interactif :

```powershell
npx tsx scripts/creer-admin.ts
```

Le script demande l'adresse e-mail et le mot de passe sans afficher ce dernier.

Réinitialiser le mot de passe d'un compte existant :

```powershell
npm run admin:reset-password
```

Le script demande l'adresse e-mail et le nouveau mot de passe de façon interactive et masquée.

## Vérifications

```powershell
npm run lint
npm run build
npm test
```

`npm test` exécute les tests de validation et démarre temporairement le serveur de production sur un port local libre pour vérifier les redirections des pages d'administration sans session. Il faut donc lancer `npm run build` avant les tests. Les tests ne créent pas de données et ne se connectent pas à la base.

La limitation anti-spam qui enregistre les messages nécessite une base PostgreSQL de test isolée pour être vérifiée en intégration ; ne lancez pas de tests d'écriture sur la base de production.

## Déploiement sur Vercel

1. Importer le dépôt Git dans Vercel.
2. Définir les quatre variables d'environnement dans **Settings → Environment Variables** pour chaque environnement nécessaire. `NEXT_PUBLIC_SITE_URL` doit être l'URL publique de l'environnement.
3. Vérifier la connexion PostgreSQL depuis les fonctions Vercel. Le fichier `vercel.json` cible la région de Francfort (`fra1`), proche de la base Neon actuellement hébergée en Europe centrale.
4. Avant d'exposer une nouvelle version du schéma, appliquer les migrations avec `npx prisma migrate deploy` dans une étape de déploiement contrôlée, avec la `DATABASE_URL` de l'environnement cible. Ne pas lancer cette commande dans la commande de build Vercel.
5. Le déploiement Vercel exécute `npm ci` et `npm run build`. Le client Prisma est généré durant `postinstall`.
6. Après le premier déploiement, créer le compte administrateur depuis un terminal configuré de façon sécurisée pour utiliser la base de production.

Les aperçus Vercel doivent utiliser une base de données distincte de la production si des migrations ou des modifications de schéma y sont testées.
