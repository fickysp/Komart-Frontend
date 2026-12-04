let currentStore = null;

function getStore() {
  const params = new URLSearchParams(window.location.search);
  return findStore(params.get("store"));
}

function showStore(store) {
  document.title = store.name + " | Komart";
  document.getElementById("storeTitle").textContent = store.name;
  document.getElementById("storeImage").src = "./assets/Toko" + store.id + ".jpg";
  document.getElementById("storeImage").alt = store.name;
  document.getElementById("storeDesc").textContent = store.desc;
  document.getElementById("storeRating").textContent = store.rating;
  document.getElementById("storeHours").textContent = store.hours;

  const storeStatus = document.getElementById("storeStatus");
  if (storeOpen(store.name)) {
    storeStatus.textContent = "Buka";
    storeStatus.classList.remove("closed");
  } else {
    storeStatus.textContent = "Tutup";
    storeStatus.classList.add("closed");
  }
}

function showQueue() {
  updateOrders();
  currentStore = getStore();
  const store = currentStore;
  document.getElementById("statQueue").textContent = store.queue;
  document.getElementById("statServing").textContent = servingText(store.serving);
  document.getElementById("statTime").textContent = "±" + (store.queue * MINUTES_EACH);

  const myQueue = document.getElementById("myQueue");
  const order = getOrder();
  myQueue.classList.add("d-none");

  if (order === null || order.storeName !== store.name) {
    return;
  }

  document.getElementById("myNumber").textContent = queueText(order.queueNumber) + " (" + order.status + ")";
  myQueue.href = "detail_pesanan.html?id=" + order.id;
  myQueue.classList.remove("d-none");
}

function showMenus(store) {
  let html = "";
  let count = 0;
  const menus = storeMenus(store);
  for (let i = 0; i < menus.length; i++) {
    const menu = menus[i];
    html = html + menuCard(menu, menu.category + " | " + menu.time);
    count = count + 1;
  }
  document.getElementById("menuList").innerHTML = html;
  document.getElementById("menuCount").textContent = count + " menu";
  bindCards();

  if (count === 0) {
    document.getElementById("emptyMenu").classList.remove("d-none");
  }
}

function updateBar() {
  const cart = getCart();
  const cartBar = document.getElementById("cartBar");

  if (cart.length === 0) {
    cartBar.classList.add("d-none");
    return;
  }

  document.getElementById("barCount").textContent = cart.length + " menu dari " + cart[0].store;
  document.getElementById("barTotal").textContent = formatRupiah(getSubtotal(cart));
  cartBar.classList.remove("d-none");
}

function showPage() {
  currentStore = getStore();

  if (currentStore === null) {
    window.location.href = "antrean_toko.html";
    return;
  }

  showStore(currentStore);
  showQueue();
  showMenus(currentStore);
  updateBar();

  setInterval(function () {
    showQueue();
  }, 5000);
}

modalBox.addEventListener("hidden.bs.modal", function () {
  updateBar();
});

showPage();
