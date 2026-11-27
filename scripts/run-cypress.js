/** 
 * Ejecuta Cypress y levanta la app de prueba cuando hace falta.
 *  El navegador también puede venir de TEST_BROWSER.
 *  Sin navegador, Cypress usa Electron.
 */
const cypress = require("cypress");
const httpServer = require("http-server");
const { execSync } = require("child_process");

const args = process.argv.slice(2);
let browser = process.env.TEST_BROWSER || undefined; // electron(default) | chrome | edge | firefox | ruta a un ejecutable
let tag;
let report = false;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--browser") browser = args[++i];
  else if (arg.startsWith("--browser=")) browser = arg.split("=")[1];
  else if (arg === "--report") report = true;
  else if (arg.startsWith("@")) tag = arg;
}

(async () => {
  let server;
  let exitCode = 1;

  try {
    // Las pruebas @api no necesitan el frontend.
    if (tag !== "@api") {
      server = httpServer.createServer({ root: "app", cache: -1 });
      await new Promise((resolve) => server.listen(3000, "127.0.0.1", resolve));
    }

    console.log(`Navegador: ${browser || "electron (por defecto)"} | tag: ${tag || "all tests"}`);

    const options = {};
    if (browser) options.browser = browser;
    if (tag) options.expose = { tags: tag };

    const result = await cypress.run(options);

    if (result.status === "failed" || result.failures) {
      console.error("No se pudieron ejecutar las pruebas:", result.message);
      exitCode = result.failures || 1;
    } else {
      exitCode = result.totalFailed; // 0 = OK; 0 != hay fallos
    }
  } catch (err) {
    console.error(err.message);
  } finally {
    if (server) server.close();
    if (report) {
      try {
        execSync("npm run allure:generate", { stdio: "inherit" });
      } catch (_) {
        // El reporte no debe ocultar el resultado de las pruebas.
      }
    }
  }

  process.exit(exitCode);
})();