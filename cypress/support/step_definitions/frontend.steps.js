/**
 * Steps de integración Frontend con Backend. Los selectors
 * están en Page Object y las operaciones repetibles en commands.js.
 */
const { Given, When, Then } = require("@badeball/cypress-cucumber-preprocessor");
const pokemonPage = require("../pages/PokemonPage");

Given("I intercept the request to PokéAPI", () => {
  cy.interceptPokemonRequest("pokemonRequest");
});

Given("I open the Pokémon search app", () => {
  pokemonPage.visit();
});

When("I enter the ID {int} and click the search button", (id) => {
  pokemonPage.searchById(id);
});

When("I enter a nonexistent ID and click the search button", () => {
  cy.fixture("pokemon").then(({ invalid }) => pokemonPage.searchById(invalid.id));
});

When("I click the search button without entering an ID", () => {
  pokemonPage.clickSearch();
});

/**
 * cy.wait('@pokemonRequest') consume UNA petición interceptada; por eso se hace una sola
 * vez y la respuesta se guarda en @backendResponse para los pasos siguientes.
 */
Then("the backend responds with status code {int}", (status) => {
  cy.wait("@pokemonRequest").then((interception) => {
    expect(interception.response.statusCode).to.eq(status);
    cy.wrap(interception.response).as("backendResponse");
  });
});

Then("the backend returns the data of the Pokémon {string}", (key) => {
  cy.get("@backendResponse").then(({ body }) => {
    cy.validatePokemonDataVSFixture(body, key);
    cy.validatePokemonSchema(body);
  });
});

Then(
  "the frontend shows the correct name, ID and types of the Pokémon {string}",
  (key) => {
    cy.getPokemonFixture(key).then((expected) => {
      cy.get("@backendResponse").then(({ body }) => {
        // Lo que muestra la UI debe coincidir con lo que devolvió el backend...
        const typesFromApi = body.types.map((t) => t.type.name);
        pokemonPage.shouldShowPokemon({
          name: body.name,
          id: body.id,
          types: typesFromApi,
        });
        expect(typesFromApi).to.deep.equal(expected.types);
        pokemonPage.shouldShowPokemon(expected);
      });
    });
  }
);

Then("the frontend shows the expected error message", () => {
  cy.fixture("pokemon").then(({ ui }) => {
    pokemonPage.shouldShowError(ui.notFoundMessage);
  });
});

Then("the frontend shows the expected validation message", () => {
  cy.fixture("pokemon").then(({ ui }) => {
    pokemonPage.shouldShowError(ui.emptyInputMessage);
  });
});

Then("the frontend does not show the Pokémon card", () => {
  pokemonPage.shouldNotShowCard();
});
