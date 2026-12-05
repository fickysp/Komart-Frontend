const searchInput = document.getElementById("searchInput");
const chipAll = document.getElementById("chipAll");
const chipPopular = document.getElementById("chipPopular");
const emptySearch = document.getElementById("emptySearch");
const storeList = document.getElementById("storeList");
const storeItems = document.getElementsByClassName("store-item");

let popularOnly = false;

function storeCard(store) {
  let badge = "";
  let popular = "no";
  if (store.popular) {
    popular = "yes";
    badge = `
      <span class="fire-badge">
        <span class="icon">local_fire_department</span>
      </span>`;
  }

  let statusText = "Buka";
  let openClass = "open-status";
  if (storeOpen(store.name) === false) {
    statusText = "Tutup";
    openClass = "open-status closed";
  }

  return `
    <div class="col-12 col-sm-6 col-lg-3 store-item" data-name="${store.name}" data-popular="${popular}">
      <article class="store-card" data-id="${store.id}" tabindex="0" role="button" aria-label="Buka ${store.name}">
        <div class="position-relative">
          <img src="./assets/Toko${store.id}.jpg" alt="${store.name}" class="store-img">
          ${badge}
        </div>
        <h3 class="store-name">${store.name}</h3>
        <p class="store-desc">${store.desc}</p>
        <div class="store-rating">
          <span class="rating">
            <span class="icon star">star</span>
            ${store.rating}
          </span>
          <span class="${openClass}">${statusText}</span>
        </div>
        <div class="store-bottom">
          <span class="store-queue">Antrean: <span class="queue-count">${store.queue}</span></span>
          <span class="store-hours">
            <span class="icon">schedule</span>
            ${store.hours}
          </span>
        </div>
      </article>
    </div>`;
}

function openStore(storeId) {
  window.location.href = "detail_toko.html?store=" + storeId;
}

function showStores() {
  let html = "";
  for (let i = 0; i < STORE_LIST.length; i++) {
    html = html + storeCard(findStore(STORE_LIST[i].id));
  }
  storeList.innerHTML = html;

  const cards = document.getElementsByClassName("store-card");
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    card.addEventListener("click", function () {
      openStore(card.dataset.id);
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openStore(card.dataset.id);
      }
    });
  }
}

function filterStores() {
  const keyword = searchInput.value.toLowerCase().trim();
  let visibleCount = 0;

  for (let i = 0; i < storeItems.length; i++) {
    const item = storeItems[i];
    const storeName = item.dataset.name.toLowerCase();
    const isPopular = item.dataset.popular === "yes";

    let isMatch = storeName.includes(keyword);
    if (popularOnly === true && isPopular === false) {
      isMatch = false;
    }

    if (isMatch) {
      item.classList.remove("d-none");
      visibleCount = visibleCount + 1;
    } else {
      item.classList.add("d-none");
    }
  }

  if (visibleCount === 0) {
    emptySearch.classList.remove("d-none");
  } else {
    emptySearch.classList.add("d-none");
  }
}

function selectChip(onlyPopular) {
  popularOnly = onlyPopular;
  if (onlyPopular) {
    chipPopular.classList.add("active");
    chipAll.classList.remove("active");
  } else {
    chipAll.classList.add("active");
    chipPopular.classList.remove("active");
  }
  filterStores();
}

chipAll.addEventListener("click", function () {
  selectChip(false);
});

chipPopular.addEventListener("click", function () {
  selectChip(true);
});

searchInput.addEventListener("input", function () {
  filterStores();
});

showStores();
