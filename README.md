# FreeFlix – TV Show Finder

## 1. Project Introduction

FreeFlix is a responsive, single-page TV show discovery web application built with HTML5, Tailwind CSS, and Vanilla JavaScript. It fetches live television show data from the public TVmaze API and allows users to browse, search, inspect show details, and save favourite shows locally in their browser.

## 2. Purpose of FreeFlix

FreeFlix was created as a first-year Computer Science university project to demonstrate practical front-end web development skills using clean, easy-to-read code without complex frameworks or backend databases.

## 3. Features

- **Responsive Navigation Bar**: Includes links to Home, Discover, Favourites (with live saved count), and Search, plus a collapsible mobile menu.
- **Hero Search Section**: Allows users to search TV shows by name with Search button click, Enter key support, empty input validation, and loading indicators.
- **Trending Shows**: Displays top-rated series loaded from TVmaze.
- **Explore by Genre**: Filters shows across eight genres (Action, Drama, Comedy, Crime, Thriller, Romance, Science Fiction, and Adventure).
- **All Shows Grid & Load More**: Displays shows in a responsive grid (2 columns on mobile, 3–4 on tablet, 5–6 on desktop) with a Load More button.
- **Show Details Modal**: Displays poster, title, genres, rating, release date, language, country, network, official website (when available), summary, and main cast.
- **Favourites with Local Storage**: Lets users add or remove favourite shows and keeps them saved across page refreshes using browser Local Storage.
- **Graceful Fallbacks**: Handles missing posters, missing ratings, unavailable API fields, empty search results, and network errors.

## 4. Technologies Used

- **HTML5**: Semantic page structure.
- **Tailwind CSS (CLI build)**: Utility-first styling, custom dark-theme palette, and responsive layouts.
- **Vanilla JavaScript (ES6+)**: `async/await` API calls, DOM manipulation, filtering, and event handling.
- **TVmaze API**: Live TV show metadata, search, and cast information.
- **Browser Local Storage**: Persistent storage for user favourites.
- **Google Fonts**: `Poppins` (headings/logo) and `Inter` (body text).

## 5. API Information

FreeFlix uses the official [TVmaze API](https://www.tvmaze.com/api), which requires no API key and provides data under the CC BY-SA licence:

- **Show Catalogue**: `https://api.tvmaze.com/shows?page=PAGE`
- **Search Shows**: `https://api.tvmaze.com/search/shows?q=SEARCH_QUERY`
- **Show Details**: `https://api.tvmaze.com/shows/SHOW_ID`
- **Show Cast**: `https://api.tvmaze.com/shows/SHOW_ID/cast`

## 6. Project Folder Structure

```text
FreeFlix/
│
├── index.html
│
├── src/
│   └── input.css
│
├── css/
│   └── output.css
│
├── js/
│   ├── app.js
│   ├── api.js
│   ├── search.js
│   └── favourites.js
│
├── assets/
│   └── images/
│       └── no-poster.svg
│
├── README.md
├── REFERENCES.md
└── package.json
```

## 7. Installation Instructions

1. Ensure [Node.js](https://nodejs.org/) (LTS) is installed on your computer.
2. Open a terminal inside the `FreeFlix/` folder.
3. Install the Tailwind CSS dependencies:

```bash
npm install
```

4. Build the compiled CSS file (`css/output.css`):

```bash
npm run build:css
```

For automatic CSS rebuilding while editing HTML or `src/input.css`, run:

```bash
npm run watch:css
```

## 8. How to Run the Website

- **Quickest way**: Open `index.html` directly in your web browser (once `css/output.css` is built).
- **Recommended local server**: Run a simple local static server from inside `FreeFlix/` (for example, VS Code Live Server or `npx serve .`) and visit the local URL shown in your terminal.

## 9. References

See [REFERENCES.md](./REFERENCES.md) for the full APA 7th edition reference list.
