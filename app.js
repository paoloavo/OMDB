const API_KEY = "4f5a8c6a";
const searchInput = document.getElementById("search-input");
const resultsEl = document.getElementById("results");
const paginationEl = document.getElementById("pagination");
const modalContainer = document.getElementById("details-container");
const modalContent = document.getElementById("details");

let currentPage = 1;
let currentQuery = "";

/* ============================
    CERCA FILM
============================ */
searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") startSearch();
});

function startSearch() {
  currentQuery = searchInput.value.trim();
  currentPage = 1;
  loadMovies();
}

/* ============================
    CHIAMATA API FILM
============================ */
async function loadMovies() {
  if (!currentQuery) return;

  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${currentQuery}&page=${currentPage}`;
  const res = await fetch(url);
  const data = await res.json();

  resultsEl.innerHTML = "";

  if (!data.Search) {
    resultsEl.innerHTML = `<p>Nessun risultato trovato.</p>`;
    paginationEl.innerHTML = "";
    return;
  }

  renderMovies(data.Search);
  renderPagination(data.totalResults);
}

/* ============================
    RENDER MOVIE CARDS
============================ */
function renderMovies(movies) {
  const template = document.getElementById("card-template");

  movies.forEach(movie => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".card").dataset.id = movie.imdbID;
    clone.querySelector(".poster").src = movie.Poster !== "N/A" ? movie.Poster : "";
    clone.querySelector(".poster").alt = movie.Title;
    clone.querySelector(".title").textContent = movie.Title;
    clone.querySelector(".year").textContent = movie.Year;

    clone.querySelector(".details-btn").addEventListener("click", () => {
      loadDetails(movie.imdbID);
    });

    resultsEl.appendChild(clone);
  });
}

/* ============================
    PAGINAZIONE
============================ */
function renderPagination(totalResults) {
  const totalPages = Math.ceil(totalResults / 10);
  paginationEl.innerHTML = "";

  if (totalPages <= 1) return;

  if (currentPage > 1) {
    const prev = document.createElement("button");
    prev.textContent = "← Precedente";
    prev.onclick = () => {
      currentPage--;
      loadMovies();
    };
    paginationEl.appendChild(prev);
  }

  if (currentPage < totalPages) {
    const next = document.createElement("button");
    next.textContent = "Successiva →";
    next.onclick = () => {
      currentPage++;
      loadMovies();
    };
    paginationEl.appendChild(next);
  }
}

/* ============================
    DETTAGLI FILM
============================ */
async function loadDetails(id) {
  const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`);
  const data = await res.json();

  modalContent.innerHTML = `
    <h2>${data.Title}</h2>
    <p><strong>Anno:</strong> ${data.Year}</p>
    <p><strong>Genere:</strong> ${data.Genre}</p>
    <p><strong>Trama:</strong> ${data.Plot}</p>
    <button id="close-modal" class="details-btn">Chiudi</button>
  `;

  modalContainer.style.display = "flex";

  document.getElementById("close-modal").onclick = () => {
    modalContainer.style.display = "none";
  };
}

/* chiudi modale cliccando sullo sfondo */
modalContainer.addEventListener("click", e => {
  if (e.target === modalContainer) modalContainer.style.display = "none";
});
