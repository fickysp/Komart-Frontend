const modalBox = document.getElementById("menuModal");
const menuModal = new bootstrap.Modal(modalBox);
const modalImage = document.getElementById("modalImage");
const qtyValue = document.getElementById("qtyValue");
const modalTotal = document.getElementById("modalTotal");
const minusBtn = document.getElementById("minusBtn");
const plusBtn = document.getElementById("plusBtn");
const noteInput = document.getElementById("noteInput");
const dineBtn = document.getElementById("dineBtn");
const takeBtn = document.getElementById("takeBtn");
const addBtn = document.getElementById("addBtn");
const closedNote = document.getElementById("closedNote");
const conflictBox = document.getElementById("conflictBox");

let selectedMenu = null;
let quantity = 1;
let serveType = "Di Tempat";

function menuCard(menu, subText) {
  const isFavorite = getFavorites().includes(menu.id);
  const isClosed = storeOpen(menu.store) === false;

  let favClass = "fav-btn";
  if (isFavorite) {
    favClass = "fav-btn active";
  }

  let cardClass = "menu-card";
  let closedTag = "";
  if (isClosed) {
    cardClass = "menu-card closed";
    closedTag = '<span class="status cancel position-absolute top-0 start-0 m-2">Tutup</span>';
  }

  let popular = "no";
  if (menu.popular) {
    popular = "yes";
  }

  return `
    <div class="col-6 col-md-4 col-lg-3 menu-item" data-name="${menu.name}" data-store="${menu.store}" data-popular="${popular}">
      <article class="${cardClass}" data-id="${menu.id}" tabindex="0" role="button" aria-label="Pilih ${menu.name}">
        <div class="position-relative">
          <img src="${menu.image}" alt="${menu.name}" class="menu-img">
          ${closedTag}
          <button type="button" class="${favClass}" data-id="${menu.id}" aria-label="Favorit">
            <span class="icon">favorite</span>
          </button>
        </div>
        <h3 class="menu-name">${menu.name}</h3>
        <p class="menu-store">${subText}</p>
        <div class="menu-foot">
          <span class="rating">
            <span class="icon star">star</span>
            ${menu.rating} | ${menu.sold} terjual
          </span>
          <span class="menu-price">${formatRupiah(menu.price)}</span>
        </div>
      </article>
    </div>`;
}

function toggleFavorite(button) {
  const favorites = getFavorites();
  const menuId = button.dataset.id;
  const index = favorites.indexOf(menuId);

  if (index === -1) {
    favorites.push(menuId);
    button.classList.add("active");
    showToast("Ditambahkan ke favorit");
  } else {
    favorites.splice(index, 1);
    button.classList.remove("active");
    showToast("Dihapus dari favorit");
  }

  saveFavorites(favorites);
}

function bindCards() {
  const cards = document.getElementsByClassName("menu-card");
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    card.addEventListener("click", function () {
      openDialog(findMenu(card.dataset.id));
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDialog(findMenu(card.dataset.id));
      }
    });
  }

  const favButtons = document.getElementsByClassName("fav-btn");
  for (let i = 0; i < favButtons.length; i++) {
    const button = favButtons[i];
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      toggleFavorite(button);
    });
    button.addEventListener("keydown", function (event) {
      event.stopPropagation();
    });
  }
}

function updateQty() {
  qtyValue.textContent = quantity;
  modalTotal.textContent = formatRupiah(selectedMenu.price * quantity);
  if (quantity <= 1) {
    minusBtn.disabled = true;
  } else {
    minusBtn.disabled = false;
  }
  if (quantity >= MAX_QTY) {
    plusBtn.disabled = true;
  } else {
    plusBtn.disabled = false;
  }
}

function selectServe(type) {
  serveType = type;
  if (type === "Di Tempat") {
    dineBtn.classList.add("active");
    takeBtn.classList.remove("active");
  } else {
    takeBtn.classList.add("active");
    dineBtn.classList.remove("active");
  }
}

function showClosed(menu) {
  const store = findStore(menu.store);

  if (storeOpen(menu.store)) {
    closedNote.classList.add("d-none");
    addBtn.disabled = false;
  } else {
    document.getElementById("closedText").textContent = menu.store + " sedang tutup. Jam buka " + store.hours + ".";
    closedNote.classList.remove("d-none");
    addBtn.disabled = true;
  }
}

function openDialog(menu) {
  selectedMenu = menu;

  modalImage.src = menu.image;
  modalImage.alt = menu.name;
  document.getElementById("modalName").textContent = menu.name;
  document.getElementById("modalStore").textContent = menu.store + " | " + menu.category;
  document.getElementById("modalRating").textContent = menu.rating;
  document.getElementById("modalSold").textContent = menu.sold + " terjual";
  document.getElementById("modalTime").textContent = menu.time;

  quantity = 1;
  noteInput.value = "";
  conflictBox.classList.add("d-none");
  selectServe("Di Tempat");
  updateQty();
  showClosed(menu);

  menuModal.show();
}

function putMenu(cart) {
  const note = noteInput.value.trim();
  let found = false;
  let message = selectedMenu.name + " masuk ke keranjang";

  for (let i = 0; i < cart.length; i++) {
    const sameMenu = cart[i].id === selectedMenu.id;
    const sameNote = cart[i].note === note;
    const sameServe = cart[i].serveType === serveType;
    if (sameMenu && sameNote && sameServe) {
      cart[i].quantity = cart[i].quantity + quantity;
      if (cart[i].quantity > MAX_QTY) {
        cart[i].quantity = MAX_QTY;
        message = "Maksimal " + MAX_QTY + " porsi untuk satu menu";
      }
      found = true;
    }
  }

  if (found === false) {
    cart.push({
      id: selectedMenu.id,
      name: selectedMenu.name,
      store: selectedMenu.store,
      price: selectedMenu.price,
      image: selectedMenu.image,
      quantity: quantity,
      note: note,
      serveType: serveType
    });
  }

  saveCart(cart);
  menuModal.hide();
  showToast(message);
}

function addMenu() {
  const cart = getCart();

  if (cart.length > 0 && cart[0].store !== selectedMenu.store) {
    document.getElementById("conflictText").textContent = "Keranjangmu berisi menu dari " + cart[0].store + ". Satu pesanan hanya bisa dari satu toko.";
    conflictBox.classList.remove("d-none");
    return;
  }

  putMenu(cart);
}

minusBtn.addEventListener("click", function () {
  if (quantity > 1) {
    quantity = quantity - 1;
    updateQty();
  }
});

plusBtn.addEventListener("click", function () {
  if (quantity < MAX_QTY) {
    quantity = quantity + 1;
    updateQty();
  }
});

dineBtn.addEventListener("click", function () {
  selectServe("Di Tempat");
});

takeBtn.addEventListener("click", function () {
  selectServe("Bungkus");
});

addBtn.addEventListener("click", function () {
  addMenu();
});

document.getElementById("keepBtn").addEventListener("click", function () {
  conflictBox.classList.add("d-none");
});

document.getElementById("swapBtn").addEventListener("click", function () {
  putMenu([]);
});
