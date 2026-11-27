/**
 * Steps compartidos (los steps de Cucumber son globales entre features).
 * La respuesta se guarda en el alias @apiResponse.
 */
const { Then } = require("@badeball/cypress-cucumber-preprocessor");

Then("the HTTP status code of the response is {int}", (status) => {
  cy.get("@apiResponse").its("status").should("eq", status);
});
