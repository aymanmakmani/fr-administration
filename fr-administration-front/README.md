# fr-administration-front

Frontend Angular de l'application de **gestion des associations** (module Programmation Frontend Web, ESIR/ISTIC).
Il consomme l'API du backend NestJS `fr-administration` (dossier parent de ce projet).

## Fonctionnalités

- Authentification (JWT) et déconnexion ; routes protégées
- Utilisateurs : liste avec filtre, fiche (avec ses associations et rôles), création, modification, suppression
- Mon profil : modification de son nom, de son âge et de son mot de passe
- Associations : liste avec filtre, fiche (membres + rôles + procès-verbaux), création, modification (membres, rôles), suppression
- Procès-verbaux : ajout et suppression depuis la fiche d'une association
- Recherche d'un utilisateur ou d'une association par id
- Accueil avec raccourcis vers chaque fonctionnalité

## Prérequis

- Node.js 22 (LTS) et npm
- Le backend `fr-administration` lancé sur `http://localhost:3000` (voir ci-dessous)

## Lancer le projet

1. **Backend** (dossier `fr-administration`) :
   ```bash
   npm install
   npm run start:dev
   ```
   Le backend autorise l'origine du frontend (CORS, configuré dans `src/main.ts`).
   Il faut au moins un utilisateur pour se connecter. Sur une base vide : `node scripts/dev_test_seed.mjs`
   crée l'utilisateur **0** avec le mot de passe `dev_test_password`.
2. **Frontend** (ce dossier) :
   ```bash
   npm install
   npm start        # http://localhost:4200
   ```
