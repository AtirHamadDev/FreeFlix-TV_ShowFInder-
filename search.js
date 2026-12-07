// js/search.js
// Handles search input validation, TVmaze search requests, and displaying search results.

/**
 * Runs a show search using the TVmaze API and updates the search results section.
 */
async function performSearch(rawQuery) {
  const searchFeedback = document.getElementById("search-feedback");
  const resultsSection = document.getElementById("search-results-section");
  const resultsHeading = document.getElementById("search-results-heading");
  const resultsSubheading = document.getElementById("search-results-subheading");
  const loadingIndicator = document.getElementById("search-loading");
  const emptyContainer = document.getElementById("search-empty");
  const emptyText = document.getElementById("search-empty-text");
  const resultsGrid = document.getElementById("search-results-grid");

  const query = rawQuery.trim();

  // Validate empty input before calling the API
  if (query === "") {
    searchFeedback.textContent = "Please enter a TV show name to search.";
    searchFeedback.classList.remove("hidden");
    document.getElementById("search-input").focus();
    return;
  }

  searchFeedback.classList.add("hidden");
  resultsSection.classList.remove("hidden");
  resultsHeading.textContent = 'Search Results for "' + query + '"';
  resultsSubheading.textContent = "";
  resultsGrid.innerHTML = "";
  emptyContainer.classList.add("hidden");
  loadingIndicator.classList.remove("hidden");

  try {
    const shows = await searchShowsFromApi(query);
    loadingIndicator.classList.add("hidden");

    if (shows.length === 0) {
      emptyText.textContent = 'No TV shows found matching "' + query + '". Try another title.';
      emptyContainer.classList.remove("hidden");
      return;
    }

    resultsSubheading.textContent = "Found " + shows.length + " matching show(s).";

    for (let i = 0; i < shows.length; i++) {
      const card = createShowCard(shows[i]);
      resultsGrid.appendChild(card);
    }
  } catch (error) {
    loadingIndicator.classList.add("hidden");
    emptyText.textContent = "Something went wrong while searching. Please try again.";
    emptyContainer.classList.remove("hidden");
  }
}

/**
 * Clears the active search results and resets the search input.
 */
function clearSearchResults() {
  const searchInput = document.getElementById("search-input");
  const searchFeedback = document.getElementById("search-feedback");
  const resultsSection = document.getElementById("search-results-section");
  const resultsGrid = document.getElementById("search-results-grid");

  searchInput.value = "";
  searchFeedback.classList.add("hidden");
  resultsSection.classList.add("hidden");
  resultsGrid.innerHTML = "";
}

/**
 * Sets up event listeners for the search form, clear button, and navbar search links.
 */
function setupSearchEvents() {
  const searchForm = document.getElementById("search-bar");
  const searchInput = document.getElementById("search-input");
  const clearBtn = document.getElementById("clear-search-btn");
  const navSearchLink = document.getElementById("nav-search-link");
  const mobileSearchLink = document.getElementById("mobile-search-link");

  // Form submit handles both clicking the Search button and pressing the Enter key
  if (searchForm) {
    searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      performSearch(searchInput.value);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      clearSearchResults();
    });
  }

  if (navSearchLink) {
    navSearchLink.addEventListener("click", function () {
      searchInput.focus();
    });
  }

  if (mobileSearchLink) {
    mobileSearchLink.addEventListener("click", function () {
      searchInput.focus();
    });
  }
}
