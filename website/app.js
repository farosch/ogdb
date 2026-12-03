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
let showingJson = false;
let showcaseTimer = null;
let showcaseGames = [];

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

function showcaseSize() {
  const sampleGrid = content.querySelector(".game-grid");
  if (sampleGrid) {
    const columns = getComputedStyle(sampleGrid).gridTemplateColumns.split(" ").length;
    return columns * 2;
  }
  const availableWidth = Math.min(window.innerWidth - 32, 1152);
  const columns = Math.max(1, Math.floor(availableWidth / 272));
  return Math.min(columns * 2, games.length);
}

function emptyValue() {
  return '<span class="empty-value">Unknown</span>';
}

function stopShowcase() {
  window.clearInterval(showcaseTimer);
  showcaseTimer = null;
}

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function gameCard(game, index = 0, animated = false) {
  const platforms = Array.isArray(game.platforms) ? game.platforms : [];
  const genres = Array.isArray(game.genres) ? game.genres : [];
  return `
    <a
      class="game-card${animated ? " game-card-enter" : ""}"
      href="#game=${encodeURIComponent(game.id)}"
      style="--card-index: ${index}"
    >
      <h2>${escapeHtml(game.name)}</h2>
      <div class="game-card-platforms">${renderPlatforms(platforms)}</div>
      <p class="meta game-card-description">${escapeHtml(
        displayList(genres),
      )}</p>
    </a>`;
}

function renderGameGrid(displayGames, animated = false) {
  content.innerHTML = `
    <div class="game-grid">
      ${displayGames.map((game, index) => gameCard(game, index, animated)).join("")}
    </div>`;
}

