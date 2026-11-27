/** 
 * Configuración central de Cypress.
 * Piezas: Cucumber (Gherkin) + esbuild (empaqueta steps) + Allure 3 + ambientes.
 */
const fs = require("fs");
const path = require("path");
const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const {
  addCucumberPreprocessorPlugin,
} = require("@badeball/cypress-cucumber-preprocessor");
const {
  createEsbuildPlugin,
} = require("@badeball/cypress-cucumber-preprocessor/esbuild");
const { allureCypress } = require("allure-cypress/reporter");
const cypressOnFix = require("cypress-on-fix");

/**
 * Lee las variables del ambiente desde cypress/config/<ambiente>.json.
 * El ambiente se elige con la variable de sistema TEST_ENV (default: local).
 */
function loadEnvironment() {
  const name = process.env.TEST_ENV || "local";
  const dir = path.join(__dirname, "cypress", "config");
  const file = path.join(dir, `${name}.json`);
  if (!fs.existsSync(file)) {
    const available = fs.readdirSync(dir).map((f) => f.replace(".json", ""));
    throw new Error(
      `Ambiente "${name}" no existe. Disponibles: ${available.join(", ")}`
    );
  }
  return { ...JSON.parse(fs.readFileSync(file, "utf8")), environment: name };
}

const exposed = loadEnvironment();

module.exports = defineConfig({
  // Valores públicos accesibles con Cypress.expose().
  expose: exposed,

  e2e: {
    specPattern: "cypress/e2e/**/*.feature",
    supportFile: "cypress/support/e2e.js",
    video: false,
    screenshotOnRunFailure: true,
    requestTimeout: 20000,
    retries: { runMode: 1, openMode: 0 },

    //Conección con plugins de Allure y Cucumber
    async setupNodeEvents(on, config) {
      // cypress-on-fix permite que Cucumber y Allure registren ambos en el handler
      on = cypressOnFix(on);

      await addCucumberPreprocessorPlugin(on, config); // activar soporte de Gherkin
      on(
        "file:preprocessor",
        createBundler({ plugins: [createEsbuildPlugin(config)] })
      );

      const effective = { ...exposed, ...(config.expose || {}) };
      allureCypress(on, config, {
        resultsDir: "allure-results",
        environmentInfo: {
          ambiente: effective.environment,
          node_version: process.version,
          api_url: effective.apiUrl,
          frontend_url: effective.frontendUrl,
        },
      });
      return config;
    },
  },
});
