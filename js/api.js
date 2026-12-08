// js/api.js
// Handles all requests to the TVmaze API and formats the returned show data.

const TVMAZE_BASE_URL = "https://api.tvmaze.com";
const FALLBACK_POSTER = "./assets/images/no-poster.svg";

// Simple cache to avoid requesting the same show details multiple times
const showDetailsCache = {};

/**
 * Removes HTML tags from a TVmaze summary string so it displays safely as plain text.
 */
function stripHtmlTags(htmlText) {
  if (!htmlText) {
    return "";
  }
  const tempElement = document.createElement("div");
  tempElement.innerHTML = htmlText;
  return tempElement.textContent.trim();
}

/**
 * Converts a raw TVmaze show object into a simple, consistent object for FreeFlix.
 * Handles missing fields such as posters, ratings, and release dates.
 */
function formatShowData(rawShow) {
  let posterUrl = FALLBACK_POSTER;
  if (rawShow.image && rawShow.image.medium) {
    posterUrl = rawShow.image.medium;
  } else if (rawShow.image && rawShow.image.original) {
    posterUrl = rawShow.image.original;
  }

  let releaseYear = "N/A";
  if (rawShow.premiered && rawShow.premiered.length >= 4) {
    releaseYear = rawShow.premiered.slice(0, 4);
  }

  let ratingValue = null;
  if (rawShow.rating && rawShow.rating.average !== null && rawShow.rating.average !== undefined) {
    ratingValue = rawShow.rating.average;
  }

  const genresList = Array.isArray(rawShow.genres) ? rawShow.genres : [];

  let networkName = "";
  let countryName = "";
  if (rawShow.network) {
    networkName = rawShow.network.name || "";
    if (rawShow.network.country && rawShow.network.country.name) {
      countryName = rawShow.network.country.name;
    }
  } else if (rawShow.webChannel) {
    networkName = rawShow.webChannel.name || "";
    if (rawShow.webChannel.country && rawShow.webChannel.country.name) {
      countryName = rawShow.webChannel.country.name;
    }
  }

  return {
    id: rawShow.id,
    name: rawShow.name || "Untitled Show",
    poster: posterUrl,
    year: releaseYear,
    premiered: rawShow.premiered || "",
    genres: genresList,
    rating: ratingValue,
    language: rawShow.language || "",
    network: networkName,
    country: countryName,
    officialSite: rawShow.officialSite || "",
    summary: stripHtmlTags(rawShow.summary)
  };
}

/**
 * Fetches a page of TV shows from the TVmaze /shows endpoint.
 */
async function fetchShowsByPage(pageNumber) {
  const url = TVMAZE_BASE_URL + "/shows?page=" + pageNumber;
  const response = await fetch(url);

  // TVmaze returns 404 when there are no more pages in the catalogue
  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error("Could not load shows from TVmaze (status " + response.status + ").");
  }

  const rawShows = await response.json();
  const formattedShows = [];

  for (let i = 0; i < rawShows.length; i++) {
    formattedShows.push(formatShowData(rawShows[i]));
  }

  return formattedShows;
}

/**
 * Searches TVmaze for shows matching the given query text.
 */
async function searchShowsFromApi(query) {
  const encodedQuery = encodeURIComponent(query);
  const url = TVMAZE_BASE_URL + "/search/shows?q=" + encodedQuery;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Search request failed (status " + response.status + ").");
  }

  const searchResults = await response.json();
  const formattedShows = [];

  // TVmaze search returns items in the format: { score: ..., show: { ... } }
  for (let i = 0; i < searchResults.length; i++) {
    if (searchResults[i].show) {
      formattedShows.push(formatShowData(searchResults[i].show));
    }
  }

  return formattedShows;
}

/**
 * Fetches full details and cast for a single show ID.
 */
async function fetchShowDetailsAndCast(showId) {
  if (showDetailsCache[showId]) {
    return showDetailsCache[showId];
  }

  const showUrl = TVMAZE_BASE_URL + "/shows/" + showId;
  const castUrl = TVMAZE_BASE_URL + "/shows/" + showId + "/cast";

  const showResponse = await fetch(showUrl);
  if (!showResponse.ok) {
    throw new Error("Could not load show details (status " + showResponse.status + ").");
  }

  const rawShow = await showResponse.json();
  const showData = formatShowData(rawShow);

  // Fetch cast separately; if cast fails, we can still display the show details
  let castList = [];
  try {
    const castResponse = await fetch(castUrl);
    if (castResponse.ok) {
      const rawCast = await castResponse.json();
      const maxCast = Math.min(rawCast.length, 6);
      for (let i = 0; i < maxCast; i++) {
        const personName = rawCast[i].person ? rawCast[i].person.name : "";
        const characterName = rawCast[i].character ? rawCast[i].character.name : "";
        if (personName) {
          castList.push({
            actor: personName,
            character: characterName
          });
        }
      }
    }
  } catch (castError) {
    castList = [];
  }

  const result = {
    show: showData,
    cast: castList
  };

  showDetailsCache[showId] = result;
  return result;
}