function replaceShowcaseCard(index) {
  if (document.hidden || search.value.trim()) {
    return;
  }
  const cards = content.querySelectorAll(".game-card");
  const card = cards[index];
  if (!card || !location.hash.match(/^(#browse)?$/)) {
    return;
  }

  const available = shuffle(
    games.filter(
      (game) =>
        !showcaseGames.some((showcaseGame) => showcaseGame.id === game.id),
    ),
  );
  const replacement = available[0];
  if (!replacement) {
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "game-card-slot";
  const cardBounds = card.getBoundingClientRect();
  wrapper.style.height = `${cardBounds.height}px`;
  card.replaceWith(wrapper);
  wrapper.append(card);
  wrapper.insertAdjacentHTML(
    "beforeend",
    gameCard(replacement, index, false).replace(
      'class="game-card"',
      'class="game-card game-card-incoming"',
    ),
  );
  const incoming = wrapper.querySelector(".game-card-incoming");
  card.classList.remove("game-card-enter");
  card.classList.add("game-card-outgoing");
  card.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 660,
    easing: "linear",
    fill: "forwards",
  });
  incoming.animate([{ opacity: 0, transform: "none" }, { opacity: 1, transform: "none" }], {
    duration: 660,
    easing: "linear",
    fill: "forwards",
  });

  window.setTimeout(() => {
    if (search.value.trim() || !location.hash.match(/^(#browse)?$/)) {
      return;
    }
    showcaseGames[index] = replacement;
    incoming.classList.remove("game-card-incoming");
    incoming.style.removeProperty("--card-index");
    wrapper.style.removeProperty("height");
    wrapper.replaceWith(incoming);
  }, 660);
}

function startShowcase() {
  stopShowcase();
  if (!games.length) {
    content.innerHTML = '<p class="status">No games are available.</p>';
    return;
  }
  showcaseGames = shuffle(games).slice(
    0,
    Math.min(showcaseSize(), games.length),
  );
  renderGameGrid(showcaseGames, true);

  if (prefersReducedMotion.matches || games.length <= showcaseGames.length) {
    return;
  }
  let nextIndex = Math.floor(Math.random() * showcaseGames.length);
  showcaseTimer = window.setInterval(() => {
    replaceShowcaseCard(nextIndex);
    nextIndex = (nextIndex + 1) % showcaseGames.length;
  }, 4000);
}

function listGames() {
  const query = search.value.trim().toLowerCase();
  if (!query) {
    startShowcase();
    return;
  }

  stopShowcase();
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

  if (filtered.length) {
    renderGameGrid(filtered);
  } else {
    content.innerHTML = '<p class="status">No games match this search.</p>';
  }
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function renderValues(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return emptyValue();
  }
  return values
    .map((value) => `<li>${escapeHtml(value)}</li>`)
    .join("");
}

function platformBadge(platform) {
  const value = String(platform);
  const lower = value.toLowerCase();
  let brand = "generic";
  let mark = value
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 3);

  if (lower === "pc" || lower.includes("windows") || lower === "dos") {
    brand = "pc";
    mark = lower === "dos" ? "DOS" : "PC";
  } else if (lower.includes("playstation")) {
    brand = "playstation";
    const version = value.match(/\d+|portable|vita/i)?.[0] ?? "";
    mark = `PS${version.toLowerCase() === "vita" ? "V" : version.toUpperCase()}`;
  } else if (lower.includes("xbox")) {
    brand = "xbox";
    mark = lower.includes("360")
      ? "360"
      : lower.includes("series")
        ? "XS"
        : lower.includes("one")
          ? "ONE"
          : "X";
  } else if (lower.includes("nintendo switch")) {
    brand = "switch";
    mark = lower.includes("2") ? "NS2" : "NS";
  } else if (lower.includes("nintendo")) {
    brand = "nintendo";
  } else if (lower.includes("macos") || lower.includes("mac os")) {
    brand = "mac";
    mark = "Mac";
  } else if (lower === "linux") {
    brand = "linux";
    mark = "LX";
  } else if (lower.includes("android")) {
    brand = "android";
    mark = "A";
  }

  return `<span class="platform-badge platform-${brand}" title="${escapeHtml(
    value,
  )}"><span class="platform-mark" aria-hidden="true">${escapeHtml(
    mark,
  )}</span><span>${escapeHtml(value)}</span></span>`;
}

function renderPlatforms(platforms) {
  return Array.isArray(platforms) && platforms.length
    ? `<div class="badge-list">${platforms.map(platformBadge).join("")}</div>`
    : emptyValue();
}

function ratingBadge(rating) {
  const system = escapeHtml(rating.system);
  const value = escapeHtml(rating.value);
  const systemClass = String(rating.system).toLowerCase().replaceAll(/[^a-z]/g, "");
  const systemLabel =
    systemClass === "esrb"
      ? `<span class="rating-mark rating-mark-esrb" aria-hidden="true">${value}</span>`
      : systemClass === "pegi"
        ? `<span class="rating-mark rating-mark-pegi" aria-hidden="true">${value}</span>`
        : `<span class="rating-mark" aria-hidden="true">${value}</span>`;
  return `
    <div class="rating-badge rating-${systemClass}">
      ${systemLabel}
      <span><strong>${system}</strong><span>${escapeHtml(
        displayList(rating.regions ?? []),
      )}</span></span>
    </div>`;
}

function renderRatings(ratings) {
  return Array.isArray(ratings) && ratings.length
    ? `<div class="rating-list">${ratings.map(ratingBadge).join("")}</div>`
    : emptyValue();
}

function renderReleases(releases) {
  if (!Array.isArray(releases) || releases.length === 0) {
    return emptyValue();
  }
  return `<div class="release-list">${releases
    .map(
      (release) => `
        <div class="release">
          <time datetime="${escapeHtml(release.date)}">${escapeHtml(
            release.date,
          )}</time>
          <div>
            ${renderPlatforms(release.platforms)}
            <p class="region-list">${escapeHtml(
              displayList(release.regions ?? []),
            )}</p>
          </div>
        </div>`,
    )
    .join("")}</div>`;
}

function renderIdentifiers(identifiers) {
  if (!Array.isArray(identifiers) || identifiers.length === 0) {
    return emptyValue();
  }
  return `<div class="identifier-list">${identifiers
    .map(
      (identifier) => `
        <div class="identifier">
          <div class="identifier-heading">
            <strong>${escapeHtml(identifier.system)}</strong>
            <span>${escapeHtml(identifier.type)}</span>
          </div>
          <code>${escapeHtml(identifier.value)}</code>
          <p>${escapeHtml(
            [
              displayList(identifier.platforms ?? []),
              displayList(identifier.regions ?? []),
            ]
              .filter((value) => value !== "Unknown")
              .join(" · ") || "All platforms",
          )}</p>
        </div>`,
    )
    .join("")}</div>`;
}

function renderLinks(game) {
  const url = safeUrl(game.website);
  if (!url) {
    return emptyValue();
  }
  return `<a class="website-link" href="${escapeHtml(
    url,
  )}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`;
}

function renderRelationships(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return emptyValue();
  }
  return values
    .map(
      (id) =>
        `<a class="relationship-link" href="#game=${encodeURIComponent(
          id,
        )}">${escapeHtml(id)}</a>`,
    )
    .join("");
}

function renderSingleRelationship(value) {
  if (!value) {
    return emptyValue();
  }
  return renderRelationships([value]);
}

function renderAssets(assets) {
  if (!assets || typeof assets !== "object") {
    return emptyValue();
  }
  const entries = Object.entries(assets).map(([name, value]) => {
    const count = Array.isArray(value) ? value.length : value ? 1 : 0;
    return `<li><span>${escapeHtml(name)}</span><strong>${count}</strong></li>`;
  });
  return `<ul class="asset-summary">${entries.join("")}</ul>`;
}

function detailSection(title, value, className = "") {
  return `
    <section class="detail-section ${className}">
      <h3>${escapeHtml(title)}</h3>
      <div class="detail-section-value">${value}</div>
    </section>`;
}

function renderStructuredGame(game) {
  const description = game.description
    ? `<p class="description">${escapeHtml(game.description)}</p>`
    : emptyValue();
  const identifierValues = game.identifiers ?? [];
  const releaseValues = game.releases ?? [];
  const ratingValues = game.ratings ?? [];
  return `
    <div class="detail-title">
      <div>
        <h2>${escapeHtml(game.name)}</h2>
        ${renderPlatforms(game.platforms)}
      </div>
    </div>
    <div class="detail-grid">
      ${detailSection("About", description, "detail-section-wide")}
      ${detailSection(
        "Credits",
        `<dl class="compact-list">
          <dt>Developers</dt><dd><ul>${renderValues(game.developers)}</ul></dd>
          <dt>Publishers</dt><dd><ul>${renderValues(game.publishers)}</ul></dd>
        </dl>`,
      )}
      ${detailSection(
        "Classification",
        `<dl class="compact-list">
          <dt>Genres</dt><dd><ul>${renderValues(game.genres)}</ul></dd>
          <dt>Modes</dt><dd><ul>${renderValues(game.modes)}</ul></dd>
          <dt>Languages</dt><dd><ul>${renderValues(game.languages)}</ul></dd>
          <dt>Tags</dt><dd><ul>${renderValues(game.tags)}</ul></dd>
        </dl>`,
      )}
      ${detailSection("Releases", renderReleases(releaseValues), "detail-section-wide")}
      ${detailSection("Ratings", renderRatings(ratingValues))}
      ${detailSection(
        "Series",
        `<ul>${renderValues(game.gamesSeries)}</ul>`,
      )}
      ${detailSection(
        "Identifiers",
        renderIdentifiers(identifierValues),
        "detail-section-wide",
      )}
      ${detailSection("Website", renderLinks(game))}
      ${detailSection(
        "Related games",
        `<dl class="compact-list">
          <dt>Predecessor</dt><dd>${renderSingleRelationship(game.predecessor)}</dd>
          <dt>Successor</dt><dd>${renderSingleRelationship(game.successor)}</dd>
          <dt>Remakes</dt><dd><div class="relationship-list">${renderRelationships(
            game.remakes,
          )}</div></dd>
          <dt>Rereleases</dt><dd><div class="relationship-list">${renderRelationships(
            game.rereleases,
          )}</div></dd>
        </dl>`,
      )}
      ${detailSection("Assets", renderAssets(game.assets))}
    </div>`;
}

function renderGame(game) {
  showingJson = false;
  const json = JSON.stringify(game, null, 2);
  content.innerHTML = `
    <article class="detail">
      <a
        class="detail-action back-button"
        href="#browse"
        aria-label="Back to all games"
        title="Back to all games"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 5-7 7 7 7M8 12h11" />
        </svg>
      </a>
      <button
        class="detail-action json-toggle"
        type="button"
        aria-label="Show raw JSON"
        aria-pressed="false"
        title="Show raw JSON"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14.5 3l-5 18" />
        </svg>
      </button>
      <div class="detail-content">${renderStructuredGame(game)}</div>
      <pre class="detail-json" hidden><code>${escapeHtml(json)}</code></pre>
    </article>`;

  content.querySelector(".json-toggle").addEventListener("click", () => {
    showingJson = !showingJson;
    const button = content.querySelector(".json-toggle");
    const detail = content.querySelector(".detail");
    const structured = content.querySelector(".detail-content");
    const raw = content.querySelector(".detail-json");
    detail.classList.toggle("is-json", showingJson);
    button.setAttribute("aria-pressed", String(showingJson));
    button.setAttribute(
      "aria-label",
      showingJson ? "Show formatted details" : "Show raw JSON",
    );
    button.title = showingJson ? "Show formatted details" : "Show raw JSON";
    structured.hidden = showingJson;
    raw.hidden = !showingJson;
  });
}

async function showGame(id) {
  stopShowcase();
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
    stopShowcase();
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
    let resizeTimer;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!location.hash.match(/^#game=/) && !search.value.trim()) {
          startShowcase();
        }
      }, 150);
    });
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
