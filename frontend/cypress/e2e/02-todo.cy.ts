describe('E2E-02 – Account creation, login, todo management, logout', () => {
  it('Creates an account, logs in, adds, completes and deletes a todo, and then logs out', () => {
    const email = `e2e-${Date.now()}@test.ch`;
    const password = 'Password123';
    const todo = 'Lancer des tomates sur Latif';

    // Signup
    cy.visit('/register');
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.get('input[name="confirmation"]').type(password);
    cy.contains('button', 'Créer un compte').click();
    cy.location('pathname').should('eq', '/login');

    // Login
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.contains('button', 'Connecter').click();
    cy.location('pathname').should('eq', '/');
    cy.contains('Aucune tâche').should('be.visible');

    // Add a todo
    cy.get('input[name="text"]').type(todo);
    cy.contains('button', 'Ajouter').click();
    cy.contains('li', todo).should('be.visible');
    cy.get('input[name="text"]').should('have.value', '');

    // Complete the todo, it stays completed after reload
    cy.contains('li', todo).find('input[type="checkbox"]').check();
    cy.reload();
    cy.contains('li', todo).find('input[type="checkbox"]').should('be.checked');

    // Delete the todo, it does not come back after reload
    cy.contains('li', todo).find('svg').click();
    cy.contains('li', todo).should('not.exist');
    cy.reload();
    cy.contains('Aucune tâche').should('be.visible');
    cy.contains('li', todo).should('not.exist');

    // Logout
    cy.get('.profile-menu button').click();
    cy.contains('a', /Déconnexion/).click();
    cy.location('pathname').should('eq', '/login');
    cy.get('.profile-menu').should('not.exist');
  });
});
