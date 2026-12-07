// js/app.js
// Main application logic: show cards, trending shows, genre filtering, all shows, modal, and navigation.

const SHOWS_PER_BATCH = 18;

let loadedShows = [];
let displayedCount = 0;
let currentApiPage = 0;
let selectedGenre = "";

/**
 * Creates a rounded show card DOM element for a formatted show object.
 */
function createShowCard(show) {
  const card = document.createElement("article");
  card.className = "bg-secondary-bg rounded-xl overflow-hidden flex flex-col border border-primary-accent/15 hover:border-primary-accent/60 hover:-translate-y-1 transition-all duration-200";

  // Poster container
  const posterWrap = document.createElement("div");
  posterWrap.className = "relative aspect-[2/3] bg-main-bg overflow-hidden";

  const posterImg = document.createElement("img");
  posterImg.src = show.poster;
  posterImg.alt = show.name + " poster";
  posterImg.loading = "lazy";
  posterImg.className = "w-full h-full object-cover";
  posterImg.addEventListener("error", function () {
    posterImg.onerror = null;
    posterImg.src = FALLBACK_POSTER;
  });

  // Rating badge
  const ratingBadge = document.createElement("span");
  ratingBadge.className = "absolute top-2.5 right-2.5 px-2 py-1 rounded-md bg-main-bg/90 text-xs font-semibold text-main-text";
  ratingBadge.textContent = show.rating !== null ? "★ " + show.rating : "No rating";

  posterWrap.appendChild(posterImg);
  posterWrap.appendChild(ratingBadge);

  // Card body
  const body = document.createElement("div");
  body.className = "p-3.5 flex-1 flex flex-col justify-between gap-3";

  const infoGroup = document.createElement("div");

  const title = document.createElement("h3");
  title.className = "font-heading text-sm sm:text-base font-semibold text-main-text leading-snug line-clamp-2";
  title.textContent = show.name;

  const primaryGenre = show.genres.length > 0 ? show.genres[0] : "General";
  const metaText = document.createElement("p");
  metaText.className = "text-xs text-secondary-text mt-1";
  metaText.textContent = show.year + " • " + primaryGenre;

  infoGroup.appendChild(title);
  infoGroup.appendChild(metaText);

  // Action buttons
  const actions = document.createElement("div");
  actions.className = "flex flex-col gap-2";

  const detailsBtn = document.createElement("button");
  detailsBtn.type = "button";
  detailsBtn.className = "w-full py-2 px-3 rounded-lg bg-primary-accent hover:bg-secondary-accent text-main-text text-xs font-medium transition-colors cursor-pointer";
  detailsBtn.textContent = "View Details";
  detailsBtn.addEventListener("click", function () {
    openShowModal(show.id);
  });

  const favBtn = document.createElement("button");
  favBtn.type = "button";
  favBtn.setAttribute("data-fav-id", show.id);

  if (isFavourite(show.id)) {
    favBtn.textContent = "Remove Favourite";
    favBtn.className = "w-full py-2 px-3 rounded-lg bg-secondary-accent hover:opacity-90 text-main-text text-xs font-medium transition-colors cursor-pointer";
  } else {
    favBtn.textContent = "Add to Favourites";
    favBtn.className = "w-full py-2 px-3 rounded-lg bg-main-bg hover:bg-primary-accent text-main-text text-xs font-medium transition-colors cursor-pointer";
  }

  favBtn.addEventListener("click", function () {
    toggleFavourite(show);
  });

  actions.appendChild(detailsBtn);
  actions.appendChild(favBtn);

  body.appendChild(infoGroup);
  body.appendChild(actions);

  card.appendChild(posterWrap);
  card.appendChild(body);

  return card;
}

/**
 * Displays top-rated shows in the Trending Shows section.
 */
function displayTrendingShows(showsList) {
  const trendingGrid = document.getElementById("trending-grid");
  const trendingLoading = document.getElementById("trending-loading");

  trendingLoading.classList.add("hidden");
  trendingGrid.innerHTML = "";

  // Copy shows that have a rating and sort highest to lowest
  const ratedShows = [];
  for (let i = 0; i < showsList.length; i++) {
    if (showsList[i].rating !== null) {
      ratedShows.push(showsList[i]);
    }
  }

  ratedShows.sort(function (a, b) {
    return b.rating - a.rating;
  });

  const totalTrending = Math.min(ratedShows.length, 10);
  for (let i = 0; i < totalTrending; i++) {
    trendingGrid.appendChild(createShowCard(ratedShows[i]));
  }
}

/**
 * Displays the next batch of shows in the All Shows grid.
 */
