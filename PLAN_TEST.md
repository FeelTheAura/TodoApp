# Stratégie de test – TodoApp

## 1. Objectifs

- Vérifier que les 12 bugs relevés sont corrigés, en commençant par les P0 et P1.
- Éviter qu'ils reviennent : chaque bug corrigé garde au moins un test automatisé dans la suite.
- Couvrir les cinq fonctionnalités principales avec des tests unitaires et E2E.
- Pouvoir lancer toute la suite en local et en CI.

Pour chaque bug, on écrit d'abord un test qui échoue sur le code actuel. Une fois le correctif appliqué, le test doit passer, et on le garde.

## 2. Périmètre

**Dans le périmètre**
- API Express : `/api/user`, `/api/auth`, `/api/todo`.
- Frontend Vue : pages `/register`, `/login`, `/`, `/profile`, menu, gardes de navigation, stores Pinia.
- Les 12 bugs du rapport.
- Affichage sur Chrome et Firefox, sur ordinateur et sur mobile.

**Hors périmètre**
- Tests de charge et de performance.
- Page `/about` et page 404.
- Compatibilité avec les anciens navigateurs.
- Infrastructure de production (MongoDB Atlas, pm2).
- Audit d'accessibilité.

## 3. Types de tests et outils

| Type | Outil | Ce qu'on teste | Où |
|---|---|---|---|
| Unitaire / API (backend) | Jest 29 + Supertest 7 + mongodb-memory-server | Routes, codes HTTP, contrôle du jeton, droits sur les données, validations côté serveur | `backend/**/*.test.js` |
| Unitaire (frontend) | Vitest 2 + @vue/test-utils + jsdom | Composants, stores Pinia, gardes de navigation | `frontend/src/**/__tests__/*.spec.ts` |
| E2E | Cypress 13 | Parcours complets dans le navigateur, avec le vrai backend | `frontend/cypress/e2e/*.cy.ts` |
| Manuel | Chrome, Firefox | Rendu visuel : thème, débordement, bordures | Fiche de recette |

Avant d'écrire les tests, il faut :
- séparer la création de l'application Express (`app`) du `app.listen()` dans `backend/index.js` ;
- ne plus charger `./database` depuis `index.js` dans les tests ;
- remplacer le test Cypress d'exemple par les vrais scénarios.

## 4. Environnements de test

| Environnement | Objectif | Contenu | Accès |
|---|---|---|---|
| Local (dev) | Développer et lancer les tests | Backend en mode `development`, base MongoDB en mémoire, frontend avec `vite dev` | Chaque développeur, sur son poste |
| CI | Lancer toute la suite à chaque push et pull request | Jest, Vitest, puis Cypress contre le build et le backend | Toute l'équipe, sur GitHub |
| Recette | Tests manuels et validation avant livraison | Build de production servi par Express, base MongoDB de test | Équipe projet |

## 5. Configuration des environnements

**Serveur**
- Node.js 20 ou plus.
- Backend sur le port `3000`. En recette, lancé avec `NODE_ENV=production` via pm2.
- Les clés JWT sont lues dans `backend/env/keys/`.

**Base de données**
- Local et CI : `mongodb-memory-server` 10.1.2.
- Tests Jest : toutes les collections sont vidées avant chaque test.
- Recette : MongoDB dédiée, URL dans la variable `DB_URL` du fichier `.env`.

**Navigateur**
- Cypress : Electron en CI, Chrome et Firefox en local.
- Tests manuels : Chrome et Firefox, en 1440 px et en 375 px.

**Déploiement**
- Frontend : `npm run build` génère `dist/`, servi en statique par Express.
- E2E : `npm run test:e2e` lance `vite preview` sur le port `4173`, avec le backend sur le port `3000`.
- CI : à chaque push et à chaque pull request vers `main`. Une PR ne peut être fusionnée que si la CI est verte.

## 6. Risques identifiés

| Risque | Impact | Ce qu'on fait |
|---|---|---|
| Le jeton reste valable 6 mois après la déconnexion | Élevé | Tests AUTH-U03 et AUTH-E02 |
| Les routes `PATCH /api/todo/:id` et `POST /api/todo/:id` ne vérifient ni le jeton ni le propriétaire | Élevé | Tests GT-U01 à GT-U04 |
| `$set: req.body` sans filtrage : on peut modifier n'importe quel champ | Élevé | Tests PR-U04 et GT-U05 |
| La clé privée JWT est commitée dans le dépôt | Élevé | La sortir du dépôt et la régénérer |
| La suppression du compte cherche les tâches avec `_id` au lieu de `user_id`, les tâches restent en base | Moyen | Test PR-U06 |
| Sans jeton, certaines routes ne répondent jamais | Moyen | Les tests vérifient un `401` |
| Tests E2E instables | Moyen | `cy.intercept` sur les appels API, pas de `cy.wait(ms)` fixe |
| Base en mémoire : les données disparaissent au redémarrage | Faible | Les tests créent leurs propres données |
| Peu de tests existants au départ | Moyen | On commence par les P0/P1, puis on complète fonctionnalité par fonctionnalité |

