// Operaciones reutilizables en los step definition.

// GET Request {apiUrl}/pokemon/{id|Name}. failOnStatusCode:false permite probar HTTP 404.
Cypress.Commands.add("getPokemon", (idOrName) => {
  return cy.request({
    method: "GET",
    url: `${Cypress.expose("apiUrl")}/pokemon/${idOrName}`,
    failOnStatusCode: false,
  });
});

// Devuelve los datos esperados de desde cypress/fixtures/pokemon.json
Cypress.Commands.add("getPokemonFixture", (key) => {
  return cy.fixture("pokemon").then((data) => {
    expect(data.pokemon, `fixture de "${key}"`).to.have.property(key);
    return data.pokemon[key];
  });
});

// Validaciones de campos obligatorias y tipos de dato del body.
Cypress.Commands.add("validatePokemonSchema", (body) => {
  expect(body, "body").to.be.an("object");

   // 1) Campos obligatorios
  ["id", "name", "types", "abilities", "stats"].forEach((campo) => {
    expect(body, `campo obligatorio "${campo}"`).to.have.property(campo);
  });

    // 2) id: integer
  expect(Number.isInteger(body.id), "id es entero").to.be.true;

    //3) name: texto, mínimo 1 y máximo 200 caracteres
  expect(body.name, "name").to.be.a("string");
  expect(body.name, "name (mínimo)").to.have.lengthOf.at.least(1);
  expect(body.name, "name (máximo)").to.have.lengthOf.at.most(200);

  // 4) types: arreglo
  expect(body.types, "types").to.be.an("array").and.not.be.empty;
  body.types.forEach((t, i) => {
    expect(t.slot, `types[${i}].slot`).to.be.a("number").and.within(1, 2);
    expect(t.type.name, `types[${i}].type.name`).to.be.a("string").and.to.have.lengthOf.within(1, 200);
    expect(t.type.url, `types[${i}].type.url`).to.be.a("string").and.match(/^https?:\/\/\S+$/);
  });

  // 5) abilities: arreglo
  expect(body.abilities, "abilities").to.be.an("array").and.not.be.empty;
  body.abilities.forEach((a, i) => {
    expect(a.slot, `abilities[${i}].slot`).to.be.a("number").and.within(1, 3);
    expect(a.ability.name, `abilities[${i}].ability.name`).to.be.a("string").and.not.be.empty;
    expect(a.ability.url, `abilities[${i}].ability.url`).to.be.a("string").and.match(/^https?:\/\/\S+$/);
    if ("is_hidden" in a) {
      expect(a.is_hidden, `abilities[${i}].is_hidden`).to.be.a("boolean");
    }
  });

  // 6) stats: arreglo
  expect(body.stats, "stats").to.be.an("array").and.not.be.empty;
  body.stats.forEach((s, i) => {
    expect(s.base_stat, `stats[${i}].base_stat`).to.be.a("number").and.within(1, 255);
    expect(s.effort, `stats[${i}].effort`).to.be.a("number").and.within(0, 255);
    expect(s.stat.name, `stats[${i}].stat.name`).to.be.a("string").and.not.be.empty;
    expect(s.stat.url, `stats[${i}].stat.url`).to.be.a("string").and.match(/^https?:\/\/\S+$/);
  });

});

// Validar id, nombre, tipos y habilidades del body contra el fixture.
Cypress.Commands.add("validatePokemonDataVSFixture", (body, key) => {
  cy.getPokemonFixture(key).then((expected) => {
    expect(body.id, "id").to.eq(expected.id);
    expect(body.name, "name").to.eq(expected.name);
    expect(body.types.map((t) => t.type.name), "tipos").to.have.members(expected.types);
    expect(
      body.abilities.map((a) => a.ability.name),
      "habilidades"
    ).to.include.members(expected.abilities);
  });
});

/**
 * Registra el intercept hacia PokéAPI 
 * NOTA: Debe llamarse ANTES de la acción de en fronted. 
 */
Cypress.Commands.add("interceptPokemonRequest", (alias = "getPokemon") => {
  cy.intercept("GET", `${Cypress.expose("apiUrl")}/pokemon/*`).as(alias);
});
