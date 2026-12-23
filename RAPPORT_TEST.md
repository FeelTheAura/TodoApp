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

Nous l'avons reçue avec des bugs. Il fallait d'abord la tester à la main et classer ce qu'on trouvait, puis écrire une stratégie et des plans de test. Après ça, nous avons écrit des tests automatisés qui devaient échouer sur ces mêmes bugs, puis corrigé le code.

La deuxième partie du projet est la CI/CD : un workflow GitHub Actions qui contrôle le code, lance les tests et déploie l'application (voir [chapitre j](#j-cicd)).

| Partie          | Technologies       |
| --------------- | ------------------ |
| Frontend        | Vue 3, Vite, Pinia |
| Backend         | Node.js, Express   |
| Base de données | MongoDB            |

Le résultat, comparé au code de départ :

|                          | Départ  | 23.12.2026                                |
| ------------------------ | ------- | ----------------------------------------- |
| Tests unitaires réussis  | 20 / 46 | 46 / 46                                   |
| Scénarios E2E réussis    | 0 / 3   | 3 / 3 sur Chrome, Firefox et Edge (en CI) |
| Bugs du rapport corrigés | 0 / 25  | 24 / 25                                   |

Le 23.12, pendant la campagne finale, nous avons encore trouvé trois défauts, qui ne sont pas corrigés. Le plus grave (B26) est critique : après la déconnexion, l'ancien jeton permet toujours de lire, modifier et supprimer le compte. Les deux autres sont mineurs : un débordement de 8 px sur mobile (B27) et des fautes sur la page de login (B28).

---

## b. Planification initiale