## 7. Critères de sortie

- Tous les tests automatisés passent en CI.
- Les correctifs P0 et P1 ont été relus et vérifiés par une autre personne.
- Aucun bug P0 ou P1 ouvert au moment de la livraison.
- Les tests manuels sont passés sur Chrome et Firefox.

---

# Plans de test

## Versions communes

| Élément | Version |
|---|---|
| Application backend (`todo-api`) | 1.0.0 |
| Application frontend (`todo-app`) | 1.0.0 |
| Node.js | 20+ |
| Express | 4.21.1 |
| Mongoose | 8.7.2 |
| Vue | 3.5.12 |
| Vue Router | 4.4.x |
| Pinia | 2.2.4 |
| vee-validate / yup | 4.14.4 / 1.4.0 |
| Vite | 5.4.10 |
| Jest / Supertest | 29.7.0 / 7.0.0 |
| mongodb-memory-server | 10.1.2 |
| Vitest / @vue/test-utils | 2.1.3 / 2.4.6 |
| Cypress | 13.15.0 |

## Données de test communes

| Compte | Email | Mot de passe | Tâches |
|---|---|---|---|
| Utilisateur A | `alice@test.ch` | `Password123` | 3 tâches dont 1 terminée |
| Utilisateur B | `bob@test.ch` | `Password123` | 1 tâche |

Les comptes sont créés au début de chaque test.

---

## Plan 1 – Création du profil (sign up)

**Périmètre** : page `/register`, composant `ProfileSignup.vue`, route `POST /api/user/add`, validation des champs email, mot de passe et confirmation, redirection vers `/login`.

**Hors périmètre** : email de confirmation, règles de complexité du mot de passe.

**Versions** : voir les versions communes.

**Données de test** : email valide `nouveau@test.ch`, email invalide `pas-un-email`, email déjà utilisé `alice@test.ch`, mots de passe de 7 et 8 caractères.

### Tests unitaires

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| SU-U01 | API : créer un compte avec un email et un mot de passe valides | `200`, la réponse ne contient pas le mot de passe | |
| SU-U02 | API : créer un compte avec un email déjà utilisé | `400`, message "Un compte avec cet email existe déjà" | |
| SU-U03 | API : vérifier en base que le mot de passe est haché | Le mot de passe stocké est différent de celui saisi | |
| SU-U04 | Composant : saisir un mot de passe de 7 caractères | Message "au moins 8 caractères" | P3 – message du mot de passe |
| SU-U05 | Composant : saisir un mot de passe de 8 caractères | Pas de message d'erreur | |
| SU-U06 | Composant : confirmation différente du mot de passe | Message "Les mots de passe ne correspondent pas" | |
| SU-U07 | Composant : email au mauvais format, puis champs vides | "Format email incorrect", puis "Vous devez renseigner ce champ" | |

### Tests E2E

| ID | Test | Résultat attendu |
|---|---|---|
| SU-E01 | Remplir le formulaire avec des données valides et valider | Redirection vers `/login`, connexion possible avec ce compte |
| SU-E02 | S'inscrire avec un email déjà utilisé | Le message d'erreur s'affiche, on reste sur `/register` |
| SU-E03 | Ouvrir `/register` en étant déjà connecté | Redirection vers `/` |

---

## Plan 2 – Authentification (login / logout)

**Périmètre** : page `/login`, composant `ProfileLogin.vue`, route `POST /api/auth`, cookie `token`, déconnexion depuis le menu, gardes de navigation, lien "Mot de passe oublié".

**Hors périmètre** : connexion via Google, double authentification, verrouillage après plusieurs échecs.

**Versions** : voir les versions communes, plus jsonwebtoken 9.0.2 et cookie-parser 1.4.7.

**Données de test** : utilisateur A, mauvais mot de passe `Faux1234`, email inconnu `inconnu@test.ch`.