function renderNextAllShowsBatch() {
  const allShowsGrid = document.getElementById("all-shows-grid");
  const loadMoreBtn = document.getElementById("load-more-btn");

  const nextLimit = Math.min(displayedCount + SHOWS_PER_BATCH, loadedShows.length);

  for (let i = displayedCount; i < nextLimit; i++) {
    allShowsGrid.appendChild(createShowCard(loadedShows[i]));
  }

  displayedCount = nextLimit;
  loadMoreBtn.classList.remove("hidden");
}

/**
 * Loads additional shows when the user clicks Load More.
 */
async function handleLoadMore() {
  const loadMoreBtn = document.getElementById("load-more-btn");

  if (displayedCount < loadedShows.length) {
    renderNextAllShowsBatch();
    return;
  }

  // Fetch the next page from TVmaze only when current page shows are exhausted
  loadMoreBtn.disabled = true;
  loadMoreBtn.textContent = "Loading...";

  try {
    currentApiPage += 1;
    const moreShows = await fetchShowsByPage(currentApiPage);

    if (moreShows.length === 0) {
      loadMoreBtn.classList.add("hidden");
      return;
    }

    for (let i = 0; i < moreShows.length; i++) {
      loadedShows.push(moreShows[i]);
    }

    renderNextAllShowsBatch();
    loadMoreBtn.textContent = "Load More Shows";
    loadMoreBtn.disabled = false;
  } catch (error) {
    loadMoreBtn.textContent = "Try Loading Again";
    loadMoreBtn.disabled = false;
  }
}

/**
 * Filters loaded shows by the selected genre and displays matching cards.
 */
function filterByGenre(genreName) {
  const genreStatus = document.getElementById("genre-status");
  const genreGrid = document.getElementById("genre-shows-grid");
  const genreButtons = document.querySelectorAll(".genre-btn");

  selectedGenre = genreName;

  // Highlight the active genre button
  for (let i = 0; i < genreButtons.length; i++) {
    const btn = genreButtons[i];
    if (btn.getAttribute("data-genre") === genreName) {
      btn.classList.remove("bg-secondary-bg");
      btn.classList.add("bg-primary-accent");
    } else {
      btn.classList.remove("bg-primary-accent");
      btn.classList.add("bg-secondary-bg");
    }
  }

  // TVmaze uses "Science-Fiction" with a hyphen, while the UI label is "Science Fiction"
  const apiGenreName = genreName === "Science Fiction" ? "Science-Fiction" : genreName;

  const matchingShows = [];
  for (let i = 0; i < loadedShows.length; i++) {
    const show = loadedShows[i];
    if (show.genres.includes(apiGenreName) || show.genres.includes(genreName)) {
      matchingShows.push(show);
    }
  }

  genreGrid.innerHTML = "";

  if (matchingShows.length === 0) {
    genreStatus.textContent = "No " + genreName + " shows found in the loaded catalogue yet.";
    return;
  }

  const maxGenreCards = Math.min(matchingShows.length, 12);
  genreStatus.textContent = "Showing " + maxGenreCards + " " + genreName + " shows:";

  for (let i = 0; i < maxGenreCards; i++) {
    genreGrid.appendChild(createShowCard(matchingShows[i]));
  }
}

/**
 * Adds a label-value pair to the show details modal metadata list if the value exists.
 */
function addModalMetaItem(container, label, value) {
  if (!value) {
    return;
  }

  const item = document.createElement("div");

  const dt = document.createElement("dt");
  dt.className = "text-xs uppercase tracking-wider text-secondary-text";
  dt.textContent = label;

  const dd = document.createElement("dd");
  dd.className = "text-main-text font-medium mt-0.5";
  dd.textContent = value;

  item.appendChild(dt);
  item.appendChild(dd);
  container.appendChild(item);
}

/**
 * Opens the Show Details modal and loads full information from TVmaze.
 */
