const API_URL = "https://pokeapi.co/api/v2/pokemon?limit=2000";

let pokemonList = [];
let ownedPokemon = JSON.parse(localStorage.getItem("livingDexOwned")) || {};

const grid = document.getElementById("pokemonGrid");
const searchBox = document.getElementById("searchBox");
const filterSelect = document.getElementById("filterSelect");

async function loadPokemon() {
  grid.innerHTML = '<div class="loading">Loading Pokémon...</div>';

  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    pokemonList = data.results.map((pokemon, index) => ({
      id: index + 1,
      name: pokemon.name,
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${index + 1}.png`
    }));

    renderPokemon();
  } catch (error) {
    grid.innerHTML = '<div class="loading">Failed to load Pokémon data.</div>';
    console.error(error);
  }
}

function renderPokemon() {
  const search = searchBox.value.toLowerCase();
  const filter = filterSelect.value;

  grid.innerHTML = "";

  const filtered = pokemonList.filter(pokemon => {
    const matchesSearch = pokemon.name.includes(search);
    const owned = ownedPokemon[pokemon.id] || false;

    if (filter === "owned" && !owned) return false;
    if (filter === "missing" && owned) return false;

    return matchesSearch;
  });

  filtered.forEach(pokemon => {
    const owned = ownedPokemon[pokemon.id] || false;

    const card = document.createElement("div");
    card.className = "pokemon-card";

    card.innerHTML = `
      <input type="checkbox" ${owned ? "checked" : ""}>
      <img src="${pokemon.image}" alt="${pokemon.name}">
      <div class="pokemon-info">
        <div class="dex-number">#${pokemon.id}</div>
        <div class="name">${pokemon.name}</div>
      </div>
    `;

    const checkbox = card.querySelector("input");

    checkbox.addEventListener("change", () => {
      ownedPokemon[pokemon.id] = checkbox.checked;
      localStorage.setItem("livingDexOwned", JSON.stringify(ownedPokemon));
      updateProgress();
    });

    grid.appendChild(card);
  });

  updateProgress();
}

function updateProgress() {
  const total = pokemonList.length;
  const ownedCount = Object.values(ownedPokemon).filter(Boolean).length;

  document.getElementById("progressText").textContent =
    `${ownedCount} / ${total} Pokémon Collected`;

  const percent = total > 0 ? (ownedCount / total) * 100 : 0;
  document.getElementById("progressFill").style.width = percent + "%";
}

searchBox.addEventListener("input", renderPokemon);
filterSelect.addEventListener("change", renderPokemon);

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob(
    [JSON.stringify(ownedPokemon, null, 2)],
    { type: "application/json" }
  );

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "pokemon_living_dex_backup.json";
  link.click();
});

document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = e => {
    try {
      ownedPokemon = JSON.parse(e.target.result);
      localStorage.setItem("livingDexOwned", JSON.stringify(ownedPokemon));
      renderPokemon();
      alert("Save imported successfully!");
    } catch {
      alert("Invalid save file.");
    }
  };

  reader.readAsText(file);
});

loadPokemon();
