# Rapport de projet : tests et CI/CD de TodoApp

**Projet** : P_Test 450 et P_DevOps 324, ETML\
**Auteurs** : Latif Krasniqi, David Sottas\
**Date** : 23.12.2026\
**Dépôt** : https://github.com/FeelTheAura/TodoApp\
**Version testée** : branche `main`, commit `d0cee65`

## Sommaire

- [a. Introduction](#a-introduction)
- [b. Planification initiale](#b-planification-initiale)
- [c. Tests manuels et classification des bugs](#c-tests-manuels-et-classification-des-bugs)
- [d. Stratégie et plans de tests](#d-stratégie-et-plans-de-tests)
- [e. Description des tests backend effectués](#e-description-des-tests-backend-effectués)
- [f. Description des tests E2E effectués](#f-description-des-tests-e2e-effectués)
- [g. Résultats de la campagne de test](#g-résultats-de-la-campagne-de-test)
- [h. Corrections apportées au code](#h-corrections-apportées-au-code)
- [i. Rapport de tests](#i-rapport-de-tests)
- [j. CI/CD](#j-cicd)
- [k. Usage de l'IA dans ce projet](#k-usage-de-lia-dans-ce-projet)
- [l. Conclusion](#l-conclusion)

---

## a. Introduction

TodoApp est une petite application de gestion de tâches : on crée un compte, on se connecte, puis on gère ses tâches et son profil.

Nous l'avons reçue avec des bugs. Il fallait d'abord la tester à la main et classer ce qu'on trouvait, puis écrire une stratégie et des plans de test. Ensuite sont venus les tests automatisés, qui devaient échouer sur ces mêmes bugs, et enfin les corrections.

La deuxième partie du projet est la CI/CD : un workflow GitHub Actions qui contrôle le code, lance les tests et déploie l'application (voir [chapitre j](#j-cicd)).

| Partie | Technologies |
|---|---|
| Frontend | Vue 3, Vite, Pinia |
| Backend | Node.js, Express |
| Base de données | MongoDB (le cahier des charges cite MySQL, mais l'application fournie utilise MongoDB) |

Voici où nous en sommes, par rapport au code de départ :

| | Départ | 23.12.2026 |
|---|---|---|
| Tests unitaires réussis | 20 / 46 | 46 / 46 |
| Scénarios E2E réussis | 0 / 3 | 3 / 3 sur Chrome, Firefox et Edge (en CI) |
| Bugs du rapport corrigés | 0 / 25 | 24 / 25 |

Le 23.12, pendant la campagne finale, trois autres défauts sont apparus, dont un critique. Ils sont encore ouverts (voir [c.4](#c4-défauts-trouvés-le-2312)).

---

## b. Planification initiale

Nous avons utilisé un tableau GitHub Project, [TodoAppPlanif - TEST](https://github.com/orgs/FeelTheAura/projects/1), créé le 12.11.2026. Les 9 tâches ont été ajoutées le 19.11.2026, sans estimation de durée.

| N° | Tâche | Assignée à | État au 23.12 |
|---|---|---|---|
| 1 | Faire les tests manuels | Elias, David, Latif | Terminée |
| 2 | Rédiger le rapport de bugs | Elias, David, Latif | Terminée |
| 9 | Assigner des bugs à chacun | Elias, David, Latif | Terminée |
| 4 | Définir un plan de tests | David | Terminée |
| 3 | Fixer les bugs | David, Latif | Ready |
| 5 | Implémenter les tests unitaires | Latif | In progress |
| 8 | Tests end to end avec Cypress | David | In progress |
| 6 | Faire le rapport de tests | – | Backlog |
| 7 | Rédiger le rapport du projet | – | Backlog |

Ce tableau n'a pas été tenu à jour : les tâches 3, 5 et 8 sont en réalité plus avancées. Le travail s'est déroulé ainsi :

| Date | Étape |
|---|---|
| 19.11 | Tests manuels, premier rapport de bugs |
| 30.11 – 03.12 | Premières corrections. Le 01.12, les bugs d'Elias sont répartis entre David et Latif |
| 17.12 | Stratégie et plans de test fusionnés (PR #13) |
| 21.12 | Tests unitaires et E2E fusionnés, 10 nouveaux bugs trouvés, 18 bugs corrigés dans `main` |
| 23.12 | Dernières corrections, campagne finale, rapport |

---

## c. Tests manuels et classification des bugs

### c.1 Tests manuels effectués

Le 19.11.2026, nous avons utilisé l'application comme n'importe quel utilisateur, en passant par les six fonctionnalités demandées.

| Fonctionnalité | Bugs relevés (voir c.3) |
|---|---|
| Création de compte | B09 |
| Login | B13 |
| Gestion des todos | B08, B12 |
| Modification du profil | B03, B05, B06, B10, B11 |
| Logout | B01, B02 |
| Mode clair / sombre | B07 |

Cela a donné 12 bugs. B04 s'est ajouté le 03.12.

### c.2 Échelle de classification

| Gravité | Signification |
|---|---|
| Critique | Sécurité, perte de données ou application indisponible |
| Majeure | Une fonction ne marche pas ou donne un mauvais résultat |
| Mineure | Affichage, texte ou confort |

| Priorité | Signification |
|---|---|
| P0 | À corriger immédiatement |
| P1 | Haute : à corriger avant le reste |
| P2 | Moyenne |
| P3 | Basse |

### c.3 Liste des bugs

| N° | Gravité | Priorité | Bug | Responsable | Corrigé |
|---|---|---|---|---|---|
| B01 | Critique | P0 | Les tâches restent modifiables après la déconnexion | David | ✅ |
| B02 | Majeure | P1 | La page des tâches reste affichée après la déconnexion | David | ✅ |
| B03 | Majeure | P1 | Pas de confirmation avant la suppression du compte | Latif | ✅ |
| B04 | Majeure | P1 | Les tâches restent en base quand le compte est supprimé | David | ✅ |
| B05 | Majeure | P2 | Le champ « NPA » accepte des lettres | Latif | ✅ |
| B06 | Mineure | P2 | Pas de message après un clic sur « Modifier » dans le profil | Latif | ✅ |
| B07 | Mineure | P2 | « Aucune tâche » ne s'adapte pas au thème clair / sombre | David | ✅ |
| B08 | Mineure | P2 | Un texte de tâche trop long dépasse de l'écran | David | ✅ |
| B09 | Mineure | P3 | Le message du mot de passe annonce 5 caractères au lieu de 8 | David | ✅ |
| B10 | Mineure | P3 | « Mon Profile » au lieu de « Mon profil » | David | ✅ |
| B11 | Mineure | P3 | Le champ « Lieu » accepte des chiffres | Latif | ✅ |
| B12 | Mineure | P3 | Les bordures latérales ne couvrent pas toute la page | Latif | ✅ |
| B13 | Majeure | P3 | Le lien « Mot de passe oublié » ne fonctionne pas | Latif | ❌ |
| B14 | Mineure | P3 | Faute « exist déjà! » dans le message d'inscription | Latif | ✅ |
| B15 | Majeure | P1 | Le message de connexion révèle si un compte existe | Latif | ✅ |
| B16 | Critique | P0 | On peut cocher ou supprimer les tâches d'un autre utilisateur | David | ✅ |
| B17 | Critique | P0 | Via l'API, on peut changer le texte ou le propriétaire d'une tâche | David | ✅ |
| B18 | Majeure | P2 | Ajout d'une tâche sans connexion : le serveur ne répond jamais | David | ✅ |
| B19 | Majeure | P2 | Modification avec un identifiant invalide : le serveur ne répond jamais | David | ✅ |
| B20 | Majeure | P2 | Modifier une tâche inexistante est signalé comme réussi | David | ✅ |
| B21 | Critique | P0 | Via l'API, on peut changer l'email et le mot de passe, enregistré en clair | Latif | ✅ |
| B22 | Majeure | P2 | Routes du profil sans connexion : le serveur ne répond jamais | Latif | ✅ |
| B23 | Critique | P0 | La suppression d'un compte fait planter le serveur | Latif | ✅ |
| B24 | Mineure | P3 | Faute « Déconnection » dans le menu | David | ✅ |
| B25 | Mineure | P3 | Après suppression du compte, on arrive sur l'inscription au lieu du login | David | ✅ |

B01 à B13 viennent des tests manuels et de l'utilisation de l'application. Les tests unitaires ont ensuite révélé B14 à B23 (21.12), et B24 et B25 ont été ajoutés le 23.12.

| | P0 | P1 | P2 | P3 | Total |
|---|---|---|---|---|---|
| Critique | 5 | – | – | – | **5** |
| Majeure | – | 4 | 5 | 1 | **10** |
| Mineure | – | – | 3 | 7 | **10** |
| **Total** | **5** | **4** | **8** | **8** | **25** |

### c.4 Défauts trouvés le 23.12

Ces trois défauts sont apparus pendant la campagne finale et ne sont pas corrigés. La gravité et la priorité indiquées sont des propositions.

| N° | Gravité | Priorité | Défaut |
|---|---|---|---|
| B26 | Critique | P0 | Après la déconnexion, l'ancien jeton marche encore sur `/api/user` : on peut lire, modifier et supprimer le compte |
| B27 | Mineure | P3 | Sur mobile (375 px), la page des tâches dépasse de 8 px en largeur |
| B28 | Mineure | P3 | Fautes sur la page de login : « Mot de passe oublier ? » et « Avez-vous délà un compte? » |

B26 vient de `user.api.js`, qui a son propre contrôle du jeton et ne vérifie pas `tokenVersion`. Il faudrait y utiliser `auth.middleware.js`, comme pour les routes des tâches.

---

## d. Stratégie et plans de tests

### d.1 Objectifs

Le premier but est de vérifier que les bugs relevés sont corrigés, en commençant par les P0 et P1, et d'éviter qu'ils reviennent. Les tests unitaires et E2E doivent aussi couvrir les cinq fonctionnalités principales, et toute la suite doit pouvoir être lancée en local et en CI.

Pour chaque bug, on écrit d'abord un test qui échoue. On corrige, et le test doit alors passer.

### d.2 Périmètre

**Dans le périmètre**
- API : `/api/user`, `/api/auth`, `/api/todo`.
- Pages `/register`, `/login`, `/`, `/profile`, menu, gardes de navigation, stores Pinia.
- Affichage sur ordinateur (1440 px) et sur mobile (375 px).

**Hors périmètre**
- Tests de charge et de performance.
- Pages `/about` et 404. *Écart : le cahier des charges demande de tester la navigation vers « À propos ».*
- Anciens navigateurs.
- Infrastructure de production.
- Audit d'accessibilité.

### d.3 Types de tests et outils

| Type | Outils | Ce qu'on teste |
|---|---|---|
| Unitaire backend | Jest, Supertest, mongodb-memory-server | Routes, codes HTTP, jeton, droits, validations |
| Unitaire frontend | Vitest, @vue/test-utils, jsdom | Composants, stores, gardes de navigation |
| E2E | Cypress | Parcours complets avec le vrai backend |
| Manuel | Navigateur | Thème, débordement, bordures |

### d.4 Environnements

| Environnement | Objectif | Contenu | Accès | État |
|---|---|---|---|---|
| Local | Développer et tester | Backend, MongoDB en mémoire, `vite` | Chaque développeur | En place |
| CI | Tester chaque pull request | Jest, Vitest, Cypress sur 3 navigateurs | Équipe, sur GitHub | Sur la branche `ci/cd` (PR #49, pas encore fusionnée) |
| Recette | Valider avant livraison | Build de production, MongoDB de test | Équipe | Prévu |

### d.5 Configuration

| Élément | Configuration |
|---|---|
| Serveur | Node.js 20 ou plus, backend sur le port 3000 |
| Base de données | `mongodb-memory-server`, vidée avant chaque test Jest |
| Navigateurs | Electron en local, Chrome 159, Firefox 162 et Edge 159 en CI |
| Déploiement | `npm run build` crée `dist/`. Cypress teste ce build avec `vite preview`, port 4173 |

### d.6 Risques

| Risque | Impact | État au 23.12 |
|---|---|---|
| Jeton encore valable après la déconnexion | Élevé | ⚠️ Réglé pour les tâches, pas pour le profil (B26) |
| Tâches accessibles sans jeton ou par un autre utilisateur | Élevé | ✅ Réglé (B01, B16) |
| Champs modifiables sans filtrage | Élevé | ✅ Réglé (B17, B21) |
| Clé privée JWT présente dans un dépôt public | Élevé | ❌ Ouvert : la sortir du dépôt et la régénérer |
| Tâches orphelines après la suppression d'un compte | Moyen | ✅ Réglé (B04) |
| Routes qui ne répondent jamais | Moyen | ✅ Réglé (B18, B19, B22) |
| Tests E2E instables | Moyen | ⚠️ Ouvert : E2E-01 (voir [g.3](#g3-tests-e2e)) |
| Base en mémoire vidée au redémarrage | Faible | ✅ Les tests créent leurs données |

### d.7 Versions communes

| Élément | Version | Élément | Version |
|---|---|---|---|
| Application (backend et frontend) | 1.0.0 | Vue | 3.5.12 |
| Node.js (local / CI) | 24.9.0 / 22.24.0 | Vue Router | 4.4.5 |
| Express | 4.21.1 | Pinia | 2.2.4 |
| Mongoose | 8.7.2 | vee-validate / yup | 4.14.4 / 1.4.0 |
| Jest / Supertest | 29.7.0 / 7.0.0 | Vite | 5.4.10 |
| mongodb-memory-server | 10.1.2 | Vitest / @vue/test-utils | 2.1.3 / 2.4.6 |
| jsonwebtoken / cookie-parser | 9.0.2 / 1.4.7 | Cypress | 13.15.0 |

Ce sont les versions de `main`. La branche `ci/cd` met à jour certaines dépendances, dont Cypress 16.4.0, Mongoose 9.13.6 et Vue 3.5.46.

### d.8 Données de test communes

| Compte | Email | Mot de passe | Tâches |
|---|---|---|---|
| Utilisateur A | `alice@test.ch` | `Password123` | 3, dont 1 terminée |
| Utilisateur B | `bob@test.ch` | `Password123` | 1 |

Les tests E2E créent un nouveau compte à chaque lancement (`e2e-<date>@test.ch`).

### Lecture des plans

Chaque plan contient son rapport de test : la colonne « Départ » donne le résultat sur le code fourni, la colonne « 23.12 » le résultat final.

- ✅ réussi, ❌ échoué
- 🟡 couvert en partie par un test automatisé
- 👁️ vérifié dans Chrome 159 avec un script, sans test dans le dépôt
- ⬜ pas testé

### d.9 Plan 1 : Création du profil (sign up)

- **Périmètre** : page `/register`, `ProfileSignup.vue`, `POST /api/user/add`, validation des champs, redirection vers `/login`.
- **Hors périmètre** : email de confirmation, complexité du mot de passe.
- **Versions** : voir d.7.
- **Données** : `nouveau@test.ch`, `pas-un-email`, `alice@test.ch` (déjà utilisé), mots de passe de 7 et 8 caractères.

**Tests unitaires**

| ID | Test | Résultat attendu | Départ | 23.12 |
|---|---|---|---|---|
| SU-U01 | API : créer un compte valide | `200`, sans mot de passe dans la réponse | ✅ | ✅ |
| SU-U02 | API : email déjà utilisé | `400`, « Un compte avec cet email existe déjà » | ❌ | ✅ |
| SU-U03 | API : mot de passe en base | Haché | ✅ | ✅ |
| SU-U04 | Mot de passe de 7 caractères | Message « au moins 8 caractères » | ❌ | ✅ |
| SU-U05 | Mot de passe de 8 caractères | Pas d'erreur | ✅ | ✅ |
| SU-U06 | Confirmation différente | Message d'erreur | ✅ | ✅ |
| SU-U07 | Mauvais email, puis champs vides (2 tests) | Un message pour chaque cas | ✅ | ✅ |

**Tests E2E**

| ID | Test | Résultat attendu | 23.12 |
|---|---|---|---|
| SU-E01 | Inscription valide | Redirection vers `/login`, connexion possible | ✅ E2E-01, 02, 03 |
| SU-E02 | Email déjà utilisé | Message d'erreur, on reste sur `/register` | ⬜ |
| SU-E03 | Ouvrir `/register` en étant connecté | Redirection vers `/` | ⬜ |

Bilan : tests unitaires de 6/8 à **8/8**, E2E 1/3 automatisé.

### d.10 Plan 2 : Authentification (login / logout)

- **Périmètre** : page `/login`, `ProfileLogin.vue`, `POST /api/auth`, cookie `token`, déconnexion, gardes, lien « Mot de passe oublié ».
- **Hors périmètre** : connexion Google, double authentification, verrouillage après plusieurs échecs.
- **Versions** : voir d.7.
- **Données** : utilisateur A, mot de passe faux `Faux1234`, email inconnu `inconnu@test.ch`.

**Tests unitaires**

| ID | Test | Résultat attendu | Départ | 23.12 |
|---|---|---|---|---|
| AUTH-U01 | API : connexion valide | `200`, cookie `token`, pas de mot de passe | ✅ | ✅ |
| AUTH-U02 | API : mauvais mot de passe, puis email inconnu | `400` et même message | ❌ | ✅ |
| AUTH-U03 | API : lire, modifier, supprimer une tâche avec l'ancien jeton (3 tests) | `401`, rien ne change | ❌ 0/3 | ✅ 3/3 |
| AUTH-U04 | Garde : `/` et `/profile` sans utilisateur | Redirection vers `/login` | ✅ | ✅ |
| AUTH-U05 | Store après `logout()` | Utilisateur effacé | ✅ | ✅ |

**Tests E2E**

| ID | Test | Résultat attendu | 23.12 |
|---|---|---|---|
| AUTH-E01 | Connexion avec un compte valide | Arrivée sur `/` | ✅ E2E-01, 02, 03 |
| AUTH-E02 | Déconnexion, puis Précédent, puis F5 | Aucune tâche visible | 🟡 E2E-01, 02 (Précédent et F5 : 👁️) |
| AUTH-E03 | Mauvais mot de passe | Message d'erreur, on reste sur `/login` | 🟡 E2E-03 (avec un compte supprimé) |
| AUTH-E04 | « Mot de passe oublié » | Page de réinitialisation | ⬜ Fonction absente (B13) |

Bilan : tests unitaires de 3/7 à **7/7**, E2E 1/4 automatisé et 2/4 en partie.

### d.11 Plan 3 : Gestion du profil

- **Périmètre** : page `/profile`, `ProfileEdit.vue`, `GET /api/user`, `PATCH /api/user/edit`, `DELETE /api/user/delete`.
- **Hors périmètre** : changement d'email et de mot de passe, photo de profil.
- **Versions** : voir d.7.
- **Données** : NPA `1028`, `abc`, `10a0` ; lieux `Saint-Prex`, `Préverenges2` ; nom `Alice Martin`.

**Tests unitaires**

| ID | Test | Résultat attendu | Départ | 23.12 |
|---|---|---|---|---|
| PR-U01 | API : modification valide | `200`, valeurs en base | ✅ | ✅ |
| PR-U02 | API : NPA `abc`, puis `10a0` (2 tests) | `400`, rien d'enregistré | ✅ | ✅ |
| PR-U03 | API : lieu `Préverenges2` | `400`, rien d'enregistré | ❌ | ✅ |
| PR-U04 | API : envoyer `email`, `password` ou `_id` (3 tests) | Champs ignorés | ❌ 1/3 | ✅ 3/3 |
| PR-U05 | API : `GET`, `PATCH`, `DELETE` sans jeton (3 tests) | `401` | ❌ 0/3 | ✅ 3/3 |
| PR-U06 | API : supprimer le compte de A | Compte et tâches de A supprimés, tâches de B intactes | ❌ | ✅ |
| PR-U07 | NPA `10a0`, puis lieu `Préverenges2` (2 tests) | Message sous le champ, rien n'est envoyé | ❌ 0/2 | ✅ 2/2 |
| PR-U08 | « Modifier » avec des données valides | Message de succès | ❌ | ✅ |
| PR-U09 | Titre de la page et menu (2 tests) | « Mon profil » | ❌ 0/2 | ✅ 2/2 |

**Tests E2E**

| ID | Test | Résultat attendu | 23.12 |
|---|---|---|---|
| PR-E01 | Modifier le profil, puis recharger | Message de succès, valeurs conservées | 🟡 E2E-01 (message non vérifié) |
| PR-E02 | Supprimer le compte, puis Annuler | Compte conservé | 👁️ |
| PR-E03 | Supprimer le compte et confirmer | Retour au login, connexion impossible | ✅ E2E-03 |

Bilan : tests unitaires de 4/16 à **16/16**, E2E 1/3 automatisé et 1/3 en partie.

### d.12 Plan 4 : Ajout d'un Todo

- **Périmètre** : `TodoAdd.vue`, `POST /api/todo/add`, affichage dans la liste.
- **Hors périmètre** : échéances, catégories, pièces jointes.
- **Versions** : voir d.7.
- **Données** : `Lancer des tomates sur Latif`, texte vide, 300 caractères avec et sans espaces, `<b>test</b>`.

**Tests unitaires**

| ID | Test | Résultat attendu | Départ | 23.12 |
|---|---|---|---|---|
| AJ-U01 | API : ajout avec un jeton valide | `200`, tâche en base, non terminée | ✅ | ✅ |
| AJ-U02 | API : ajout sans jeton | `401`, rien n'est créé | ❌ | ✅ |
| AJ-U03 | API : texte vide | `400`, rien n'est créé | ✅ | ✅ |
| AJ-U04 | API : `user_id` d'un autre utilisateur | Ignoré | ✅ | ✅ |
| AJ-U05 | Formulaire vide | « Vous devez renseigner ce champ » | ✅ | ✅ |
| AJ-U06 | Après un ajout réussi | Le champ est vidé | ✅ | ✅ |

**Tests E2E**

| ID | Test | Résultat attendu | 23.12 |
|---|---|---|---|
| AJ-E01 | Ajouter une tâche | Elle apparaît sans recharger | ✅ E2E-02, 03 |
| AJ-E02 | 300 caractères, en 1440 px puis 375 px | Pas de défilement horizontal | 👁️ OK en 1440 px, dépasse de 8 px en 375 px (B27) |
| AJ-E03 | Ajouter `<b>test</b>` | Affiché tel quel | 👁️ |

Bilan : tests unitaires de 5/6 à **6/6**, E2E 1/3 automatisé.

### d.13 Plan 5 : Gestion des Todo

- **Périmètre** : `TodoList.vue`, `GET /api/todo`, `PATCH` et `POST /api/todo/:id`, cocher, supprimer, liste vide, thèmes.
- **Hors périmètre** : modification du texte, tri, filtres, partage.
- **Versions** : voir d.7.
- **Données** : utilisateurs A et B, un compte sans tâche, un compte avec 20 tâches, id inexistant `000000000000000000000000`, id invalide `abc`.

**Tests unitaires**

| ID | Test | Résultat attendu | Départ | 23.12 |
|---|---|---|---|---|
| GT-U01 | API : modifier sans jeton | `401`, tâche inchangée | ❌ | ✅ |
| GT-U02 | API : supprimer sans jeton | `401`, tâche conservée | ❌ | ✅ |
| GT-U03 | API : B modifie une tâche de A | `403`, tâche inchangée | ❌ | ✅ |
| GT-U04 | API : B supprime une tâche de A | `403`, tâche conservée | ❌ | ✅ |
| GT-U05 | API : envoyer `user_id` ou `text` | Seul `completed` change | ❌ | ✅ |
| GT-U06 | API : lire les tâches de A | Seulement celles de A | ✅ | ✅ |
| GT-U07 | API : id invalide, puis inexistant (2 tests) | `400`, puis `404` | ❌ 0/2 | ✅ 2/2 |
| GT-U08 | Liste vide | « Aucune tâche » | ✅ | ✅ |

**Tests E2E et manuels**

| ID | Test | Résultat attendu | 23.12 |
|---|---|---|---|
| GT-E01 | Cocher une tâche, puis recharger | Elle reste cochée | ✅ E2E-02 |
| GT-E02 | Supprimer une tâche, puis recharger | Elle ne revient pas | ✅ E2E-02 |
| GT-E03 | Parcours complet | Aucune erreur | ✅ E2E-02 |
| GT-M01 | « Aucune tâche » en thème clair et sombre | Lisible dans les deux | 👁️ |
| GT-M02 | 20 tâches, défiler jusqu'en bas | Le fond couvre toute la hauteur | 👁️ |

Bilan : tests unitaires de 2/9 à **9/9**, E2E 3/3 automatisés.

---

## e. Description des tests backend effectués

Les tests backend sont écrits avec Jest. Supertest envoie de vraies requêtes HTTP aux routes, et la base MongoDB tourne en mémoire. Comme elle est vidée avant chaque test, aucun test ne dépend d'un autre.

Il n'est pas nécessaire de démarrer le serveur complet : chaque fichier crée une petite application Express avec seulement les routes à tester.

| Route testée | Fichier | Tests | Ce qui est vérifié |
|---|---|---|---|
| Authentification | `backend/tests/auth.test.js` | 5 | Connexion, messages d'erreur, ancien jeton refusé |
| Utilisateurs | `backend/tests/signup.test.js` | 3 | Création de compte, email en double, mot de passe haché |
| Utilisateurs | `backend/tests/profile.test.js` | 11 | Modification, validation, champs protégés, suppression |
| Todo | `backend/tests/todo-add.test.js` | 4 | Ajout, texte vide, propriétaire |
| Todo | `backend/tests/todo.test.js` | 8 | Droits, champs modifiables, identifiants invalides |
| **Total** | | **31** | |

Quand un test modifie des données, il regarde aussi ce qui se trouve en base, car un bon code HTTP ne suffit pas. GT-U03, par exemple, contrôle la réponse `403`, puis que la tâche n'a pas changé.

Côté frontend, quatre fichiers complètent ces tests :

| Fichier (`frontend/src/`) | Tests | Ce qui est vérifié |
|---|---|---|
| `components/__tests__/ProfileSignup.spec.ts` | 5 | Messages du formulaire d'inscription |
| `components/__tests__/ProfileEdit.spec.ts` | 5 | Validation, message de succès, « Mon profil » |
| `components/__tests__/Todo.spec.ts` | 3 | Ajout, liste vide |
| `shared/__tests__/auth.spec.ts` | 2 | Garde de navigation, déconnexion |
| **Total** | **15** | |

Pour lancer les tests :

```sh
cd backend && npm run test:ci        # backend, avec la couverture
cd frontend && npx vitest run        # frontend
```

---

## f. Description des tests E2E effectués

Cypress pilote un vrai navigateur, relié au vrai backend. Il y a trois scénarios :

| ID | Scénario | Étapes principales | Fichier (`frontend/cypress/e2e/`) |
|---|---|---|---|
| E2E-01 | Compte et profil | Inscription, login, modification du profil, rechargement, logout | `01-compte-profil.cy.ts` |
| E2E-02 | Todos | Inscription, login, ajouter, cocher, supprimer une tâche, logout | `02-todo.cy.ts` |
| E2E-03 | Suppression du compte | Inscription, login, ajout d'une tâche, suppression confirmée, connexion refusée | `03-suppression-compte.cy.ts` |

Par rapport à ce que demande le cahier des charges :

| Fonctionnalité | Cas valide | Cas d'erreur |
|---|---|---|
| Sign up | ✅ | ⬜ |
| Login / logout | ✅ | 🟡 Compte supprimé seulement |
| Gestion du profil | ✅ | ⬜ |
| Ajout d'un todo | ✅ | ⬜ |
| Gestion des todos | ✅ | ⬜ |
| Navigation (todos, profil) | 🟡 Pendant les scénarios | ⬜ |
| Navigation (à propos, mode clair / sombre) | ⬜ | ⬜ |

Sur les 16 tests E2E prévus dans les plans, 7 sont automatisés, 3 le sont en partie et 6 manquent. Les cas d'erreur sont donc surtout couverts par les tests unitaires.

Pour les lancer :

```sh
cd backend && npm start                                       # terminal 1
cd frontend && npm run build-only && npm run test:e2e         # terminal 2
```

---

## g. Résultats de la campagne de test

### g.1 Tests unitaires

| Campagne | Version | Backend | Frontend | Total |
|---|---|---|---|---|
| 1. Code de départ | `547bfe6` | 11 / 31 | 9 / 15 | **20 / 46** |
| 2. Le 21.12 au soir | `168d380` | 23 / 31 | 15 / 15 | **38 / 46** |
| 3. Le 23.12 | `d0cee65` | 31 / 31 | 15 / 15 | **46 / 46** |

Les 26 échecs de la première campagne étaient attendus : les tests font ressortir les bugs connus, et 10 nouveaux au passage. Le 21.12 au soir, il restait 8 échecs, sur AUTH-U03, GT-U03, GT-U04, GT-U05 et GT-U07. Il n'y en a plus aucun le 23.12, et la CI donne aussi 46 / 46 sur la branche `ci/cd`.

### g.2 Les tests font-ils ressortir les bugs ?

| Détection sur le code de départ | Bugs | Nombre |
|---|---|---|
| Par un test unitaire qui échoue | B01, B04, B05, B06, B09, B10, B11, B14 à B23 | 17 |
| Par un test E2E qui échoue | B02, B24 | 2 |
| Par un contrôle visuel dans le navigateur | B07, B08, B12 | 3 |
| Étape E2E-03 écrite, mais non atteinte sur le code de départ | B03, B25 | 2 |
| Aucun test | B13 | 1 |

Pour B02, le scénario E2E-02 s'arrêtait d'abord sur la faute « Déconnection » (B24). En acceptant cette faute, il échoue bien parce que la page reste sur `/` au lieu d'aller sur `/login`.

### g.3 Tests E2E

| Version | Navigateur | Cypress | Lieu | Résultat |
|---|---|---|---|---|
| Départ (`359fbea`) | Electron 118 | 13.15.0 | Local | **0 / 3** |
| `main` (`d0cee65`) | Electron 118 | 13.15.0 | Local | **3 / 3** |
| `main` (`d0cee65`) | Chrome 159 | 16.4.0 | Local | 2 / 3 (E2E-01 échoue) |
| `main` (`d0cee65`) | Firefox 162 | 16.4.0 | Local | 2 / 3 (E2E-01 échoue) |
| `ci/cd` (`95f066e`) | Chrome 159 | 16.4.0 | [CI](https://github.com/FeelTheAura/TodoApp/actions/runs/51307224314) | **3 / 3** |
| `ci/cd` (`95f066e`) | Firefox 162 | 16.4.0 | CI | **3 / 3** |
| `ci/cd` (`95f066e`) | Edge 159 | 16.4.0 | CI | **3 / 3** |

La branche `ci/cd` contient tout `main`, plus le workflow et des mises à jour de dépendances.

E2E-01 est instable : relancé en local, il n'a réussi que 11 fois sur 14. Il recharge la page juste après « Modifier », parfois avant la fin de l'enregistrement. En attendant le message de succès, il a réussi 12 fois sur 12. Cette ligne n'est pas encore dans le dépôt :

```ts
cy.contains('Profil mis à jour').should('be.visible'); // avant cy.reload()
```

Autre problème : Cypress 13.15.0, la version de `main`, n'arrive pas à piloter Chrome 159 et Firefox 162. La PR #49 passe à Cypress 16.4.0, qui fonctionne.

### g.4 Contrôles visuels

Faits le 23.12 dans Chrome 159, sur le code de départ et sur le code actuel.

| Contrôle | Départ | 23.12 | Résultat |
|---|---|---|---|
| Contraste de « Aucune tâche », thème clair | 1 (invisible) | 17,74 | ✅ |
| Contraste de « Aucune tâche », thème sombre | 14,68 | 14,68 | ✅ |
| Largeur de page avec 300 caractères, écran 1440 px | 2962 px | 1440 px | ✅ |
| Largeur de page avec 300 caractères, écran 375 px | 2258 px | 383 px | ⚠️ B27 |
| Fond / page avec 20 tâches, écran 1440 px | 900 / 1534 px | 1646 / 1646 px | ✅ |
| Fond / page avec 20 tâches, écran 375 px | 812 / 1902 px | 2206 / 2206 px | ✅ |
| Tâches visibles après la déconnexion | Oui | Non | ✅ |

### g.5 Couverture du code

Ces chiffres concernent les tests unitaires, sur `d0cee65` :

| Partie | Instructions | Branches | Fonctions | Lignes |
|---|---|---|---|---|
| **Backend** | **87,86 %** | **79,48 %** | **86,66 %** | **87,86 %** |
| `auth.api.js` | 100 % | 100 % | 100 % | 100 % |
| `auth.middleware.js` | 100 % | 80 % | 100 % | 100 % |
| `todo.api.js` | 80,39 % | 81,25 % | 100 % | 80,39 % |
| `user.api.js` | 83,07 % | 71,42 % | 71,42 % | 83,07 % |
| **Frontend** | **60,86 %** | **59,18 %** | **23,91 %** | **60,86 %** |
| Composants | 81,01 % | 63,15 % | 25 % | 81,01 % |
| Stores | 48,35 % | 60 % | 23,07 % | 48,35 % |
| Gardes | 64,28 % | 100 % | 50 % | 64,28 % |
| Services, vues, `App.vue` | 0 % des lignes | – | – | 0 % |

Le frontend est nettement moins couvert que le backend. Aucun test unitaire ne touche les services, les vues ni `ProfileLogin.vue`. Les E2E en parcourent une partie, mais nous n'avons pas mesuré leur couverture.

Côté backend, `index.js` et `database/index.js` ne sont pas chargés par les tests et ne sont donc pas comptés. Pour mesurer le frontend, il a fallu installer `@vitest/coverage-v8`, qui n'est pas dans `package.json`.

---

## h. Corrections apportées au code

### h.1 Liste des corrections

| Bug | Correction | Commit | PR | Vérifié par |
|---|---|---|---|---|
| B01 | Jeton contrôlé sur toutes les routes des tâches et annulé à la déconnexion | `b412422` | #42 | AUTH-U03, GT-U01, GT-U02 |
| B02 | Le lien de déconnexion ne bloque plus la redirection | `26a50b9` | #41 | E2E-01, E2E-02 |
| B03 | Fenêtre de confirmation | `263b80a` | #26 | E2E-03 |
| B04 | Tâches supprimées avec `user_id` au lieu de `_id` | `3b4c48f` | #40 | PR-U06 |
| B05 | Validation du NPA avec message d'erreur | `7b0569c`, `3ba62bb`, `2dd32a0` | #23, #29 | PR-U07 |
| B06 | Message « Profil mis à jour » | `f087a07` | #25 | PR-U08 |
| B07 | Couleur du texte selon le thème | `9ad6931` | #39 | GT-M01 |
| B08 | Retour à la ligne des textes longs | `7e5cff5` | #38 | AJ-E02 |
| B09 | Message corrigé : 8 caractères | `bb024fb` | #43 | SU-U04 |
| B10 | « Mon profil » | `64db505` | #37 | PR-U09 |
| B11 | Chiffres refusés dans le lieu (frontend et backend) | `12554b7` | #30 | PR-U03, PR-U07 |
| B12 | Fond sur toute la hauteur (`min-h-screen`) | `8a743d5` | #22 | GT-M02 |
| B14 | « existe déjà » | `8748ff5` | #36 | SU-U02 |
| B15 | Même message pour les deux erreurs de connexion | `ac53ba7` | #34 | AUTH-U02 |
| B16 | Contrôle du propriétaire, sinon `403` | `2584207` | #44 | GT-U03, GT-U04 |
| B17 | Seul `completed` est modifiable | `3658386` | #45 | GT-U05 |
| B18 | Réponse `401` sans jeton | `b412422` | #42 | AJ-U02 |
| B19 | Réponse `400` si l'identifiant est invalide | `ff9a649` | #46 | GT-U07 |
| B20 | Réponse `404` si la tâche n'existe pas | `79f24f9` | #47 | GT-U07 |
| B21 | Seuls nom, adresse, NPA et lieu sont modifiables | `d8b1a92` | #32 | PR-U04 |
| B22 | Réponse `401` sans jeton sur le profil | `1785e97` | #35 | PR-U05 |
| B23 | Cookie effacé avant l'envoi de la réponse | `e184cab` | #33 | PR-U06 |
| B24 | « Déconnexion » | `6ed3460` | #48 | E2E-01, E2E-02 |
| B25 | Retour sur `/login` après la suppression | `ba9bc6c` | #48 | E2E-03 |

B13 n'est pas corrigé. Il faudrait créer toute une fonction, avec l'envoi d'un email et une page de réinitialisation, et nous l'avons laissé hors périmètre.

B05 a demandé deux essais. La première correction supprimait les lettres sans prévenir : « 10a0 » devenait « 100 », un NPA faux mais accepté. C'est le test PR-U07 qui l'a montré. Maintenant, un message d'erreur s'affiche.

### h.2 Ordre des corrections

Le cahier des charges demande de corriger d'abord les priorités hautes, et nous ne l'avons pas toujours fait. B16 et B17, deux P0, n'ont été corrigés que le 23.12, après des bugs P2 et P3. Nous les avons découverts tard, en écrivant les tests, mais ils auraient quand même dû passer devant.

### h.3 Captures

**B07 – « Aucune tâche » en thème clair**

| Avant | Après |
|---|---|
| ![Avant : le texte est invisible](img/rapport/aucune-tache-avant.png) | ![Après : le texte est lisible](img/rapport/aucune-tache-apres.png) |

**B08 – Texte trop long**

| Avant | Après |
|---|---|
| ![Avant : le texte sort de l'écran](img/rapport/texte-long-avant.png) | ![Après : le texte passe à la ligne](img/rapport/texte-long-apres.png) |

**B06 et B03 – Message de succès et confirmation de suppression**

| B06 : après « Modifier » | B03 : avant la suppression |
|---|---|
| ![Message Profil mis à jour](img/rapport/message-modification.png) | ![Fenêtre de confirmation](img/rapport/confirmation-suppression.png) |

---

## i. Rapport de tests

### i.1 Statut

| Élément | Statut |
|---|---|
| Tests unitaires | ✅ 46 / 46 |
| Tests E2E en CI (Chrome, Firefox, Edge) | ✅ 3 / 3 sur chaque navigateur |
| Bugs du rapport | 24 / 25 corrigés, B13 ouvert |
| Défauts du 23.12 | 3 ouverts, dont 1 critique (B26) |

### i.2 Critères de sortie

| Critère | Atteint | Explication |
|---|---|---|
| Tous les tests passent en CI | 🟡 | Oui sur la PR #49, qui n'est pas encore fusionnée |
| P0 et P1 relus par une autre personne | ❌ | Aucune relecture enregistrée sur GitHub |
| Aucun bug P0 ou P1 ouvert | ❌ | B26 est ouvert |
| Tests manuels sur Chrome et Firefox | 🟡 | Contrôles du 23.12 faits sur Chrome seulement |

### i.3 Conclusion des tests

L'application n'est pas prête à être livrée, même si 24 bugs sur 25 sont corrigés. Il faut d'abord régler B26 et retirer la clé privée du dépôt.

Ce qui reste à faire, par ordre de priorité :

1. Corriger B26 et ajouter un test sur les routes du profil.
2. Sortir la clé JWT du dépôt et la régénérer.
3. Stabiliser E2E-01.
4. Fusionner la PR #49 pour avoir la CI sur `main`.
5. Ajouter les E2E manquants : cas d'erreur, « À propos », mode clair / sombre.
6. Corriger B27 et B28.

---

## j. CI/CD

Le workflow est dans `.github/workflows/ci-cd.yml`, sur la branche `ci/cd` (PR #49). Ce chapitre décrit la version `95f066e` du 23.12. Elle n'est pas encore fusionnée dans `main`.

### j.1 Actions nécessaires

| Action | Backend | Frontend |
|---|---|---|
| Audit | `npm audit --omit=dev --audit-level=high` | `npm audit --omit=dev --audit-level=high` |
| Lint | `npx eslint .` | `npx eslint .` |
| Tests unitaires | `npm run test:ci` | `npx vitest run` |
| Tests E2E | – | `npx cypress run --e2e` |
| Build | Aucun | `npm run build` (types et Vite) |
| Lancer en développement | `npm start` (port 3000) | `npm run dev` |
| Lancer en production | pm2, avec un fichier `.env` | Servi par le backend depuis `dist/` |

L'audit ne regarde que les dépendances livrées en production, et bloque à partir du niveau « high ». En CI, on n'utilise pas `npm run lint` pour le frontend, car ce script corrige les fichiers au lieu de signaler les erreurs.

**Différences entre les environnements**

| | Développement et CI | Staging et production |
|---|---|---|
| Base de données | MongoDB en mémoire, perdue à l'arrêt | MongoDB, adresse dans `DB_URL` |
| Dépendances | Toutes | `npm ci --omit=dev` |
| Processus | Node | pm2 |
| Clés JWT | Celles du dépôt | Propres au serveur |
| Port du backend | 3000 | 3001 en staging, 3000 en production |

### j.2 Schéma initial du workflow

La première version date du 18.12 (`9ba45fc`). Elle utilisait MySQL, comme dans le cahier des charges, et se connectait au serveur en SSH.

```mermaid
flowchart LR
    A[Push sur main] --> Q[Audit et lint]
    A --> B[Tests backend avec MySQL]
    A --> E[E2E sur 3 navigateurs]
    M[Lancement manuel] --> Q
    M --> B
    M --> E
    Q --> OK{Tout a réussi ?}
    B --> OK
    E --> OK
    OK -->|Non| X[Arrêt]
    OK -->|Oui, push| S[Build et staging par SSH]
    OK -->|Oui, manuel| P[Build et production par SSH]
```

Elle a été réécrite le 23.12 (`c8e88d1`), parce que l'application fournie utilise MongoDB. Le déploiement passe maintenant par un runner GitHub installé sur le serveur : c'est lui qui contacte GitHub, donc il n'y a plus besoin d'ouvrir un accès SSH au workflow.

### j.3 Workflow actuel

Il se lance à chaque pull request vers `main`, à chaque push sur `main`, ou à la main.

```mermaid
flowchart LR
    D[Pull request, push ou lancement manuel] --> Q[quality : audit et lint]
    D --> BT[Tests unitaires backend]
    D --> FT[Tests unitaires frontend]
    D --> B[Build du frontend]
    B --> E[E2E : Chrome, Firefox, Edge]
    Q --> OK{Tout a réussi ?}
    BT --> OK
    FT --> OK
    E --> OK
    OK -->|Non| X[Arrêt]
    OK -->|Oui, pull request| F[Fin, pas de déploiement]
    OK -->|Oui, push sur main| S[Staging]
    OK -->|Oui, manuel sur main| P[Production]
```

| Job | Attend | Rôle |
|---|---|---|
| `quality` | – | Audit et lint du backend et du frontend, soit 4 jobs en parallèle |
| `backend-test` | – | Jest, rapport de couverture gardé comme artefact |
| `frontend-test` | – | Vitest |
| `build` | – | Construit `dist/`, réutilisé par les E2E et le déploiement |
| `e2e` | `build` | Cypress sur 3 navigateurs en parallèle, captures et logs gardés en cas d'échec |
| `deploy-staging` | Tous les autres | Port 3001, après un push sur `main` |
| `deploy-production` | Tous les autres | Port 3000, lancé à la main depuis `main` |

Pour gagner du temps, les jobs indépendants tournent en parallèle et le frontend n'est construit qu'une fois. Les paquets npm, Cypress et MongoDB sont mis en cache.

### j.4 Étapes du déploiement

Les deux déploiements utilisent le script `.github/scripts/deploy.sh`, sur le serveur :

1. Vérifier que le `.env` et les clés JWT du serveur existent. Le script s'arrête si la clé est encore celle du dépôt, qui est publique.
2. Copier `backend/` et `dist/`, sans toucher au `.env` ni aux clés.
3. Installer les dépendances de production.
4. Relancer l'application avec pm2.
5. Tester la page d'accueil et une connexion avec un compte inconnu. Une réponse `400` montre que l'API et la base fonctionnent. Sinon, le job échoue et affiche les logs.

Si le déploiement échoue, il n'y a pas de retour automatique à l'ancienne version.

### j.5 Exécution sur GitHub Actions

![Exécution du workflow sur la PR #49](img/rapport/github-actions.png)

[Cette exécution](https://github.com/FeelTheAura/TodoApp/actions/runs/51307224314) du 23.12 a duré 3 min 42.

| Job | Résultat | Durée |
|---|---|---|
| Audit backend / frontend | ✅ / ✅ | 15 s / 6 s |
| Lint backend / frontend | ✅ / ✅ | 12 s / 1 min 05 |
| Tests unitaires backend / frontend | ✅ 31 / ✅ 15 | 25 s / 52 s |
| Build frontend | ✅ | 53 s |
| E2E Chrome / Firefox / Edge | ✅ / ✅ / ✅ | 1 min 25 / 2 min 00 / 2 min 28 |
| Staging et production | Ignorés | – |

### j.6 Rapports de déploiement

| Environnement | Adresse prévue | Statut au 23.12 |
|---|---|---|
| Staging | `http://172.26.1.37:3001` | Pas encore déployé par le workflow |
| Production | `http://172.26.1.37:3000` | Pas encore déployé par le workflow |

Les deux jobs ont été ignorés, ce qui est normal pour une pull request. Le runner du serveur est connecté à GitHub, mais le script de déploiement n'a pas encore tourné dans le workflow : on ne peut donc pas dire qu'il marche.

> **À COMPLÉTER** après la fusion de la PR #49 : date, résultat et capture du déploiement staging, puis production.

### j.7 État par rapport au cahier des charges

| Demande | État |
|---|---|
| Déploiement de test à chaque push sur `main` | 🟡 Écrit, pas encore exécuté |
| Déploiement de production manuel | 🟡 Écrit, pas encore exécuté |
| Audit, lint et tests sur 3 navigateurs | ✅ |
| Jobs en parallèle et cache | ✅ |
| Serveur dédié | 🟡 Runner connecté |
| Optionnel : conflits de PR, triage des issues, Codecov, badges | ⬜ |

---

## k. Usage de l'IA dans ce projet

Le cahier des charges fixe le niveau 1 : pas d'IA, sauf demande explicite à l'enseignant.

> **À COMPLÉTER** : autorisation de l'enseignant (oui / non, date, contexte autorisé).

Outil utilisé par Latif : **Claude Code** (Anthropic).

| Date | Usage |
|---|---|
| 30.11 | Explications pour corriger B03, B05 et B12, idées de noms de commits et de branches |
| 01.12 | Mise à jour du rapport de bugs |
| 17.12 et 21.12 | Écriture des tests unitaires backend et frontend à partir du plan de test, analyse des échecs |
| 21.12 | Ajout des 10 bugs trouvés, correction des tests PR-U07 et PR-U08 |
| 21.12 | Écriture des corrections B05 (deuxième version), B11, B14, B15, B21, B22 et B23 |
| 22.12 | CI/CD : analyse du cahier des charges, proposition de workflows et de mises à jour de dépendances, documentation, aide aux commandes sur le serveur |
| 23.12 | Campagne finale, mesures, captures, découverte de B26 à B28, rédaction de ce rapport |

> **À COMPLÉTER** : usage de l'IA par David (plan de test, tests E2E, corrections, workflow CI/CD), ou « aucun ».

---

## l. Conclusion

Au départ, 20 tests sur 46 passaient. Ils passent tous aujourd'hui, et 24 bugs sur 25 sont corrigés.

Les tests unitaires ont trouvé 10 bugs que nous n'avions pas vus à la main, dont 4 critiques. L'un d'eux faisait planter le serveur dès qu'un utilisateur supprimait son compte. Ils ont aussi montré qu'une de nos corrections, celle du NPA, était mauvaise.

Ces tests sont arrivés trop tard. Écrits plus tôt, ils auraient révélé les bugs critiques avant que nous corrigions des bugs P2 et P3. Il nous a aussi manqué une relecture à deux des corrections, et des tests E2E sur les cas d'erreur.

### Bilan personnel de Latif

Avant ce projet, je ne savais pas faire de tests unitaires. J'ai appris à en faire avec Jest pour le backend et Vitest pour le frontend. J'ai aussi appris comment fonctionne un workflow CI/CD.

### Bilan personnel de David

J'avais déjà utilisé Cypress avant ce projet, et j'ai pu approfondir mes connaissances en écrivant les tests E2E. J'ai aussi appris beaucoup de choses sur les workflows CI/CD.
