/**
 * PAGE OBJECT: selectors y acciones en UI.
 * Si hay moidificaciones en el HTML, solo se actualiza este archivo.
 */

class PokemonPage {
  selectors = {
    idInput: '[data-cy="pokemon-id-input"]',
    searchButton: '[data-cy="search-button"]',
    card: '[data-cy="pokemon-card"]',
    name: '[data-cy="pokemon-name"]',
    id: '[data-cy="pokemon-id"]',
    type: '[data-cy="pokemon-type"]',
    error: '[data-cy="error-message"]',
  };

  // Abrir la app y pasar por qs la dirección de la API
  visit() {
    cy.visit(Cypress.expose("frontendUrl"), { qs: { api: Cypress.expose("apiUrl") } });
    cy.get(this.selectors.idInput).should("be.visible");
  }

  //Acción de vaciar el inputbox y escribir el id
  typeId(id) {
    cy.get(this.selectors.idInput).clear().type((id));
  }

  //Acción de dar click a botón de buscar
  clickSearch() {
    cy.get(this.selectors.searchButton).click();
  }

  //Busca por ID
  searchById(id) {
    this.typeId(id);
    this.clickSearch();
  }

  //Validación de que el Pokemón buscado se muestre en la APP
  shouldShowPokemon({ name, id, types }) {
    cy.get(this.selectors.card).should("be.visible");
    cy.get(this.selectors.name).should("have.text", name);
    cy.get(this.selectors.id).should("have.text", String(id));
    cy.get(this.selectors.type)
      .should("have.length", types.length)
      .then(($els) => {
        const shown = [...$els].map((el) => el.textContent.trim());
        expect(shown).to.deep.equal(types);
      });
  }
  shouldNotShowCard() {
    cy.get(this.selectors.card).should("not.be.visible");
  }

  shouldShowError(message) {
    cy.get(this.selectors.error).should("be.visible").and("have.text", message);
  }
}

module.exports = new PokemonPage();
