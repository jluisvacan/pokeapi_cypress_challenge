// Steps de las pruebas de API. La respuesta se guarda en el alias @apiResponse.
const { When, Then } = require("@badeball/cypress-cucumber-preprocessor");

When("I request the Pokémon with ID {int}", (id) => {
  cy.getPokemon(id).as("apiResponse");
});

When("I request the Pokémon with name {string}", (name) => {
  cy.getPokemon(name).as("apiResponse");
});

When("I request a Pokémon with a nonexistent ID", () => {
  cy.fixture("pokemon").then(({ invalid }) => {
    cy.getPokemon(invalid.id).as("apiResponse");
  });
});


Then("the Pokémon name is {string}", (name) => {
  cy.get("@apiResponse").its("body.name").should("eq", name);
});

Then("the Pokémon ID is {int}", (id) => {
  cy.get("@apiResponse").its("body.id").should("eq", id);
});

Then("the response contains types and abilities", () => {
  cy.get("@apiResponse").its("body").then((body) => {
    expect(body.types, "types").to.be.an("array").and.not.be.empty;
    expect(body.abilities, "abilities").to.be.an("array").and.not.be.empty;
  });
});

Then("the response matches the Pokémon {string} defined in the fixture", (key) => {
    cy.get("@apiResponse").its("body").then((body) => {
      cy.validatePokemonDataVSFixture(body, key);
    });
  }
);

Then('the response is the expected "resource not found" error', () => {
  cy.fixture("pokemon").then(({ invalid }) => {
    cy.get("@apiResponse").its("body").then((body) => {
      expect(body, "cuerpo del error").to.deep.equal(invalid.expectedError);
    });
  });
});

Then("the response meets the expected structure and data types", () => {
  cy.get("@apiResponse").its("body").then((body) => {
    cy.validatePokemonSchema(body);
  });
});