async function openShowModal(showId) {
  const modal = document.getElementById("show-modal");
  const modalPanel = document.getElementById("modal-panel");
  const modalLoading = document.getElementById("modal-loading");
  const modalError = document.getElementById("modal-error");
  const modalContent = document.getElementById("modal-content");

  modal.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
  if (modalPanel) {
    modalPanel.scrollTop = 0;
  }
  modalLoading.classList.remove("hidden");
  modalError.classList.add("hidden");
  modalContent.classList.add("hidden");

  try {
    const data = await fetchShowDetailsAndCast(showId);
    const show = data.show;
    const cast = data.cast;

    const modalPoster = document.getElementById("modal-poster");
    modalPoster.onerror = function () {
      modalPoster.onerror = null;
      modalPoster.src = FALLBACK_POSTER;
    };
    modalPoster.src = show.poster;
    modalPoster.alt = show.name + " poster";
    document.getElementById("modal-title").textContent = show.name;

    // Genres
    const genresContainer = document.getElementById("modal-genres");
    genresContainer.innerHTML = "";
    for (let i = 0; i < show.genres.length; i++) {
      const pill = document.createElement("span");
      pill.className = "px-3 py-1 rounded-full bg-main-bg text-xs text-primary-accent font-medium";
      pill.textContent = show.genres[i];
      genresContainer.appendChild(pill);
    }

    // Metadata (only display fields available from the API)
    const metaContainer = document.getElementById("modal-meta");
    metaContainer.innerHTML = "";
    addModalMetaItem(metaContainer, "Rating", show.rating !== null ? show.rating + " / 10" : "");
    addModalMetaItem(metaContainer, "Release Date", show.premiered);
    addModalMetaItem(metaContainer, "Language", show.language);
    addModalMetaItem(metaContainer, "Country", show.country);
    addModalMetaItem(metaContainer, "Network", show.network);

    // Official website link (hidden if unavailable)
    const websiteWrap = document.getElementById("modal-website-wrap");
    const websiteLink = document.getElementById("modal-website");
    if (show.officialSite) {
      websiteLink.href = show.officialSite;
      websiteWrap.classList.remove("hidden");
    } else {
      websiteWrap.classList.add("hidden");
    }

    // Summary (hidden if unavailable)
    const summaryWrap = document.getElementById("modal-summary-wrap");
    const summaryText = document.getElementById("modal-summary");
    if (show.summary) {
      summaryText.textContent = show.summary;
      summaryWrap.classList.remove("hidden");
    } else {
      summaryWrap.classList.add("hidden");
    }

    // Cast list (hidden if unavailable)
    const castWrap = document.getElementById("modal-cast-wrap");
    const castList = document.getElementById("modal-cast");
    castList.innerHTML = "";
    if (cast.length > 0) {
      for (let i = 0; i < cast.length; i++) {
        const li = document.createElement("li");
        li.textContent = cast[i].character
          ? cast[i].actor + " as " + cast[i].character
          : cast[i].actor;
        castList.appendChild(li);
      }
      castWrap.classList.remove("hidden");
    } else {
      castWrap.classList.add("hidden");
    }

    modalLoading.classList.add("hidden");
    modalContent.classList.remove("hidden");
  } catch (error) {
    modalLoading.classList.add("hidden");
    modalError.textContent = "Unable to load show details right now. Please try again later.";
    modalError.classList.remove("hidden");
  }
}

/**
 * Closes the Show Details modal.
 */
function closeShowModal() {
  const modal = document.getElementById("show-modal");
  modal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
}

/**
 * Sets up event listeners for the modal, genre buttons, Load More button, and mobile menu.
 */
function setupUiEvents() {
  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", function () {
      const isHidden = mobileMenu.classList.contains("hidden");
      mobileMenu.classList.toggle("hidden");
      mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
    });

    for (let i = 0; i < mobileLinks.length; i++) {
      mobileLinks[i].addEventListener("click", function () {
        mobileMenu.classList.add("hidden");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    }
  }

  // Genre buttons
  const genreButtons = document.querySelectorAll(".genre-btn");
  for (let i = 0; i < genreButtons.length; i++) {
    genreButtons[i].addEventListener("click", function () {
      const genre = this.getAttribute("data-genre");
      filterByGenre(genre);
    });
  }

  // Load More button
  const loadMoreBtn = document.getElementById("load-more-btn");
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", handleLoadMore);
  }

  // Modal close controls
  const modal = document.getElementById("show-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const footerCloseBtn = document.getElementById("modal-footer-close-btn");

  if (closeBtn) {
    closeBtn.addEventListener("click", closeShowModal);
  }
  if (footerCloseBtn) {
    footerCloseBtn.addEventListener("click", closeShowModal);
  }
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeShowModal();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      closeShowModal();
    }
  });
}

/**
 * Initializes the FreeFlix application when the page finishes loading.
 */
async function initFreeFlix() {
  setupUiEvents();
  setupSearchEvents();
  displayFavourites();
  updateFavouritesCount();

  const trendingLoading = document.getElementById("trending-loading");
  const trendingError = document.getElementById("trending-error");
  const allShowsLoading = document.getElementById("all-shows-loading");
  const allShowsError = document.getElementById("all-shows-error");

  try {
    loadedShows = await fetchShowsByPage(currentApiPage);
    allShowsLoading.classList.add("hidden");

    displayTrendingShows(loadedShows);
    renderNextAllShowsBatch();

    // Pre-select the first genre ("Action") so the Explore by Genre section shows cards right away
    filterByGenre("Action");
  } catch (error) {
    trendingLoading.classList.add("hidden");
    allShowsLoading.classList.add("hidden");

    trendingError.textContent = "Failed to load trending shows. Please check your internet connection.";
    trendingError.classList.remove("hidden");

    allShowsError.textContent = "Failed to load TV shows from TVmaze. Please refresh to try again.";
    allShowsError.classList.remove("hidden");
  }
}

document.addEventListener("DOMContentLoaded", initFreeFlix);