La planification est sur GitHub Project : [Test](https://github.com/orgs/FeelTheAura/projects/1) et [DevOps](https://github.com/orgs/FeelTheAura/projects/4).

---

## c. Tests manuels et classification des bugs

### c.1 Tests manuels effectués

Le 19.11.2026, nous avons utilisé l'application comme n'importe quel utilisateur, en passant par les six fonctionnalités demandées.

| Fonctionnalité         | Bugs relevés (voir c.3) |
| ---------------------- | ----------------------- |
| Création de compte     | B09                     |
| Login                  | B13                     |
| Gestion des todos      | B08, B12                |
| Modification du profil | B03, B05, B06, B10, B11 |
| Logout                 | B01, B02                |
| Mode clair / sombre    | B07                     |

Cela a donné 12 bugs. B04 s'est ajouté le 03.12.

### c.2 Échelle de classification

| Gravité  | Signification                                           |
| -------- | ------------------------------------------------------- |
| Critique | Sécurité, perte de données ou application indisponible  |
| Majeure  | Une fonction ne marche pas ou donne un mauvais résultat |
| Mineure  | Affichage, texte ou confort                             |

| Priorité | Signification                     |
| -------- | --------------------------------- |
| P0       | À corriger immédiatement          |
| P1       | Haute : à corriger avant le reste |
| P2       | Moyenne                           |
| P3       | Basse                             |

### c.3 Liste des bugs

| N°  | Gravité  | Priorité | Bug                                                                        | Responsable  | Corrigé |
| --- | -------- | -------- | -------------------------------------------------------------------------- | ------------ | ------- |
| B01 | Critique | P0       | Les tâches restent modifiables après la déconnexion                        | David        | Oui     |
| B02 | Majeure  | P1       | La page des tâches reste affichée après la déconnexion                     | David        | Oui     |
| B03 | Majeure  | P1       | Pas de confirmation avant la suppression du compte                         | Latif        | Oui     |
| B04 | Majeure  | P1       | Les tâches restent en base quand le compte est supprimé                    | David        | Oui     |
| B05 | Majeure  | P2       | Le champ « NPA » accepte des lettres                                       | Latif        | Oui     |
| B06 | Mineure  | P2       | Pas de message après un clic sur « Modifier » dans le profil               | Latif        | Oui     |
| B07 | Mineure  | P2       | « Aucune tâche » ne s'adapte pas au thème clair / sombre                   | David        | Oui     |
| B08 | Mineure  | P2       | Un texte de tâche trop long dépasse de l'écran                             | David        | Oui     |
| B09 | Mineure  | P3       | Le message du mot de passe annonce 5 caractères au lieu de 8               | David        | Oui     |
| B10 | Mineure  | P3       | « Mon Profile » au lieu de « Mon profil »                                  | David        | Oui     |
| B11 | Mineure  | P3       | Le champ « Lieu » accepte des chiffres                                     | Latif        | Oui     |
| B12 | Mineure  | P3       | Les bordures latérales ne couvrent pas toute la page                       | Latif        | Oui     |
| B13 | Majeure  | P3       | Le lien « Mot de passe oublié » ne fonctionne pas                          | Ne pas faire | Non     |
| B14 | Mineure  | P3       | Faute « exist déjà! » dans le message d'inscription                        | Latif        | Oui     |
| B15 | Majeure  | P1       | Le message de connexion révèle si un compte existe                         | Latif        | Oui     |
| B16 | Critique | P0       | On peut cocher ou supprimer les tâches d'un autre utilisateur              | David        | Oui     |
| B17 | Critique | P0       | Via l'API, on peut changer le texte ou le propriétaire d'une tâche         | David        | Oui     |
| B18 | Majeure  | P2       | Ajout d'une tâche sans connexion : le serveur ne répond jamais             | David        | Oui     |
| B19 | Majeure  | P2       | Modification avec un identifiant invalide : le serveur ne répond jamais    | David        | Oui     |
| B20 | Majeure  | P2       | Modifier une tâche inexistante est signalé comme réussi                    | David        | Oui     |
| B21 | Critique | P0       | Via l'API, on peut changer l'email et le mot de passe, enregistré en clair | Latif        | Oui     |
| B22 | Majeure  | P2       | Routes du profil sans connexion : le serveur ne répond jamais              | Latif        | Oui     |
| B23 | Critique | P0       | La suppression d'un compte fait planter le serveur                         | Latif        | Oui     |
| B24 | Mineure  | P3       | Faute « Déconnection » dans le menu                                        | David        | Oui     |
| B25 | Mineure  | P3       | Après suppression du compte, on arrive sur l'inscription au lieu du login  | David        | Oui     |

B01 à B13 viennent des tests manuels et de l'utilisation de l'application. Les tests unitaires ont ensuite révélé B14 à B23 (21.12), et B24 et B25 ont été ajoutés le 23.12.

|           | P0    | P1    | P2    | P3    | Total  |
| --------- | ----- | ----- | ----- | ----- | ------ |
| Critique  | 5     | –     | –     | –     | **5**  |
| Majeure   | –     | 4     | 5     | 1     | **10** |
| Mineure   | –     | –     | 3     | 7     | **10** |
| **Total** | **5** | **4** | **8** | **8** | **25** |

## d. Stratégie et plans de tests

### d.1 Objectifs

Nous voulons surtout vérifier que les bugs relevés sont corrigés, P0 et P1 d'abord, et qu'ils ne reviennent pas. Les tests unitaires et E2E couvrent les cinq fonctionnalités principales. On doit pouvoir tout lancer en local et en CI.

Pour chaque bug, on écrit d'abord un test qui échoue. On corrige, et le test doit alors passer.

### d.2 Périmètre

**Dans le périmètre**

- API : `/api/user`, `/api/auth`, `/api/todo`.
- Pages `/register`, `/login`, `/`, `/profile`, menu, gardes de navigation, stores Pinia.
- Affichage sur ordinateur (1440 px) et sur mobile (375 px).

**Hors périmètre**

- Tests de charge et de performance.
- Pages `/about` et 404. _Écart : le cahier des charges demande de tester la navigation vers « À propos »._
- Anciens navigateurs.
- Infrastructure de production.
- Audit d'accessibilité.

### d.3 Types de tests et outils

| Type              | Outils                                 | Ce qu'on teste                                 |
| ----------------- | -------------------------------------- | ---------------------------------------------- |
| Unitaire backend  | Jest, Supertest, mongodb-memory-server | Routes, codes HTTP, jeton, droits, validations |
| Unitaire frontend | Vitest, @vue/test-utils, jsdom         | Composants, stores, gardes de navigation       |
| E2E               | Cypress                                | Parcours complets avec le vrai backend         |
| Manuel            | Navigateur                             | Thème, débordement, bordures                   |

### d.4 Environnements

| Environnement     | Objectif                   | Contenu                                        | Accès                     | État              |
| ----------------- | -------------------------- | ---------------------------------------------- | ------------------------- | ----------------- |
| Local             | Développer et tester       | Backend, MongoDB en mémoire, `vite`            | Chaque développeur        | En place          |
| CI                | Tester chaque pull request | Jest, Vitest, Cypress sur 3 navigateurs        | Équipe, sur GitHub        | En place (PR #49) |
| Recette (staging) | Valider avant livraison    | Build de production, base définie par `DB_URL` | Réseau interne, port 3001 | En place          |

### d.5 Configuration

| Élément         | Configuration                                                                       |
| --------------- | ----------------------------------------------------------------------------------- |
| Serveur         | Node.js 20 ou plus, backend sur le port 3000                                        |
| Base de données | `mongodb-memory-server`, vidée avant chaque test Jest                               |
| Navigateurs     | Electron en local, Chrome 159, Firefox 162 et Edge 159 en CI                        |
| Déploiement     | `npm run build` crée `dist/`. Cypress teste ce build avec `vite preview`, port 4173 |

### d.6 Risques

| Risque                                                    | Impact | État au 23.12                                   |
| --------------------------------------------------------- | ------ | ----------------------------------------------- |
| Jeton encore valable après la déconnexion                 | Élevé  | Réglé pour les tâches, pas pour le profil (B26) |
| Tâches accessibles sans jeton ou par un autre utilisateur | Élevé  | Réglé (B01, B16)                                |
| Champs modifiables sans filtrage                          | Élevé  | Réglé (B17, B21)                                |
| Clé privée JWT présente dans un dépôt public              | Élevé  | Ouvert : la sortir du dépôt et la régénérer     |
| Tâches orphelines après la suppression d'un compte        | Moyen  | Réglé (B04)                                     |
| Routes qui ne répondent jamais                            | Moyen  | Réglé (B18, B19, B22)                           |
| Tests E2E instables                                       | Moyen  | Ouvert : E2E-01 (voir [g.3](#g3-tests-e2e))     |
| Base en mémoire vidée au redémarrage                      | Faible | Les tests créent leurs données                  |

### d.7 Versions communes

| Élément                           | Version          | Élément                  | Version        |
| --------------------------------- | ---------------- | ------------------------ | -------------- |
| Application (backend et frontend) | 1.0.0            | Vue                      | 3.5.12         |
| Node.js (local / CI)              | 24.9.0 / 22.24.0 | Vue Router               | 4.4.5          |
| Express                           | 4.21.1           | Pinia                    | 2.2.4          |
| Mongoose                          | 8.7.2            | vee-validate / yup       | 4.14.4 / 1.4.0 |
| Jest / Supertest                  | 29.7.0 / 7.0.0   | Vite                     | 5.4.10         |
| mongodb-memory-server             | 10.1.2           | Vitest / @vue/test-utils | 2.1.3 / 2.4.6  |
| jsonwebtoken / cookie-parser      | 9.0.2 / 1.4.7    | Cypress                  | 13.15.0        |

Ce sont les versions du commit testé, `d0cee65`. La PR #49, fusionnée ensuite, a mis à jour certaines dépendances, dont Cypress 16.4.0, Mongoose 9.13.6 et Vue 3.5.46.

### d.8 Données de test communes

| Compte        | Email           | Mot de passe  | Tâches             |
| ------------- | --------------- | ------------- | ------------------ |
| Utilisateur A | `alice@test.ch` | `Password123` | 3, dont 1 terminée |
| Utilisateur B | `bob@test.ch`   | `Password123` | 1                  |

Les tests E2E créent un nouveau compte à chaque lancement (`e2e-<date>@test.ch`).

### Lecture des plans

Chaque plan contient son rapport de test : la colonne « Départ » donne le résultat sur le code fourni, la colonne « 23.12 » le résultat final.

- Réussi ou Échoué : résultat du test automatisé. « 2/3 » veut dire 2 tests réussis sur 3
- Partiel : un test automatisé couvre seulement une partie du cas
- Vérifié par script : contrôlé dans Chrome 159, mais sans test dans le dépôt
- Pas testé : aucun test

### d.9 Plan 1 : Création du profil (sign up)

- Périmètre : page `/register`, `ProfileSignup.vue`, `POST /api/user/add`, validation des champs, redirection vers `/login`.
- Hors périmètre : email de confirmation, complexité du mot de passe.
- Versions : voir d.7.
- Données : `nouveau@test.ch`, `pas-un-email`, `alice@test.ch` (déjà utilisé), mots de passe de 7 et 8 caractères.

**Tests unitaires**

| ID     | Test                                       | Résultat attendu                                | Départ | 23.12  |
| ------ | ------------------------------------------ | ----------------------------------------------- | ------ | ------ |
| SU-U01 | API : créer un compte valide               | `200`, sans mot de passe dans la réponse        | Réussi | Réussi |
| SU-U02 | API : email déjà utilisé                   | `400`, « Un compte avec cet email existe déjà » | Échoué | Réussi |
| SU-U03 | API : mot de passe en base                 | Haché                                           | Réussi | Réussi |
| SU-U04 | Mot de passe de 7 caractères               | Message « au moins 8 caractères »               | Échoué | Réussi |
| SU-U05 | Mot de passe de 8 caractères               | Pas d'erreur                                    | Réussi | Réussi |
| SU-U06 | Confirmation différente                    | Message d'erreur                                | Réussi | Réussi |
| SU-U07 | Mauvais email, puis champs vides (2 tests) | Un message pour chaque cas                      | Réussi | Réussi |

**Tests E2E**

| ID     | Test                                 | Résultat attendu                              | 23.12                   |
| ------ | ------------------------------------ | --------------------------------------------- | ----------------------- |
| SU-E01 | Inscription valide                   | Redirection vers `/login`, connexion possible | Réussi (E2E-01, 02, 03) |
| SU-E02 | Email déjà utilisé                   | Message d'erreur, on reste sur `/register`    | Pas testé               |
| SU-E03 | Ouvrir `/register` en étant connecté | Redirection vers `/`                          | Pas testé               |

Bilan : tests unitaires de 6/8 à 8/8, E2E 1/3 automatisé.

### d.10 Plan 2 : Authentification (login / logout)

- Périmètre : page `/login`, `ProfileLogin.vue`, `POST /api/auth`, cookie `token`, déconnexion, gardes, lien « Mot de passe oublié ».
- Hors périmètre : connexion Google, double authentification, verrouillage après plusieurs échecs.
- Versions : voir d.7.
- Données : utilisateur A, mot de passe faux `Faux1234`, email inconnu `inconnu@test.ch`.

**Tests unitaires**

| ID       | Test                                                                    | Résultat attendu                           | Départ       | 23.12        |
| -------- | ----------------------------------------------------------------------- | ------------------------------------------ | ------------ | ------------ |
| AUTH-U01 | API : connexion valide                                                  | `200`, cookie `token`, pas de mot de passe | Réussi       | Réussi       |
| AUTH-U02 | API : mauvais mot de passe, puis email inconnu                          | `400` et même message                      | Échoué       | Réussi       |
| AUTH-U03 | API : lire, modifier, supprimer une tâche avec l'ancien jeton (3 tests) | `401`, rien ne change                      | Échoué (0/3) | Réussi (3/3) |
| AUTH-U04 | Garde : `/` et `/profile` sans utilisateur                              | Redirection vers `/login`                  | Réussi       | Réussi       |
| AUTH-U05 | Store après `logout()`                                                  | Utilisateur effacé                         | Réussi       | Réussi       |

**Tests E2E**

| ID       | Test                                 | Résultat attendu                        | 23.12                                                      |
| -------- | ------------------------------------ | --------------------------------------- | ---------------------------------------------------------- |
| AUTH-E01 | Connexion avec un compte valide      | Arrivée sur `/`                         | Réussi (E2E-01, 02, 03)                                    |
| AUTH-E02 | Déconnexion, puis Précédent, puis F5 | Aucune tâche visible                    | Partiel : E2E-01, 02 (Précédent et F5 vérifiés par script) |
| AUTH-E03 | Mauvais mot de passe                 | Message d'erreur, on reste sur `/login` | Partiel : E2E-03 (avec un compte supprimé)                 |
| AUTH-E04 | « Mot de passe oublié »              | Page de réinitialisation                | Pas testé : fonction absente (B13)                         |

Bilan : tests unitaires de 3/7 à 7/7, E2E 1/4 automatisé et 2/4 en partie.

### d.11 Plan 3 : Gestion du profil

- Périmètre : page `/profile`, `ProfileEdit.vue`, `GET /api/user`, `PATCH /api/user/edit`, `DELETE /api/user/delete`.
- Hors périmètre : changement d'email et de mot de passe, photo de profil.
- Versions : voir d.7.
- Données : NPA `1028`, `abc`, `10a0` ; lieux `Saint-Prex`, `Préverenges2` ; nom `Alice Martin`.

**Tests unitaires**

| ID     | Test                                                 | Résultat attendu                                      | Départ       | 23.12        |
| ------ | ---------------------------------------------------- | ----------------------------------------------------- | ------------ | ------------ |
| PR-U01 | API : modification valide                            | `200`, valeurs en base                                | Réussi       | Réussi       |
| PR-U02 | API : NPA `abc`, puis `10a0` (2 tests)               | `400`, rien d'enregistré                              | Réussi       | Réussi       |
| PR-U03 | API : lieu `Préverenges2`                            | `400`, rien d'enregistré                              | Échoué       | Réussi       |
| PR-U04 | API : envoyer `email`, `password` ou `_id` (3 tests) | Champs ignorés                                        | Échoué (1/3) | Réussi (3/3) |
| PR-U05 | API : `GET`, `PATCH`, `DELETE` sans jeton (3 tests)  | `401`                                                 | Échoué (0/3) | Réussi (3/3) |
| PR-U06 | API : supprimer le compte de A                       | Compte et tâches de A supprimés, tâches de B intactes | Échoué       | Réussi       |
| PR-U07 | NPA `10a0`, puis lieu `Préverenges2` (2 tests)       | Message sous le champ, rien n'est envoyé              | Échoué (0/2) | Réussi (2/2) |
| PR-U08 | « Modifier » avec des données valides                | Message de succès                                     | Échoué       | Réussi       |
| PR-U09 | Titre de la page et menu (2 tests)                   | « Mon profil »                                        | Échoué (0/2) | Réussi (2/2) |

**Tests E2E**

| ID     | Test                               | Résultat attendu                      | 23.12                                  |
| ------ | ---------------------------------- | ------------------------------------- | -------------------------------------- |
| PR-E01 | Modifier le profil, puis recharger | Message de succès, valeurs conservées | Partiel : E2E-01 (message non vérifié) |
| PR-E02 | Supprimer le compte, puis Annuler  | Compte conservé                       | Vérifié par script : OK                |
| PR-E03 | Supprimer le compte et confirmer   | Retour au login, connexion impossible | Réussi (E2E-03)                        |

Bilan : tests unitaires de 4/16 à 16/16, E2E 1/3 automatisé et 1/3 en partie.

### d.12 Plan 4 : Ajout d'un Todo

- Périmètre : `TodoAdd.vue`, `POST /api/todo/add`, affichage dans la liste.
- Hors périmètre : échéances, catégories, pièces jointes.
- Versions : voir d.7.
- Données : `Lancer des tomates sur Latif`, texte vide, 300 caractères avec et sans espaces, `<b>test</b>`.

**Tests unitaires**

| ID     | Test                                   | Résultat attendu                   | Départ | 23.12  |
| ------ | -------------------------------------- | ---------------------------------- | ------ | ------ |
| AJ-U01 | API : ajout avec un jeton valide       | `200`, tâche en base, non terminée | Réussi | Réussi |
| AJ-U02 | API : ajout sans jeton                 | `401`, rien n'est créé             | Échoué | Réussi |
| AJ-U03 | API : texte vide                       | `400`, rien n'est créé             | Réussi | Réussi |
| AJ-U04 | API : `user_id` d'un autre utilisateur | Ignoré                             | Réussi | Réussi |
| AJ-U05 | Formulaire vide                        | « Vous devez renseigner ce champ » | Réussi | Réussi |
| AJ-U06 | Après un ajout réussi                  | Le champ est vidé                  | Réussi | Réussi |

**Tests E2E**

| ID     | Test                                   | Résultat attendu             | 23.12                                                               |
| ------ | -------------------------------------- | ---------------------------- | ------------------------------------------------------------------- |
| AJ-E01 | Ajouter une tâche                      | Elle apparaît sans recharger | Réussi (E2E-02, 03)                                                 |
| AJ-E02 | 300 caractères, en 1440 px puis 375 px | Pas de défilement horizontal | Vérifié par script : OK en 1440 px, dépasse de 8 px en 375 px (B27) |
| AJ-E03 | Ajouter `<b>test</b>`                  | Affiché tel quel             | Vérifié par script : OK                                             |

Bilan : tests unitaires de 5/6 à 6/6, E2E 1/3 automatisé.

### d.13 Plan 5 : Gestion des Todo

- Périmètre : `TodoList.vue`, `GET /api/todo`, `PATCH` et `POST /api/todo/:id`, cocher, supprimer, liste vide, thèmes.
- Hors périmètre : modification du texte, tri, filtres, partage.
- Versions : voir d.7.
- Données : utilisateurs A et B, un compte sans tâche, un compte avec 20 tâches, id inexistant `000000000000000000000000`, id invalide `abc`.

**Tests unitaires**

| ID     | Test                                         | Résultat attendu        | Départ       | 23.12        |
| ------ | -------------------------------------------- | ----------------------- | ------------ | ------------ |
| GT-U01 | API : modifier sans jeton                    | `401`, tâche inchangée  | Échoué       | Réussi       |
| GT-U02 | API : supprimer sans jeton                   | `401`, tâche conservée  | Échoué       | Réussi       |
| GT-U03 | API : B modifie une tâche de A               | `403`, tâche inchangée  | Échoué       | Réussi       |
| GT-U04 | API : B supprime une tâche de A              | `403`, tâche conservée  | Échoué       | Réussi       |
| GT-U05 | API : envoyer `user_id` ou `text`            | Seul `completed` change | Échoué       | Réussi       |
| GT-U06 | API : lire les tâches de A                   | Seulement celles de A   | Réussi       | Réussi       |
| GT-U07 | API : id invalide, puis inexistant (2 tests) | `400`, puis `404`       | Échoué (0/2) | Réussi (2/2) |
| GT-U08 | Liste vide                                   | « Aucune tâche »        | Réussi       | Réussi       |

**Tests E2E et manuels**

| ID     | Test                                      | Résultat attendu                | 23.12                   |
| ------ | ----------------------------------------- | ------------------------------- | ----------------------- |
| GT-E01 | Cocher une tâche, puis recharger          | Elle reste cochée               | Réussi (E2E-02)         |
| GT-E02 | Supprimer une tâche, puis recharger       | Elle ne revient pas             | Réussi (E2E-02)         |
| GT-E03 | Parcours complet                          | Aucune erreur                   | Réussi (E2E-02)         |
| GT-M01 | « Aucune tâche » en thème clair et sombre | Lisible dans les deux           | Vérifié par script : OK |
| GT-M02 | 20 tâches, défiler jusqu'en bas           | Le fond couvre toute la hauteur | Vérifié par script : OK |

Bilan : tests unitaires de 2/9 à 9/9, E2E 3/3 automatisés.

---

## e. Description des tests backend effectués

Les tests backend sont écrits avec Jest. Supertest envoie de vraies requêtes HTTP aux routes, et la base MongoDB tourne en mémoire. Comme elle est vidée avant chaque test, aucun test ne dépend d'un autre.

Chaque fichier crée une petite application Express avec seulement les routes à tester, ce qui évite de démarrer le serveur complet.

| Route testée     | Fichier                          | Tests  | Ce qui est vérifié                                      |
| ---------------- | -------------------------------- | ------ | ------------------------------------------------------- |
| Authentification | `backend/tests/auth.test.js`     | 5      | Connexion, messages d'erreur, ancien jeton refusé       |
| Utilisateurs     | `backend/tests/signup.test.js`   | 3      | Création de compte, email en double, mot de passe haché |
| Utilisateurs     | `backend/tests/profile.test.js`  | 11     | Modification, validation, champs protégés, suppression  |
| Todo             | `backend/tests/todo-add.test.js` | 4      | Ajout, texte vide, propriétaire                         |
| Todo             | `backend/tests/todo.test.js`     | 8      | Droits, champs modifiables, identifiants invalides      |
| **Total**        |                                  | **31** |                                                         |

Un bon code HTTP ne suffit pas : le serveur peut répondre `403` et modifier la tâche quand même. GT-U03 vérifie donc la réponse, puis relit la tâche en base. Les autres tests qui modifient des données font pareil.

Le frontend a aussi ses tests unitaires, dans quatre fichiers :

| Fichier (`frontend/src/`)                    | Tests  | Ce qui est vérifié                            |
| -------------------------------------------- | ------ | --------------------------------------------- |
| `components/__tests__/ProfileSignup.spec.ts` | 5      | Messages du formulaire d'inscription          |
| `components/__tests__/ProfileEdit.spec.ts`   | 5      | Validation, message de succès, « Mon profil » |
| `components/__tests__/Todo.spec.ts`          | 3      | Ajout, liste vide                             |
| `shared/__tests__/auth.spec.ts`              | 2      | Garde de navigation, déconnexion              |
| **Total**                                    | **15** |                                               |

Pour lancer les tests :

```sh
cd backend && npm run test:ci        # backend, avec la couverture
cd frontend && npx vitest run        # frontend
```

---

## f. Description des tests E2E effectués

Cypress pilote un vrai navigateur, relié au vrai backend. Il y a trois scénarios :

| ID     | Scénario              | Étapes principales                                                              | Fichier (`frontend/cypress/e2e/`) |
| ------ | --------------------- | ------------------------------------------------------------------------------- | --------------------------------- |
| E2E-01 | Compte et profil      | Inscription, login, modification du profil, rechargement, logout                | `01-compte-profil.cy.ts`          |
| E2E-02 | Todos                 | Inscription, login, ajouter, cocher, supprimer une tâche, logout                | `02-todo.cy.ts`                   |
| E2E-03 | Suppression du compte | Inscription, login, ajout d'une tâche, suppression confirmée, connexion refusée | `03-suppression-compte.cy.ts`     |

Ce que ces scénarios couvrent, par rapport au cahier des charges :

| Fonctionnalité                             | Cas valide                      | Cas d'erreur                        |
| ------------------------------------------ | ------------------------------- | ----------------------------------- |
| Sign up                                    | Testé                           | Pas testé                           |
| Login / logout                             | Testé                           | Partiel : compte supprimé seulement |
| Gestion du profil                          | Testé                           | Pas testé                           |
| Ajout d'un todo                            | Testé                           | Pas testé                           |
| Gestion des todos                          | Testé                           | Pas testé                           |
| Navigation (todos, profil)                 | Partiel : pendant les scénarios | Pas testé                           |
| Navigation (à propos, mode clair / sombre) | Pas testé                       | Pas testé                           |

Sur les 16 tests E2E prévus dans les plans, 7 sont automatisés, 3 le sont en partie et 6 manquent. Les cas d'erreur sont donc surtout couverts par les tests unitaires.

Pour les lancer :

```sh
cd backend && npm start                                       # terminal 1
cd frontend && npm run build-only && npm run test:e2e         # terminal 2
```

---

## g. Résultats de la campagne de test

### g.1 Tests unitaires

| Campagne            | Version   | Backend | Frontend | Total       |
| ------------------- | --------- | ------- | -------- | ----------- |
| 1. Code de départ   | `547bfe6` | 11 / 31 | 9 / 15   | **20 / 46** |
| 2. Le 21.12 au soir | `168d380` | 23 / 31 | 15 / 15  | **38 / 46** |
| 3. Le 23.12         | `d0cee65` | 31 / 31 | 15 / 15  | **46 / 46** |

Les 26 échecs de la première campagne étaient attendus : les tests font ressortir les bugs connus, et 10 nouveaux au passage. Le 21.12 au soir, il restait 8 échecs, sur AUTH-U03, GT-U03, GT-U04, GT-U05 et GT-U07. Il n'y en a plus aucun le 23.12, et la CI donne aussi 46 / 46 après la fusion de la PR #49.

### g.2 Les tests font-ils ressortir les bugs ?

| Détection sur le code de départ                              | Bugs                                         | Nombre |
| ------------------------------------------------------------ | -------------------------------------------- | ------ |
| Par un test unitaire qui échoue                              | B01, B04, B05, B06, B09, B10, B11, B14 à B23 | 17     |
| Par un test E2E qui échoue                                   | B02, B24                                     | 2      |
| Par un contrôle visuel dans le navigateur                    | B07, B08, B12                                | 3      |
| Étape E2E-03 écrite, mais non atteinte sur le code de départ | B03, B25                                     | 2      |
| Aucun test                                                   | B13                                          | 1      |

Pour B02, le scénario E2E-02 s'arrêtait d'abord sur la faute « Déconnection » (B24). En acceptant cette faute, il échoue bien parce que la page reste sur `/` au lieu d'aller sur `/login`.

### g.3 Tests E2E

| Version             | Navigateur   | Cypress | Lieu                                                                  | Résultat              |
| ------------------- | ------------ | ------- | --------------------------------------------------------------------- | --------------------- |
| Départ (`359fbea`)  | Electron 118 | 13.15.0 | Local                                                                 | **0 / 3**             |
| `main` (`d0cee65`)  | Electron 118 | 13.15.0 | Local                                                                 | **3 / 3**             |
| `main` (`d0cee65`)  | Chrome 159   | 16.4.0  | Local                                                                 | 2 / 3 (E2E-01 échoue) |
| `main` (`d0cee65`)  | Firefox 162  | 16.4.0  | Local                                                                 | 2 / 3 (E2E-01 échoue) |
| `ci/cd` (`95f066e`) | Chrome 159   | 16.4.0  | [CI](https://github.com/FeelTheAura/TodoApp/actions/runs/51307224314) | **3 / 3**             |
| `ci/cd` (`95f066e`) | Firefox 162  | 16.4.0  | CI                                                                    | **3 / 3**             |
| `ci/cd` (`95f066e`) | Edge 159     | 16.4.0  | CI                                                                    | **3 / 3**             |

La branche `ci/cd` contenait tout `main`, plus le workflow et des mises à jour de dépendances. Depuis sa fusion, les E2E ont encore réussi sur les trois navigateurs dans les trois exécutions suivantes sur `main`.

E2E-01 est instable : relancé en local, il n'a réussi que 11 fois sur 14. Il recharge la page juste après « Modifier », parfois avant la fin de l'enregistrement. En attendant le message de succès, il a réussi 12 fois sur 12. Cette ligne n'est pas encore dans le dépôt :

```ts
cy.contains("Profil mis à jour").should("be.visible"); // avant cy.reload()
```

Nous avons aussi eu un problème de version : Cypress 13.15.0 n'arrivait pas à piloter Chrome 159 et Firefox 162. Avec Cypress 16.4.0, installé par la PR #49, ça marche.

### g.4 Contrôles visuels

Nous les avons faits le 23.12 dans Chrome 159, une fois sur le code de départ et une fois sur le code actuel.

| Contrôle                                           | Départ        | 23.12          | Résultat         |
| -------------------------------------------------- | ------------- | -------------- | ---------------- |
| Contraste de « Aucune tâche », thème clair         | 1 (invisible) | 17,74          | OK               |
| Contraste de « Aucune tâche », thème sombre        | 14,68         | 14,68          | OK               |
| Largeur de page avec 300 caractères, écran 1440 px | 2962 px       | 1440 px        | OK               |
| Largeur de page avec 300 caractères, écran 375 px  | 2258 px       | 383 px         | Reste 8 px (B27) |
| Fond / page avec 20 tâches, écran 1440 px          | 900 / 1534 px | 1646 / 1646 px | OK               |
| Fond / page avec 20 tâches, écran 375 px           | 812 / 1902 px | 2206 / 2206 px | OK               |
| Tâches visibles après la déconnexion               | Oui           | Non            | OK               |

### g.5 Couverture du code

Ces chiffres concernent les tests unitaires, sur `d0cee65` :

| Partie                    | Instructions   | Branches    | Fonctions   | Lignes      |
| ------------------------- | -------------- | ----------- | ----------- | ----------- |
| **Backend**               | **87,86 %**    | **79,48 %** | **86,66 %** | **87,86 %** |
| `auth.api.js`             | 100 %          | 100 %       | 100 %       | 100 %       |
| `auth.middleware.js`      | 100 %          | 80 %        | 100 %       | 100 %       |
| `todo.api.js`             | 80,39 %        | 81,25 %     | 100 %       | 80,39 %     |
| `user.api.js`             | 83,07 %        | 71,42 %     | 71,42 %     | 83,07 %     |
| **Frontend**              | **60,86 %**    | **59,18 %** | **23,91 %** | **60,86 %** |
| Composants                | 81,01 %        | 63,15 %     | 25 %        | 81,01 %     |
| Stores                    | 48,35 %        | 60 %        | 23,07 %     | 48,35 %     |
| Gardes                    | 64,28 %        | 100 %       | 50 %        | 64,28 %     |
| Services, vues, `App.vue` | 0 % des lignes | –           | –           | 0 %         |

Le frontend est nettement moins couvert que le backend. Aucun test unitaire ne touche les services, les vues ni `ProfileLogin.vue`. Les E2E en parcourent une partie, mais nous n'avons pas mesuré leur couverture.

Côté backend, `index.js` et `database/index.js` ne sont pas chargés par les tests et ne sont donc pas comptés. Pour mesurer le frontend, il a fallu installer `@vitest/coverage-v8`, qui n'est pas dans `package.json`.

---

## h. Corrections apportées au code

### h.1 Liste des corrections

| Bug | Correction                                                                 | Commit                          | PR       | Vérifié par              |
| --- | -------------------------------------------------------------------------- | ------------------------------- | -------- | ------------------------ |
| B01 | Jeton contrôlé sur toutes les routes des tâches et annulé à la déconnexion | `b412422`                       | #42      | AUTH-U03, GT-U01, GT-U02 |
| B02 | Le lien de déconnexion ne bloque plus la redirection                       | `26a50b9`                       | #41      | E2E-01, E2E-02           |
| B03 | Fenêtre de confirmation                                                    | `263b80a`                       | #26      | E2E-03                   |
| B04 | Tâches supprimées avec `user_id` au lieu de `_id`                          | `3b4c48f`                       | #40      | PR-U06                   |
| B05 | Validation du NPA avec message d'erreur                                    | `7b0569c`, `3ba62bb`, `2dd32a0` | #23, #29 | PR-U07                   |
| B06 | Message « Profil mis à jour »                                              | `f087a07`                       | #25      | PR-U08                   |
| B07 | Couleur du texte selon le thème                                            | `9ad6931`                       | #39      | GT-M01                   |
| B08 | Retour à la ligne des textes longs                                         | `7e5cff5`                       | #38      | AJ-E02                   |
| B09 | Message corrigé : 8 caractères                                             | `bb024fb`                       | #43      | SU-U04                   |
| B10 | « Mon profil »                                                             | `64db505`                       | #37      | PR-U09                   |
| B11 | Chiffres refusés dans le lieu (frontend et backend)                        | `12554b7`                       | #30      | PR-U03, PR-U07           |
| B12 | Fond sur toute la hauteur (`min-h-screen`)                                 | `8a743d5`                       | #22      | GT-M02                   |
| B14 | « existe déjà »                                                            | `8748ff5`                       | #36      | SU-U02                   |
| B15 | Même message pour les deux erreurs de connexion                            | `ac53ba7`                       | #34      | AUTH-U02                 |
| B16 | Contrôle du propriétaire, sinon `403`                                      | `2584207`                       | #44      | GT-U03, GT-U04           |
| B17 | Seul `completed` est modifiable                                            | `3658386`                       | #45      | GT-U05                   |
| B18 | Réponse `401` sans jeton                                                   | `b412422`                       | #42      | AJ-U02                   |
| B19 | Réponse `400` si l'identifiant est invalide                                | `ff9a649`                       | #46      | GT-U07                   |
| B20 | Réponse `404` si la tâche n'existe pas                                     | `79f24f9`                       | #47      | GT-U07                   |
| B21 | Seuls nom, adresse, NPA et lieu sont modifiables                           | `d8b1a92`                       | #32      | PR-U04                   |
| B22 | Réponse `401` sans jeton sur le profil                                     | `1785e97`                       | #35      | PR-U05                   |
| B23 | Cookie effacé avant l'envoi de la réponse                                  | `e184cab`                       | #33      | PR-U06                   |
| B24 | « Déconnexion »                                                            | `6ed3460`                       | #48      | E2E-01, E2E-02           |
| B25 | Retour sur `/login` après la suppression                                   | `ba9bc6c`                       | #48      | E2E-03                   |

B13 n'est pas corrigé. Il faudrait créer toute une fonction, avec l'envoi d'un email et une page de réinitialisation, et nous l'avons laissé hors périmètre.

B05 a demandé deux essais. La première correction supprimait les lettres sans prévenir : « 10a0 » devenait « 100 », un NPA faux mais accepté. C'est le test PR-U07 qui l'a montré. Maintenant, un message d'erreur s'affiche.

### h.2 Ordre des corrections

Le cahier des charges demande de corriger d'abord les priorités hautes, et nous ne l'avons pas toujours fait. B16 et B17, deux P0, n'ont été corrigés que le 23.12, après des bugs P2 et P3. Nous les avons découverts tard, en écrivant les tests, mais ils auraient quand même dû passer devant.

### h.3 Captures

B07 : « Aucune tâche » en thème clair

| Avant                                                                 | Après                                                               |
| --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Avant : le texte est invisible](img/rapport/aucune-tache-avant.png) | ![Après : le texte est lisible](img/rapport/aucune-tache-apres.png) |

B08 : Texte trop long

| Avant                                                                 | Après                                                                  |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Avant : le texte sort de l'écran](img/rapport/texte-long-avant.png) | ![Après : le texte passe à la ligne](img/rapport/texte-long-apres.png) |

B06 et B03 : Message de succès et confirmation de suppression

| B06 : après « Modifier »                                           | B03 : avant la suppression                                           |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| ![Message Profil mis à jour](img/rapport/message-modification.png) | ![Fenêtre de confirmation](img/rapport/confirmation-suppression.png) |

---

## i. Rapport de tests

### i.1 Statut

| Élément                                 | Statut                              |
| --------------------------------------- | ----------------------------------- |
| Tests unitaires                         | 46 / 46 réussis                     |
| Tests E2E en CI (Chrome, Firefox, Edge) | 3 / 3 réussis sur chaque navigateur |
| Bugs du rapport                         | 24 / 25 corrigés, B13 ouvert        |
| Défauts du 23.12                        | 3 ouverts, dont 1 critique (B26)    |

### i.2 Critères de sortie

| Critère                               | Atteint   | Explication                                   |
| ------------------------------------- | --------- | --------------------------------------------- |
| Tous les tests passent en CI          | Oui       | Sur `main`, le 23.12                          |
| P0 et P1 relus par une autre personne | Non       | Aucune relecture enregistrée sur GitHub       |
| Aucun bug P0 ou P1 ouvert             | Non       | B26 est ouvert                                |
| Tests manuels sur Chrome et Firefox   | En partie | Contrôles du 23.12 faits sur Chrome seulement |

### i.3 Conclusion des tests

24 bugs sur 25 sont corrigés, mais deux critères de sortie ne sont pas atteints et un autre ne l'est qu'en partie. L'application a été déployée en production le 23.12 pour valider le workflow, avec B26 encore ouvert. Pour une vraie livraison, il faudrait d'abord régler ce bug et retirer la clé privée du dépôt.

Ce qui reste à faire, par ordre de priorité :

1. Corriger B26 et ajouter un test sur les routes du profil.
2. Sortir la clé JWT du dépôt et la régénérer.
3. Stabiliser E2E-01.
4. Ajouter les E2E manquants : cas d'erreur, « À propos », mode clair / sombre.
5. Corriger les défauts mineurs B27 et B28.

---

## j. CI/CD

Le workflow est dans `.github/workflows/ci-cd.yml`. Il a été fusionné dans `main` le 23.12 avec la PR #49.

### j.1 Actions nécessaires

| Action                  | Backend                                   | Frontend                                  |
| ----------------------- | ----------------------------------------- | ----------------------------------------- |
| Audit                   | `npm audit --omit=dev --audit-level=high` | `npm audit --omit=dev --audit-level=high` |
| Lint                    | `npx eslint .`                            | `npx eslint .`                            |
| Tests unitaires         | `npm run test:ci`                         | `npx vitest run`                          |
| Tests E2E               | –                                         | `npx cypress run --e2e`                   |
| Build                   | Aucun                                     | `npm run build` (types et Vite)           |
| Lancer en développement | `npm start` (port 3000)                   | `npm run dev`                             |
| Lancer en production    | pm2, avec un fichier `.env`               | Servi par le backend depuis `dist/`       |

L'audit ne regarde que les dépendances livrées en production, et bloque à partir du niveau « high ». En CI, on n'utilise pas `npm run lint` pour le frontend, car ce script corrige les fichiers au lieu de signaler les erreurs.

**Différences entre les environnements**

|                 | Développement et CI                  | Staging et production               |
| --------------- | ------------------------------------ | ----------------------------------- |
| Base de données | MongoDB en mémoire, perdue à l'arrêt | MongoDB, adresse dans `DB_URL`      |
| Dépendances     | Toutes                               | `npm ci --omit=dev`                 |
| Processus       | Node                                 | pm2                                 |
| Clés JWT        | Celles du dépôt                      | Propres au serveur                  |
| Port du backend | 3000                                 | 3001 en staging, 3000 en production |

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

Elle a été réécrite le 23.12 (`c8e88d1`), parce que l'application fournie utilise MongoDB. Un runner GitHub est maintenant installé sur le serveur. Comme c'est lui qui contacte GitHub, le workflow n'a plus besoin d'accès SSH.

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

| Job                 | Attend          | Rôle                                                                           |
| ------------------- | --------------- | ------------------------------------------------------------------------------ |
| `quality`           | –               | Audit et lint du backend et du frontend, soit 4 jobs en parallèle              |
| `backend-test`      | –               | Jest, rapport de couverture gardé comme artefact                               |
| `frontend-test`     | –               | Vitest                                                                         |
| `build`             | –               | Construit `dist/`, réutilisé par les E2E et le déploiement                     |
| `e2e`               | `build`         | Cypress sur 3 navigateurs en parallèle, captures et logs gardés en cas d'échec |
| `deploy-staging`    | Tous les autres | Port 3001, après un push sur `main`                                            |
| `deploy-production` | Tous les autres | Port 3000, lancé à la main depuis `main`                                       |

Pour gagner du temps, les jobs indépendants tournent en parallèle et le frontend n'est construit qu'une fois. Les paquets npm, Cypress et MongoDB sont mis en cache.

### j.4 Étapes du déploiement

Les deux déploiements utilisent le script `.github/scripts/deploy.sh`, sur le serveur :

1. Vérifier que le `.env` et les clés JWT du serveur existent. Le script s'arrête si la clé est encore celle du dépôt, qui est publique.
2. Copier `backend/` et `dist/`, sans toucher au `.env` ni aux clés.
3. Installer les dépendances de production.
4. Relancer l'application avec pm2.
5. Tester la page d'accueil et une connexion avec un compte inconnu. Une réponse `400` montre que l'API et la base fonctionnent. Sinon, le job échoue et affiche les logs.

Si le déploiement échoue, il n'y a pas de retour automatique à l'ancienne version.

### j.5 Exécutions sur GitHub Actions

Quatre exécutions ont eu lieu le 23.12, toutes réussies.

| Heure                                                                    | Déclencheur              | Commit    | Déploiement | Durée    |
| ------------------------------------------------------------------------ | ------------------------ | --------- | ----------- | -------- |
| [11:16](https://github.com/FeelTheAura/TodoApp/actions/runs/51307224314) | Pull request #49         | `95f066e` | Aucun       | 3 min 42 |
| [12:11](https://github.com/FeelTheAura/TodoApp/actions/runs/51317831667) | Push sur `main` (fusion) | `dc668b3` | Staging     | 3 min 54 |
| [12:15](https://github.com/FeelTheAura/TodoApp/actions/runs/51318521834) | Push sur `main`          | `4f0b08f` | Staging     | 3 min 15 |
| [12:16](https://github.com/FeelTheAura/TodoApp/actions/runs/51318831938) | Lancement manuel         | `4f0b08f` | Production  | 4 min 50 |

Voici l'exécution qui a déployé la production :

![Exécution du workflow avec le déploiement en production](img/rapport/github-actions-production.png)

Sur une pull request, les deux déploiements sont ignorés :

![Exécution du workflow sur la PR #49](img/rapport/github-actions.png)

Durée des jobs de l'exécution de 12:16 :

| Job                                | Résultat                 | Durée                          |
| ---------------------------------- | ------------------------ | ------------------------------ |
| Audit backend / frontend           | Réussi / Réussi          | 16 s / 8 s                     |
| Lint backend / frontend            | Réussi / Réussi          | 13 s / 39 s                    |
| Tests unitaires backend / frontend | Réussi / Réussi          | 26 s / 1 min 05                |
| Build frontend                     | Réussi                   | 56 s                           |
| E2E Chrome / Firefox / Edge        | Réussi / Réussi / Réussi | 1 min 00 / 2 min 35 / 1 min 23 |
| Déploiement en production          | Réussi                   | 15 s                           |

### j.6 Rapports de déploiement

| Environnement | Adresse                   | Déployé le 23.12 à | Déclencheur      | Statut |
| ------------- | ------------------------- | ------------------ | ---------------- | ------ |
| Staging       | `http://172.26.1.37:3001` | 12:15, puis 12:18  | Push sur `main`  | Réussi |
| Production    | `http://172.26.1.37:3000` | 12:21              | Lancement manuel | Réussi |

Les adresses sont privées : le site ne s'ouvre que depuis le réseau interne.

| Staging (port 3001)                                              | Production (port 3000)                                                 |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Page de login en staging](img/rapport/deploiement-staging.png) | ![Page de login en production](img/rapport/deploiement-production.png) |

Sur le serveur, pm2 montre que les deux applications tournent, sans redémarrage :

![Résultat de pm2 ls](img/rapport/deploiement-pm2.png)

Les deux déploiements fonctionnent : à la fin du script, l'API et la base ont bien répondu. Le site est par contre en HTTP, donc rien n'est chiffré.

### j.7 État par rapport au cahier des charges

| Demande                                                        | État     |
| -------------------------------------------------------------- | -------- |
| Déploiement de test à chaque push sur `main`                   | Fait     |
| Déploiement de production manuel                               | Fait     |
| Audit, lint et tests sur 3 navigateurs                         | Fait     |
| Jobs en parallèle et cache                                     | Fait     |
| Serveur dédié                                                  | Fait     |
| Optionnel : conflits de PR, triage des issues, Codecov, badges | Pas fait |

---

## k. Usage de l'IA dans ce projet

Le cahier des charges fixe le niveau 1 : pas d'IA, sauf demande explicite à l'enseignant.

> **À COMPLÉTER** : autorisation de l'enseignant (oui / non, date, contexte autorisé).

Outil utilisé par Latif : **Claude Code** (Anthropic).

| Date           | Usage                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 30.11          | Explications pour corriger B03, B05 et B12, idées de noms de commits et de branches                                                                 |
| 01.12          | Mise à jour du rapport de bugs                                                                                                                      |
| 17.12 et 21.12 | Écriture des tests unitaires backend et frontend à partir du plan de test, analyse des échecs                                                       |
| 21.12          | Ajout des 10 bugs trouvés, correction des tests PR-U07 et PR-U08                                                                                    |
| 21.12          | Écriture des corrections B05 (deuxième version), B11, B14, B15, B21, B22 et B23                                                                     |
| 22.12          | CI/CD : analyse du cahier des charges, proposition de workflows et de mises à jour de dépendances, documentation, aide aux commandes sur le serveur |
| 23.12          | Campagne finale, mesures, captures, découverte de B26 à B28, rédaction de ce rapport                                                                |

> **À COMPLÉTER** : usage de l'IA par David (plan de test, tests E2E, corrections, workflow CI/CD), ou « aucun ».

---

## l. Conclusion

Au départ, 20 tests sur 46 passaient. Ils passent tous aujourd'hui, et 24 bugs sur 25 sont corrigés.

Les tests unitaires ont trouvé 10 bugs que nous n'avions pas vus à la main, dont 4 critiques. L'un d'eux faisait planter le serveur dès qu'un utilisateur supprimait son compte. Ils ont aussi montré qu'une de nos corrections, celle du NPA, était mauvaise.

Ces tests sont arrivés trop tard. Écrits plus tôt, ils auraient révélé les bugs critiques avant que nous corrigions des bugs P2 et P3. Il nous a aussi manqué une relecture à deux des corrections, et des tests E2E sur les cas d'erreur.

Pour la CI/CD, un push sur `main` suffit maintenant à lancer les tests et à mettre à jour le staging. La production se lance à la main. Les deux tournent sur le serveur.

### Bilan personnel de Latif

Avant ce projet, je ne savais pas faire de tests unitaires. J'ai appris à en faire avec Jest pour le backend et Vitest pour le frontend. J'ai aussi appris comment fonctionne un workflow CI/CD.

### Bilan personnel de David

J'avais déjà utilisé Cypress avant ce projet, et j'ai pu approfondir mes connaissances en écrivant les tests E2E. J'ai aussi appris beaucoup de choses sur les workflows CI/CD.
