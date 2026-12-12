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
| E2E-01 | Création de compte / login / gestion du profil / logout | 1. Créer un compte sur `/register`<br>2. Se connecter sur `/login`<br>3. Ouvrir « Mon profil » depuis le menu<br>4. Modifier nom, adresse, NPA et lieu, cliquer sur « Modifier », recharger la page<br>5. Se déconnecter depuis le menu | 1. Redirection vers `/login`<br>2. Arrivée sur `/`<br>3. Arrivée sur `/profile`, l'email s'affiche<br>4. Les nouvelles valeurs sont conservées<br>5. Redirection vers `/login` | `frontend/cypress/e2e/01-compte-profil.cy.ts` |