### Tests unitaires

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| AUTH-U01 | API : connexion avec le bon email et le bon mot de passe | `200`, cookie `token` présent, pas de mot de passe dans la réponse | |
| AUTH-U02 | API : mauvais mot de passe, puis email inconnu | `400` dans les deux cas, avec le même message | |
| AUTH-U03 | API : réutiliser le jeton obtenu avant la déconnexion pour lire, modifier ou supprimer des tâches | `401`, aucune donnée renvoyée ni modifiée | P0 – tâches modifiables après déconnexion |
| AUTH-U04 | Garde : accès à `/` ou `/profile` sans utilisateur dans le store | Redirection vers `/login` | |
| AUTH-U05 | Store : après `logout()`, l'utilisateur est vidé du store et du `sessionStorage` | `currentUser` vaut `null`, `sessionStorage` ne contient plus l'utilisateur | P1 – page affichée après déconnexion |

### Tests E2E

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| AUTH-E01 | Se connecter avec l'utilisateur A | Arrivée sur `/`, les tâches de A s'affichent | |
| AUTH-E02 | Se déconnecter, puis revenir sur `/` avec le bouton Précédent, puis avec F5 | Redirection vers `/login`, aucune tâche visible | P1 – page affichée après déconnexion |
| AUTH-E03 | Se connecter avec un mauvais mot de passe | Le message d'erreur s'affiche, on reste sur `/login` | |
| AUTH-E04 | Cliquer sur "Mot de passe oublié ?" | Une page de réinitialisation s'affiche | P3 – mot de passe oublié |

---

## Plan 3 – Gestion du profil

**Périmètre** : page `/profile`, composant `ProfileEdit.vue`, routes `GET /api/user`, `PATCH /api/user/edit`, `DELETE /api/user/delete`, champs nom, adresse, NPA et lieu, suppression du compte.

**Hors périmètre** : changement d'email et de mot de passe, photo de profil.

**Versions** : voir les versions communes.

**Données de test** : utilisateur A, NPA valide `1028`, NPA invalides `abc` et `10a0`, lieu valide `Saint-Prex`, lieu invalide `Préverenges2`, nom `Alice Martin`.

### Tests unitaires

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| PR-U01 | API : modifier nom, adresse, NPA `1028` et lieu `Saint-Prex` | `200`, les nouvelles valeurs sont en base | |
| PR-U02 | API : envoyer NPA `abc` puis `10a0` | `400`, valeur non enregistrée | P2 – NPA accepte des lettres |
| PR-U03 | API : envoyer lieu `Préverenges2` | `400`, valeur non enregistrée | P3 – lieu accepte des chiffres |
| PR-U04 | API : envoyer `email`, `password` ou `_id` dans le `PATCH` | Ces champs sont ignorés | |
| PR-U05 | API : `GET`, `PATCH` ou `DELETE` sans jeton | `401` | |
| PR-U06 | API : supprimer le compte de A | `200`, le compte de A et toutes ses tâches sont supprimés, les tâches de B ne bougent pas | |
| PR-U07 | Composant : saisir NPA `10a0`, puis lieu `Préverenges2` | Message d'erreur sous chaque champ, le formulaire n'est pas envoyé | P2 / P3 |
| PR-U08 | Composant : cliquer sur "Modifier" avec des données valides | Message de succès affiché | P2 – pas de message après "Modifier" |
| PR-U09 | Composant : titre de la page et entrée du menu | Les deux affichent "Mon profil" | P3 – "Mon Profile" |

### Tests E2E

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| PR-E01 | Modifier le nom, cliquer sur "Modifier", puis recharger la page | Message de succès, le nouveau nom est toujours là après rechargement | P2 – pas de message après "Modifier" |
| PR-E02 | Cliquer sur "Supprimer votre compte", puis sur Annuler | Le compte est conservé, on reste sur `/profile` | P1 – pas de confirmation |
| PR-E03 | Recommencer et cliquer sur Confirmer | Le compte est supprimé, retour sur la page de connexion, impossible de se reconnecter avec ce compte | P1 – pas de confirmation |

---

## Plan 4 – Ajout d'un Todo

**Périmètre** : composant `TodoAdd.vue`, route `POST /api/todo/add`, affichage de la nouvelle tâche dans la liste.

**Hors périmètre** : dates d'échéance, catégories, pièces jointes.

**Versions** : voir les versions communes.

**Données de test** : utilisateur A, textes `Lancer des tomates sur Latif`, chaîne vide, 300 caractères sans espace, 300 caractères avec espaces, `<b>test</b>`.