3. Se connecter avec l'**id** de l'utilisateur comme identifiant (le backend n'a pas de champ « username ») et son mot de passe.

## Commandes

| Commande | Rôle |
|---|---|
| `npm start` | serveur de développement (`ng serve`) |
| `npm test` | tests unitaires (Vitest, via `ng test`) |
| `npm run build` | build de production dans `dist/` |

## Bibliothèques utilisées

| Bibliothèque | Pourquoi |
|---|---|
| `@angular/*` 21 | framework (composants standalone, signals, router, forms, HttpClient) |
| `@angular/material` et `@angular/cdk` 21 | composants d'interface (tableaux, formulaires, dialogues, barre de navigation) |
| `rxjs` | observables des appels HTTP |
| `vitest` + `jsdom` | tests unitaires |

## Organisation du code

```
src/app/
  core/                 modèles, JWT, AuthService, intercepteur HTTP, guards
  data/                 services HTTP : users, associations, roles, minutes
  shared/               boîte de confirmation réutilisable
  login/ home/ nav/     connexion, accueil, barre de navigation
  users-list/ user-form/ user-detail/             pages « utilisateurs » (user-form sert aussi à /profile)
  associations-list/ association-form/ association-detail/ minute-form/   pages « associations »
  search/               recherche par id
  app.routes.ts         table des routes (avec guards)
src/testing/            utilitaires de test (faux JWT)
```

**Règle de découpage** : un composant ne parle jamais directement à `HttpClient`. Il appelle un **service `data/*`**
(un par ressource du backend), qui ne contient aucune logique d'affichage. L'authentification est isolée dans `core/`.

## Routes

| URL | Page |
|---|---|
| `/login` | connexion (redirige vers `/` si déjà connecté : `guestGuard`) |
| `/` | accueil (raccourcis) |
| `/users`, `/users/new`, `/users/:id`, `/users/:id/edit` | liste, création, fiche, modification |
| `/profile` | mon profil (même composant que la modification, `data: { profile: true }`) |
| `/associations`, `/associations/new`, `/associations/:id`, `/associations/:id/edit` | liste, création, fiche, modification |
| `/associations/:id/minutes/new` | ajout d'un procès-verbal |
| `/search` | recherche par id |
| `**` | redirige vers `/` |

Toutes les pages sauf `/login` sont protégées par `authGuard`. Les routes fixes (`new`) sont déclarées **avant**
les routes à paramètre (`:id`), sinon « new » serait lu comme un id.

## Authentification

- `POST /auth/login` avec `{ username: "<id>", password }` renvoie un `access_token`, gardé dans le `localStorage`.
  Le `username` est envoyé **en chaîne** : `passport-local` rejette la valeur numérique `0` (considérée comme vide).
- **`AuthService`** garde le token dans un *signal* ; `currentUserId` est lu dans le payload du JWT
  (le backend y met l'id dans le champ `username`).
- **`authInterceptor`** ajoute `Authorization: Bearer <token>` aux requêtes vers l'API et déconnecte l'utilisateur
  sur une réponse **401** (sauf pour `/auth/login`, où 401 signifie « mauvais mot de passe »).
- **`authGuard`** améliore l'ergonomie mais **n'est pas une protection** : la sécurité est assurée par le backend,
  qui refuse toute requête sans JWT valide.
- Le token expire au bout d'**une heure** : l'utilisateur est alors renvoyé sur la page de login.

## Choix liés à l'API du backend

- La fiche d'une association combine **4 requêtes en parallèle** (`forkJoin`) : l'association, `/members`
  (utilisateurs avec id, absents de `AssociationDTO.members`), `/roles` et `/minutes` (triées par date décroissante).
- La fiche d'un utilisateur utilise `GET /users/:id/roles`, puis retrouve le nom des associations dans `GET /associations`.
- **Création d'une association** en deux étapes : `POST /associations` (nom + `idUsers`) renvoie l'id, puis un
  `POST /roles` par membre.
- **Modification** : `PUT /associations/:id`, puis `diffRoles()` (fonction pure, testée) compare les rôles d'avant
  et d'après pour n'envoyer que les `POST` / `PUT` / `DELETE /roles` nécessaires.
- Un procès-verbal n'accepte comme votants que des membres de l'association : le formulaire ne propose donc que
  les membres. La date saisie (`<input type="date">`) est convertie en `JJ/MM/AAAA`.

Modifications faites dans le backend pour le frontend : CORS pour `http://localhost:4200`, `id` dans
`AssociationDTO`, `password` modifiable par `PUT /users/:id`, et durée du JWT passée de 60 s à 1 h.

## Formulaires, état et erreurs

- **Formulaires réactifs** (`FormGroup`, `FormArray` pour les membres) avec validations : champs obligatoires,
  âge ≥ 18, pas deux fois le même membre dans une association.
- **État local avec des signals** (`loading`, `error`, listes) ; les listes filtrées sont des `computed`.
- Chaque page gère le chargement (barre de progression), les erreurs (404 « introuvable » distinct) et la liste vide.
- Les suppressions passent par une boîte de confirmation (`ConfirmService` + `MatDialog`) ; les succès sont
  signalés par des *snackbars*. Supprimer son propre compte déconnecte l'utilisateur.

## Tests

`npm test` lance 97 tests unitaires (Vitest + jsdom) :

| Domaine | Ce qui est vérifié |
|---|---|
| `core/` | décodage JWT, expiration, login/logout, intercepteur (Bearer, 401), guards |
| `data/` | méthode HTTP, URL et corps de chaque appel (`HttpTestingController`) |
| Pages | validations, appels aux services, navigation, messages d'erreur, filtres, suppressions |
| `role-sync` | tous les cas de `diffRoles` |

Les services sont remplacés par des doubles (`vi.fn()`) : les tests ne dépendent pas du backend.

## Limites connues

- Pas de pagination ni de tri des tableaux (le filtre texte suffit pour les volumes visés).
- Pas de modification d'un procès-verbal existant (ajout et suppression seulement).
- `ng build` affiche un avertissement : le bundle initial dépasse le budget par défaut de 500 kB.
  Piste d'amélioration : charger les pages à la demande (lazy loading avec `loadComponent`).
