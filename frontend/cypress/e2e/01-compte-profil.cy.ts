describe('E2E-01 – Account creation, login, profile management, logout', () => {
  it('Creates an account, logs in, edits profile, and then logs out', () => {
    const email = `e2e-${Date.now()}@test.ch`;
    const password = 'Password123';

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

    // Go to profile
    cy.get('.profile-menu button').click();
    cy.contains('a', /Mon profil/).click();
    cy.location('pathname').should('eq', '/profile');
    cy.contains(email).should('be.visible');

    // Edit profile
    cy.get('input[name="name"]').clear();
    cy.get('input[name="name"]').type('Latif Krasniqi');
    cy.get('input[name="address"]').clear();
    cy.get('input[name="address"]').type('Chemin du Croset 13E');
    cy.get('input[name="zip"]').clear();
    cy.get('input[name="zip"]').type('1024');
    cy.get('input[name="location"]').clear();
    cy.get('input[name="location"]').type('Ecublens');
    cy.contains('button', 'Modifier').click();

    // Edits are kept after reload
    cy.reload();
    cy.get('input[name="name"]').should('have.value', 'Latif Krasniqi');
    cy.get('input[name="address"]').should('have.value', 'Chemin du Croset 13E');
    cy.get('input[name="zip"]').should('have.value', '1024');
    cy.get('input[name="location"]').should('have.value', 'Ecublens');

    // Logout
    cy.get('.profile-menu button').click();
    cy.contains('a', /Déconnexion/).click();
    cy.location('pathname').should('eq', '/login');
    cy.get('.profile-menu').should('not.exist');
  }); 
});
