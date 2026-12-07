// js/favourites.js
// Manages favourite TV shows using the browser's Local Storage.

const FAVOURITES_STORAGE_KEY = "freeflix_favourites";

/**
 * Reads the list of favourite shows from Local Storage.
 * Returns an empty array if nothing is saved yet.
 */
function getFavourites() {
  const savedData = localStorage.getItem(FAVOURITES_STORAGE_KEY);
  if (!savedData) {
    return [];
  }

  try {
    const parsedData = JSON.parse(savedData);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    return [];
  }
}

/**
 * Saves the given array of favourite shows into Local Storage.
 */
function saveFavourites(favouritesList) {
  localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouritesList));
}

/**
 * Checks whether a show with the given ID is already in favourites.
 */
function isFavourite(showId) {
  const favourites = getFavourites();
  for (let i = 0; i < favourites.length; i++) {
    if (favourites[i].id === showId) {
      return true;
    }
  }
  return false;
}

/**
 * Adds a show object to Local Storage favourites if it is not already saved.
 */
function addFavourite(show) {
  if (isFavourite(show.id)) {
    return;
  }

  const favourites = getFavourites();

  // Save only the fields needed to render the show card
  const showToSave = {
    id: show.id,
    name: show.name,
    poster: show.poster,
    year: show.year,
    genres: show.genres,
    rating: show.rating
  };

  favourites.push(showToSave);
  saveFavourites(favourites);
}

/**
 * Removes a show with the given ID from Local Storage favourites.
 */
function removeFavourite(showId) {
  const favourites = getFavourites();
  const updatedFavourites = [];

  for (let i = 0; i < favourites.length; i++) {
    if (favourites[i].id !== showId) {
      updatedFavourites.push(favourites[i]);
    }
  }

  saveFavourites(updatedFavourites);
}

/**
 * Toggles a show in or out of favourites and refreshes the page UI.
 */
function toggleFavourite(show) {
  if (isFavourite(show.id)) {
    removeFavourite(show.id);
  } else {
    addFavourite(show);
  }

  displayFavourites();
  updateFavouriteButtons();
  updateFavouritesCount();
}

/**
 * Updates the favourite count badges in the navigation bar.
 */
function updateFavouritesCount() {
  const count = getFavourites().length;
  const navCount = document.getElementById("nav-favourites-count");
  const mobileCount = document.getElementById("mobile-favourites-count");

  if (navCount) {
    navCount.textContent = count;
  }
  if (mobileCount) {
    mobileCount.textContent = count;
  }
}

/**
 * Updates the appearance and text of every Favourite button on the page.
 */
function updateFavouriteButtons() {
  const buttons = document.querySelectorAll("[data-fav-id]");

  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i];
    const showId = Number(button.getAttribute("data-fav-id"));
    const saved = isFavourite(showId);

    if (saved) {
      button.textContent = "Remove Favourite";
      button.classList.remove("bg-main-bg", "hover:bg-primary-accent");
      button.classList.add("bg-secondary-accent", "hover:opacity-90");
    } else {
      button.textContent = "Add to Favourites";
      button.classList.remove("bg-secondary-accent", "hover:opacity-90");
      button.classList.add("bg-main-bg", "hover:bg-primary-accent");
    }
  }
}

/**
 * Renders the saved favourite shows inside the Favourites section.
 */
function displayFavourites() {
  const favouritesGrid = document.getElementById("favourites-grid");
  const emptyMessage = document.getElementById("favourites-empty");

  if (!favouritesGrid || !emptyMessage) {
    return;
  }

  const favourites = getFavourites();
  favouritesGrid.innerHTML = "";

  if (favourites.length === 0) {
    emptyMessage.classList.remove("hidden");
    return;
  }

  emptyMessage.classList.add("hidden");

  for (let i = 0; i < favourites.length; i++) {
    const card = createShowCard(favourites[i]);
    favouritesGrid.appendChild(card);
  }
}
