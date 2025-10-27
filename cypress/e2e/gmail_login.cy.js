describe('Mock Gmail login flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('Happy path: successful login redirects to inbox', () => {
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();

      cy.get('#password').should('be.visible');
      cy.get('#password').type(valid.password);
      cy.get('#signin-btn').click();

      cy.url().should('include', '/inbox');
      cy.get('#welcome').should('contain', valid.email);
    });
  });

  it('Shows error for empty email', () => {
    cy.get('#email').clear();
    cy.get('#next-btn').click();
    cy.get('#email-error').should('contain', 'Enter an email');
  });

  it('Shows error for invalid email format', () => {
    cy.get('#email').type('not-an-email');
    cy.get('#next-btn').click();
    cy.get('#email-error').should('contain', 'Enter a valid email address');
  });

  it('Non-existent account displays account-not-found message', () => {
    cy.fixture('users').then(({ non_existent }) => {
      cy.get('#email').type(non_existent.email);
      cy.get('#next-btn').click();
      cy.get('#email-error').should('contain', "Couldn't find your Google Account");
      cy.get('#email-form').should('be.visible');
      cy.get('#password-form').should('be.hidden');
    });
  });

  it('Wrong password shows inline error', () => {
    cy.fixture('users').then(({ valid, wrong_password }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();

      cy.get('#password').should('be.visible');
      cy.get('#password').type(wrong_password.password);
      cy.get('#signin-btn').click();

      cy.get('#password-error').should('contain', 'Wrong password');
      cy.get('#password').should('be.visible').and('have.focus');
    });
  });

  it('Show/hide password toggle works', () => {
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();
      cy.get('#password').type(valid.password);

      cy.get('#toggle-password').as('toggle').should('have.attr', 'aria-pressed', 'false');
      cy.get('#password').should('have.attr', 'type', 'password');

      cy.get('@toggle').click();
      cy.get('#password').should('have.attr', 'type', 'text');
      cy.get('@toggle').should('have.attr', 'aria-pressed', 'true');

      cy.get('@toggle').click();
      cy.get('#password').should('have.attr', 'type', 'password');
    });
  });

  it('Remember me persists email between visits', () => {
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();
      cy.get('#password').type(valid.password);
      cy.get('#remember').check();
      cy.get('#signin-btn').click();

      cy.url().should('include', '/inbox');

      cy.visit('/');
      cy.get('#email').should('have.value', valid.email);
    });
  });

  it('Network error during login shows global error and allows retry', () => {
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();

      cy.get('#password').should('be.visible');
      cy.get('#password').type(valid.password);

      cy.intercept('POST', '/api/login', { forceNetworkError: true }).as('loginFail');

      cy.get('#signin-btn').click();
      cy.wait('@loginFail');
      cy.get('#global-error').should('contain', 'Network error');

      cy.intercept('POST', '/api/login', (req) => {
        req.reply((res) => {
          res.send({ success: true, email: valid.email });
        });
      }).as('loginOk');

      cy.get('#signin-btn').click();
      cy.wait('@loginOk');
      cy.url().should('include', '/inbox');
    });
  });

  it('Enter key submits forms (keyboard accessibility)', () => {
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email).type('{enter}');
      cy.get('#password').should('be.visible');
      cy.get('#password').type(valid.password).type('{enter}');
      cy.url().should('include', '/inbox');
    });
  });

  it('Responsive: mobile viewport remains usable', () => {
    cy.viewport('iphone-6');
    cy.fixture('users').then(({ valid }) => {
      cy.get('#email').type(valid.email);
      cy.get('#next-btn').click();
      cy.get('#password').type(valid.password);
      cy.get('#signin-btn').click();
      cy.url().should('include', '/inbox');
    });
  });
});
