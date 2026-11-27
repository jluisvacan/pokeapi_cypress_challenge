/**
 * Frontend: lee el ID, llama a PokéAPI desde el navegador y muestra el resultado.
 * La URL base se cambia con ?api=<url> para que Cypress usa su variable apiUrl).
 */
const API_URL = (
  new URLSearchParams(window.location.search).get("api") ||
  "https://pokeapi.co/api/v2"
).replace(/\/$/, "");

const form = document.getElementById("search-form");
const input = document.getElementById("pokemon-id");
const errorEl = document.getElementById("error");
const card = document.getElementById("card");

function showError(message) {
  card.hidden = true;
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function showPokemon(p) {
  errorEl.hidden = true;
  card.querySelector('[data-cy="pokemon-name"]').textContent = p.name;
  card.querySelector('[data-cy="pokemon-id"]').textContent = String(p.id);
  const list = document.getElementById("types");
  list.replaceChildren(
    ...p.types.map((t) => {
      const li = document.createElement("li");
      li.setAttribute("data-cy", "pokemon-type");
      li.textContent = t.type.name;
      return li;
    })
  );
  card.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = input.value.trim();
  if (!id) return showError("Introduce un ID de Pokémon");
  try {
    const res = await fetch(`${API_URL}/pokemon/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (res.status === 404) return showError("Pokémon no encontrado");
    if (!res.ok) return showError("No se pudo consultar la API. Intenta de nuevo");
    showPokemon(await res.json());
  } catch (e) {
    showError("No se pudo consultar la API. Intenta de nuevo");
  }
});