### Tests unitaires

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| AJ-U01 | API : ajouter `Lancer des tomates sur Latif` avec un jeton valide | `200`, tâche en base, `completed` à `false`, `user_id` égal à l'id de A | |
| AJ-U02 | API : ajouter une tâche sans jeton | `401`, rien n'est créé | |
| AJ-U03 | API : ajouter une tâche avec un texte vide | `400`, rien n'est créé | |
| AJ-U04 | API : envoyer un `user_id` d'un autre utilisateur dans le corps | Ignoré, la tâche appartient à l'utilisateur du jeton | |
| AJ-U05 | Composant : valider le formulaire vide | Message "Vous devez renseigner ce champ" | |
| AJ-U06 | Composant : après un ajout réussi | Le champ est vidé | |

### Tests E2E

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| AJ-E01 | Ajouter `Lancer des tomates sur Latif` | La tâche apparaît dans la liste sans recharger la page | |
| AJ-E02 | Ajouter une tâche de 300 caractères, avec et sans espaces, en 1440 px puis en 375 px | Le texte passe à la ligne, pas de défilement horizontal | P2 – texte trop long |
| AJ-E03 | Ajouter `<b>test</b>` | Le texte s'affiche tel quel, sans être interprété comme du HTML | |

---

## Plan 5 – Gestion des Todo

**Périmètre** : composant `TodoList.vue`, routes `GET /api/todo`, `PATCH /api/todo/:id` et `POST /api/todo/:id`, cocher/décocher une tâche, suppression, liste vide, thème clair et sombre.

**Hors périmètre** : modification du texte d'une tâche, tri et filtres, partage de tâches.

**Versions** : voir les versions communes.

**Données de test** : utilisateurs A et B avec leurs tâches, un utilisateur C sans tâche, un compte avec 20 tâches, un id inexistant `000000000000000000000000` et un id invalide `abc`.

### Tests unitaires

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| GT-U01 | API : modifier une tâche sans jeton | `401`, tâche inchangée | P0 – tâches modifiables après déconnexion |
| GT-U02 | API : supprimer une tâche sans jeton | `401`, tâche toujours en base | P0 |
| GT-U03 | API : B modifie une tâche de A | `403`, tâche inchangée | P0 |
| GT-U04 | API : B supprime une tâche de A | `403`, tâche toujours en base | P0 |
| GT-U05 | API : envoyer `user_id` ou `text` dans le `PATCH` | Seul `completed` peut être modifié | |
| GT-U06 | API : `GET /api/todo` avec le jeton de A | Seules les tâches de A sont renvoyées | |
| GT-U07 | API : id invalide `abc`, puis id inexistant | `400` puis `404` | |
| GT-U08 | Composant : liste vide | Le texte "Aucune tâche" s'affiche | |

### Tests E2E

| ID | Test | Résultat attendu |
|---|---|---|
| GT-E01 | Cocher une tâche puis recharger la page | La tâche reste cochée |
| GT-E02 | Supprimer une tâche | Elle disparaît de la liste et ne revient pas après rechargement |
| GT-E03 | Non-régression : inscription, connexion, ajout, cocher, suppression, déconnexion | Tout le parcours fonctionne sans erreur |

### Tests manuels

| ID | Test | Résultat attendu | Bug |
|---|---|---|---|
| GT-M01 | Avec l'utilisateur C, passer du thème clair au thème sombre | "Aucune tâche" reste lisible dans les deux thèmes | P2 – "Aucune tâche" et thème |
| GT-M02 | Avec 20 tâches, faire défiler jusqu'en bas sur ordinateur et sur mobile | Le fond couvre toute la hauteur | P3 – bordures latérales |

---

## Correspondance bugs / tests

| Bug | Priorité | Tests |
|---|---|---|
| Tâches modifiables après déconnexion | P0 | AUTH-U03, GT-U01 à GT-U04 |
| Page des tâches affichée après déconnexion | P1 | AUTH-U05, AUTH-E02 |
| Pas de confirmation à la suppression du compte | P1 | PR-E02, PR-E03 |
| NPA accepte des lettres | P2 | PR-U02, PR-U07 |
| Pas de message après "Modifier" | P2 | PR-U08, PR-E01 |
| "Aucune tâche" illisible selon le thème | P2 | GT-M01 |
| Texte de tâche trop long | P2 | AJ-E02 |
| Message du mot de passe | P3 | SU-U04 |
| "Mon Profile" | P3 | PR-U09 |
| Lieu accepte des chiffres | P3 | PR-U03, PR-U07 |
| Bordures latérales | P3 | GT-M02 |
| Mot de passe oublié | P3 | AUTH-E04 |
