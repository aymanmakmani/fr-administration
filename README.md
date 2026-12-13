# fr-administration

Backend NestJS de l'application de **gestion des associations** (ESIR/ISTIC).
Il expose une API REST/JSON pour gérer les utilisateurs, les associations, les rôles des membres
et les procès-verbaux d'assemblée générale. Les données sont stockées dans une base SQLite.

Le frontend Angular qui consomme cette API se trouve dans [`fr-administration-front/`](fr-administration-front/README.md).

## Technologies

| Bibliothèque | Rôle |
|---|---|
| NestJS 12 | framework (modules, contrôleurs, services, injection de dépendances) |
| TypeORM + better-sqlite3 | accès à la base SQLite `mydatabase.db` (`synchronize: true`) |
| Passport (`passport-local`, `passport-jwt`) + `@nestjs/jwt` | authentification par id/mot de passe puis JWT |
| bcrypt | hachage des mots de passe |
| `@nestjs/swagger` | documentation interactive de l'API |
| helmet | en-têtes HTTP de sécurité |
| Vitest | tests unitaires et e2e |

## Lancer le projet

Prérequis : Node.js 22 et npm.

```bash
npm install
npm run start:dev      # http://localhost:3000 (rechargement automatique)
```

- Documentation Swagger : **http://localhost:3000/api**
- CORS : seule l'origine `http://localhost:4200` (le frontend Angular) est autorisée (`src/main.ts`).
- Base de données : `mydatabase.db` par défaut, ou le chemin donné par la variable `DATABASE_PATH`.

### Premier utilisateur

Toutes les routes sauf `/auth/login` demandent un JWT : il faut donc un utilisateur existant pour se connecter.
Sur une base **vide**, le script suivant crée l'utilisateur **0** avec le mot de passe `dev_test_password` :

```bash
node scripts/dev_test_seed.mjs
```

Le script refuse de s'exécuter si la base contient déjà des données.

## Authentification

1. `POST /auth/login` avec `{ "username": "<id de l'utilisateur>", "password": "..." }`.
   Le champ `username` contient l'**id** de l'utilisateur (envoyé en chaîne de caractères).
2. La réponse contient `{ "access_token": "..." }`. Le token est valable **1 heure** (`src/auth/auth.module.ts`).
3. Les autres requêtes envoient l'en-tête `Authorization: Bearer <access_token>`. Sans token valide : **401**.

## Modèle de données

| Entité | Champs | Relations |
|---|---|---|
| `User` | `id`, `firstname`, `lastname`, `age`, `password` (haché, jamais renvoyé) | |
| `Association` | `id`, `name` | membres : plusieurs `User` |
| `Role` | clé `(idUser, idAssociation)`, `name` | un utilisateur dans une association ; supprimé avec eux |
| `Minute` | `id`, `date` (`JJ/MM/AAAA`), `content` | une `Association`, votants : plusieurs `User` |

## API

| Méthode | URL | Description |
|---|---|---|
| `POST` | `/auth/login` | connexion, renvoie le JWT |
| `GET` | `/users` | liste des utilisateurs |
| `GET` | `/users/:id` | un utilisateur |
| `GET` | `/users/:id/roles` | rôles de l'utilisateur dans ses associations |
| `POST` | `/users` | création (`firstname`, `lastname`, `age`, `password`) |
| `PUT` | `/users/:id` | modification (le `password` peut aussi être changé) |
| `DELETE` | `/users/:id` | suppression |
| `GET` | `/associations` | liste (`id`, `name`, `members` avec leur rôle) |
| `GET` | `/associations/:id` | une association |
| `GET` | `/associations/:id/members` | membres (utilisateurs avec leur id) |
| `GET` | `/associations/:id/minutes?sort=date&order=ASC\|DESC` | procès-verbaux de l'association |
| `POST` | `/associations` | création (`name`, `idUsers`) |
| `PUT` | `/associations/:id` | modification |
| `DELETE` | `/associations/:id` | suppression |
| `GET` | `/roles` | tous les rôles |
| `GET` | `/roles/:idUser/:idAssociation` | rôle d'un utilisateur dans une association |
| `GET` | `/roles/users/:name` | utilisateurs ayant ce rôle |
| `POST` | `/roles` | création (`idUser`, `idAssociation`, `name`) |
| `PUT` | `/roles/:idUser/:idAssociation` | changement du nom du rôle |
| `DELETE` | `/roles/:idUser/:idAssociation` | suppression |
| `GET` | `/minutes`, `/minutes/:id` | procès-verbaux |
| `POST` | `/minutes` | création (`date`, `content`, `idVoters`, `idAssociation`) |
| `PUT` | `/minutes/:id` | modification |
| `DELETE` | `/minutes/:id` | suppression |

Erreurs renvoyées : **404** si l'élément n'existe pas, **400** pour une requête invalide
(par exemple un votant qui n'est pas membre de l'association, ou un tri autre que `date`).

## Organisation du code

```
src/
  main.ts            démarrage : helmet, CORS, Swagger, port 3000
  app.module.ts      configuration TypeORM et import des modules
  auth/              login (stratégie locale), stratégie JWT, durée du token
  users/             entité, contrôleur, service (hachage bcrypt)
  associations/      entité, DTO, contrôleur, service (membres, procès-verbaux)
  roles/             entité à clé composée (idUser, idAssociation)
  minutes/           procès-verbaux et leurs votants
scripts/             seed du premier utilisateur et scripts curl de test de l'API
script/              scripts curl des premiers TP
postman/             environnement Postman
test/                tests e2e
fr-administration-front/   frontend Angular du projet
frontend/            exercices frontend des premiers TP
```

## Commandes

| Commande | Rôle |
|---|---|
| `npm run start:dev` | serveur de développement avec rechargement |
| `npm run build` | compilation dans `dist/` |
| `npm run start:prod` | lancement de la version compilée |
| `npm test` | tests unitaires (Vitest) |
| `npm run test:e2e` | tests e2e |
| `npm run test:cov` | couverture de tests |
| `npm run lint` | analyse statique (oxlint) |

## Modifications faites pour le frontend

- CORS activé pour `http://localhost:4200`.
- `id` ajouté dans `AssociationDTO`, pour pouvoir ouvrir la fiche d'une association depuis la liste.
- `PUT /users/:id` accepte `password` (haché avec bcrypt), pour la page « Mon profil ».
- Durée du JWT passée de 60 s à 1 h.
