# Tests E2E – TodoApp

## Lancer les tests

**Prérequis** : Node.js 20+ et `npm install` fait dans `backend/` et dans `frontend/`.

1. Démarrer le backend :

   ```sh
   npm start
   ```

2. Dans un second terminal, construire le frontend et lancer Cypress :

   ```sh
   npm run build-only
   npm run test:e2e
   ```

## Tests

| ID | Scénario | Étapes | Résultat attendu | Fichier |
|---|---|---|---|---|
| E2E-01 | Création de compte / login / gestion du profil / logout | 1. Créer un compte sur `/register`<br>2. Se connecter sur `/login`<br>3. Ouvrir "Mon profil" depuis le menu<br>4. Modifier nom, adresse, NPA et lieu, cliquer sur "Modifier", recharger la page<br>5. Se déconnecter depuis le menu | 1. Redirection vers `/login`<br>2. Arrivée sur `/`<br>3. Arrivée sur `/profile`, l'email s'affiche<br>4. Les nouvelles valeurs sont conservées<br>5. Redirection vers `/login` | `frontend/cypress/e2e/01-compte-profil.cy.ts` |
| E2E-02 | Login / todo / logout | 0. Préparation : créer un compte sur `/register`<br>1. Se connecter sur `/login`<br>2. Ajouter la tâche "Lancer des tomates sur Latif"<br>3. Cocher la tâche, recharger la page<br>4. Supprimer la tâche, recharger la page<br>5. Se déconnecter depuis le menu | 0. Redirection vers `/login`<br>1. Arrivée sur `/`, "Aucune tâche" s'affiche<br>2. La tâche apparaît dans la liste, le champ est vidé<br>3. La tâche reste cochée<br>4. La tâche disparaît et ne revient pas, "Aucune tâche" s'affiche<br>5. Redirection vers `/login` | `frontend/cypress/e2e/02-todo.cy.ts` |
| E2E-03 | Login / todo / suppression de compte | 0. Préparation : créer un compte sur `/register`<br>1. Se connecter sur `/login`<br>2. Ajouter la tâche "Lancer des tomates sur Latif"<br>3. Ouvrir "Mon profil" depuis le menu<br>4. Cliquer sur "Supprimer votre compte" et confirmer<br>5. Se reconnecter avec le même compte | 0. Redirection vers `/login`<br>1. Arrivée sur `/`<br>2. La tâche apparaît dans la liste<br>3. Arrivée sur `/profile`<br>4. Une confirmation est demandée, puis redirection vers `/login`<br>5. Le message "Email ou mot de passe incorrect" s'affiche, on reste sur `/login` | `frontend/cypress/e2e/03-suppression-compte.cy.ts` |
