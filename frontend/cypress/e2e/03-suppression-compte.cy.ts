describe('E2E-03 – Account creation, login, todo, account deletion', () => {
  it('Creates an account, logs in, adds a todo, deletes the account, and then cannot log in anymore', () => {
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

    // Add a todo
    cy.get('input[name="text"]').type(todo);
    cy.contains('button', 'Ajouter').click();
    cy.contains('li', todo).should('be.visible');

    // Go to profile
    cy.get('.profile-menu button').click();
    cy.contains('a', /Mon profil/).click();
    cy.location('pathname').should('eq', '/profile');

    // Delete the account: a confirmation is asked and accepted
    cy.window().then((win) => {
      cy.stub(win, 'confirm').as('confirm').returns(true);
    });
    cy.contains('a', 'Supprimer votre compte').click();
    cy.get('@confirm').should('have.been.calledOnce');
    cy.location('pathname').should('eq', '/login');
    cy.get('.profile-menu').should('not.exist');

    // The deleted account cannot log in anymore
    cy.get('input[name="email"]').type(email);
    cy.get('input[name="password"]').type(password);
    cy.contains('button', 'Connecter').click();
    cy.contains('Email ou mot de passe incorrect').should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });
});
