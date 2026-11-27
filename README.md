# PokéAPI · Automatización con Cypress + Cucumber + Allure 3

Pruebas de **API REST** (PokéAPI) y de **integración Frontend + Backend** (UI de prueba incluida en `/app`), escritas en JavaScript con Cypress y Gherkin.

## 1. Requisitos
| Requisito | Versión |
|---|---|
| Node.js + npm | 20.12 o superior |
| Internet | acceso a `https://pokeapi.co` |

## 2. Instalación
```bash
npm install
npx cypress verify     # validar con "Verified Cypress!" en pantalla
```

## 3. Ejecución de suite de pruebas
| Objetivo | Comando |
|---|---|
| Toda la suite (API + frontend) | `npm test` |
| Solo API | `npm run test:api` |
| Solo frontend | `npm run test:frontend` |
| Regresión completa | `npm run test:regression` |
| Abrir el reporte en el navegador (después de ejecución de suite) | `npm run report` |
| Cypress interactivo | `npm run cy:open` |
| Seleccionar navegador (Electron por defecto). | `npm run test -- --browser chrome` (chrome, firefox, edge o variable `TEST_BROWSER`) |
| CI | Ejecución de última versión en GitHub mediante formulario de Workflow |


## 4. Reporte (Allure 3)
Reporte resultado de ejecutar suite de pruebas ubicado en `allure-report/`;
Al ejecutar `npm run report` el navegador lo abre. Muestra pruebas ejecutadas, **PASS/FAIL**, **duración** y **errores** (con screenshot en caso de fallos). Cada ejecución limpia los resultados anteriores. 
Alternativa manual: `npx allure generate allure-results` y `npx allure open allure-report`.

## 5. Ambientes y variables
Cada ambiente es un archivo en `cypress/config/`:

| Archivo | apiUrl | frontendUrl |
|---|---|---|
| `local.json` (default) | https://pokeapi.co/api/v2 | http://127.0.0.1:3000 |

Para agregar un ambiente basta crear `cypress/config/<ambiente>.json`. Si se cambia el puerto del frontend, ajusta también el script `serve` en `package.json`.

## 6. Estructura
```
app/                              Frontend de prueba (HTML + JS plano, sin build)
cypress/
  config/                         Variables por ambiente (local)
  e2e/api/*.feature               Gherkin API: TC01-TC05 (@api)
  e2e/frontend/*.feature          Gherkin UI:  TC06-TC08 (@frontend)
  fixtures/pokemon.json           Datos esperados y mensajes de UI
  support/
    e2e.js                        Carga Allure y los custom commands
    commands.js                   Custom commands reutilizables
    pages/PokemonPage.js          Page Object (selectores y acciones en la UI)
    step_definitions/             Implementación de las frases de los .feature
      common                      Steps compartido
      api                         Steps de las pruebas de API
      frontend                    Steps de la prueba de integración con la interfaz
scripts/
  clean.js                        Limpia evidencias previas (allure-results, allure-report)
  run-cypress.js                  Levanta la app de prueba, elige navegador y tag, y genera el reporte
cypress.config.js                 Configuración de Cypress (Cucumber, Allure y ambientes)
.github/workflows/ci.yml          Ejecución de regresión en CI + reporte como artefacto
```

## 7. Casos de prueba
| ID | Capa | Tag | Qué valida |
|---|---|---|---|
| TC01 | API | @api, @smoke, @regression | GET /pokemon/25, HTTP 200, nombre `pikachu`, id 25, tipos y habilidades presentes |
| TC02 | API | @api, @regression | GET /pokemon/charizard, HTTP 200, nombre `charizard`, id 6, tipos, habilidades y estructura vs fixture |
| TC03 | API | @api, @regression | ID inexistente, HTTP 404 y cuerpo `Not Found` |
| TC04 | API | @api, @regression | Claves `id, name, types, abilities, stats` con sus tipos de dato |
| TC05 | API | @api, @regression | Data-driven: datos del fixture y estructura |
| TC06 | UI+API | @frontend, @smoke, @regression | Búsqueda con UI: ID 25, valida backend, UI muestra nombre, ID y tipos |
| TC07 | UI+API | @frontend, @regression | ID inexistente, el backend responde 404 y la UI muestra el error y oculta la card |
| TC08 | UI | @frontend, @regression | Campo vacío en UI y mensaje de validación |

Tags: `@api`, `@frontend`, `@regression`, `@smoke`, `@TCxx`.

## 8. Cómo funciona
1. **Gherkin → Steps.** `cypress run` busca `*.feature`; el preprocessor de Cucumber convierte cada Scenario (y cada fila de un Outline) en un test y localiza su step. Los steps son globales: `the HTTP status code of the response is {int}` vive en `common.steps.js` y se reutiliza.
2. **Capas.** Feature (qué probar) → Step (orquesta las pruebas) → Page Object (interacción con UI) / Custom Command (API request y validaciones) → Fixture (datos de prueba). 
3. **API.** `cy.getPokemon()` hace `cy.request` con `failOnStatusCode:false` para poder probar 404. La respuesta se guarda en el alias `@apiResponse`. `validatePokemonSchema` revisa claves y tipos; `validatePokemonDataVSFixture` compara contra datos esperados (lo usan TC02, TC05 y TC06).
4. **TC03 (404).** El response body del error llega como objeto JSON y compara con un valor del fixture (Not Found).
5. **Frontend.** La app llama a PokéAPI **desde el navegador**, `cy.intercept()` observa la petición. Registra la intercept → acción de UI → `cy.wait('@pokemonRequest')`. `cy.wait` consume **una** petición, así que se hace una sola vez y se guarda en `@backendResponse`.
6. **Integración real.** TC06 valida que el backend responda correctamente, que la UI muestra lo que devolvió el backend y que coincide con el fixture.
7. **Page Object.** Selectores `data-cy`, estables ante cambios de estilo.
8. **Una variable controla ambos lados.** La app lee `?api=` y Cypress se la pasa desde `apiUrl`.
9. **Allure 3.** El plugin `allure-cypress` genera `allure-results/` y el paquete `allure` genera `allure-report/`. Se usa `cypress-on-fix` para convivir con el preprocessor de Cucumber.
10. **Estabilidad.** Sin esperas fijas (`cy.wait(ms)`); solo aserciones con reintento y esperas por alias. `retries.runMode = 1` absorbe latencia puntual de la API pública sin ocultar fallos reales.
