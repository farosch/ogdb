const content = document.querySelector("#content");
const search = document.querySelector("#search");
const siteDescription = document.querySelector("#site-description");

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const displayList = (values) => (values.length ? values.join(", ") : "Unknown");

let games = [];

function listGames() {
  const query = search.value.trim().toLowerCase();
  const filtered = games.filter((game) =>
    [
      game.name,
      game.id,
      ...game.platforms,
      ...game.genres,
      ...game.identifiers.flatMap((identifier) => [
        identifier.system,
        identifier.type,
        identifier.value,
        ...(identifier.platforms ?? []),
        ...(identifier.regions ?? []),
      ]),
    ]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );

  content.innerHTML = filtered.length
    ? `<div class="game-grid">${filtered
        .map(
          (game) => `
            <a class="game-card" href="#game=${encodeURIComponent(game.id)}">
              <h2>${escapeHtml(game.name)}</h2>
              <p class="meta">${escapeHtml(displayList(game.platforms))}</p>
              <p class="meta">${escapeHtml(displayList(game.genres))}</p>
            </a>`,
        )
        .join("")}</div>`
    : '<p class="status">No games match this search.</p>';
}

function field(label, value) {
  return `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`;
}

function renderGame(game) {
  const releaseLines = game.releases.map((release) =>
    `${release.date} — ${displayList(release.platforms)} (${displayList(
      release.regions,
    )})`,
  );
  const ratingLines = game.ratings.map(
    (rating) =>
      `${rating.system}: ${rating.value} (${displayList(rating.regions)})`,
  );
  const assetCount = Object.values(game.assets).flat().filter(Boolean).length;

  content.innerHTML = `
    <a class="back" href="#browse">← Back to all games</a>
    <article class="detail">
      <h2>${escapeHtml(game.name)}</h2>
      <p>${escapeHtml(game.description ?? "Description unavailable.")}</p>
      <dl>
        ${field("OGI ID", game.id)}
        ${field("Developers", displayList(game.developers))}
        ${field("Publishers", displayList(game.publishers))}
        ${field("Platforms", displayList(game.platforms))}
        ${field("Genres", displayList(game.genres))}
        ${field("Modes", displayList(game.modes))}
        ${field("Languages", displayList(game.languages))}
        ${field("Releases", releaseLines.join("; ") || "Unknown")}
        ${field("Ratings", ratingLines.join("; ") || "Unknown")}
        ${field("Series", displayList(game.gamesSeries))}
        ${field("API", `games/${game.id}.json`)}
        ${field("Assets", `${assetCount} available`)}
      </dl>
      <p>
        <a href="games/${encodeURIComponent(game.id)}.json">View raw JSON</a>
      </p>
    </article>`;
}

async function showGame(id) {
  content.innerHTML = '<p class="status">Loading game…</p>';
  const response = await fetch(`games/${encodeURIComponent(id)}.json`);
  if (!response.ok) {
    throw new Error(`Unable to load game ${id}.`);
  }
  renderGame(await response.json());
}

async function route() {
  const match = location.hash.match(/^#game=(.+)$/);
  if (match) {
    search.hidden = true;
    await showGame(decodeURIComponent(match[1]));
    return;
  }

  search.hidden = false;
  listGames();
}

async function initialize() {
  try {
    const response = await fetch("generated/games.json");
    if (!response.ok) {
      throw new Error("Unable to load the game index.");
    }
    games = await response.json();
    siteDescription.textContent = `A clean, open index of ${games.length} game${games.length === 1 ? "" : "s"}. Browse the archive or consume the same records directly as JSON.`;
    search.addEventListener("input", listGames);
    window.addEventListener("hashchange", () => route().catch(showError));
    await route();
  } catch (error) {
    showError(error);
  }
}

function showError(error) {
  console.error(error);
  content.innerHTML =
    '<p class="status" role="alert">The game data could not be loaded.</p>';
}

initialize();
