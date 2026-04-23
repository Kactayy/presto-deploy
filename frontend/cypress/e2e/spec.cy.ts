describe('user happy path', () => {
  it('navigate to home page', () => {
    cy.visit('localhost:3000');
    cy.wait(1000);
    cy.url().should('include', 'localhost:3000');
  });

  

  it('navigate to login page via button', () => {
    cy.visit('localhost:3000');
    cy.contains('button', 'Sign In')
      .click();
    cy.url().should('include', 'localhost:3000/login');
  });

  it('navigate to register page and create account', () => {
    cy.visit('localhost:3000');
    cy.contains('button', 'Register')
      .click();
    cy.url().should('include', 'localhost:3000/register');

    cy.get('#register-email')
      .focus()
      .type("exampleemail@gmail.com")

    cy.get('#register-name')
      .focus()
      .type("examplename")

    cy.get('#register-password')
      .focus()
      .type("secretpassword")

    cy.get('#register-password-confirm')
      .focus()
      .type("secretpassword")

    cy.get('#register-submit')
      .click()

    cy.url().should('include', 'localhost:3000/dashboard');

    cy.get('button[title="Create New Presentation"]')
      .click()

    cy.get('#create-presentation-name')
      .focus()
      .type("mypres")

    cy.get('#create-presentation-description')
      .focus()
      .type("silly presentation")

    cy.get('#create-presentation-submit')
      .click()

    cy.get('.listed-presentation-button')
      .click()

    cy.url().should('include', 'localhost:3000/presentation/');

    cy.get('button[title="Edit presentation info"]')
      .click()

    cy.get('#edit-presentation-name')
      .focus()
      .type("noot presentation")

    cy.get('input[type="file"]')
      .focus()
      .selectFile("src/assets/terrifiednootnoot.jpg")

    cy.get('button[title="Submit changes"]')
      .click()

    cy.get('button[title="Add slide"]')
      .click()

    cy.wait(1000);

    cy.get('button[title="Add slide"]')
      .click()

    cy.wait(1000);

    cy.get('#slide-button-0')
      .click()

    cy.contains('button', 'Logout')
      .click();

    cy.url().should('include', 'localhost:3000/login');

    cy.get('#login-email')
      .focus()
      .type("exampleemail@gmail.com")

    cy.get('#login-password')
      .focus()
      .type("secretpassword")

    cy.get('#login-submit')
      .click()

    cy.url().should('include', 'localhost:3000/dashboard');

  });
})