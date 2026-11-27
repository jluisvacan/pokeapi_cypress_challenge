/**
 * Elimina evidencias de ejecuciones anteriores (allure-results y allure-reports).
*/ 
const fs = require("fs");

const targets = ["allure-results", "allure-report"];

for (const dir of targets) {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
}

console.log(`Limpieza completada: ${targets.join(", ")}`);
