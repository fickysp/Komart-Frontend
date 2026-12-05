const searchInput = document.getElementById("searchInput");
const chipAll = document.getElementById("chipAll");
const chipPopular = document.getElementById("chipPopular");
const seeAll = document.getElementById("seeAll");
const emptySearch = document.getElementById("emptySearch");
const menuList = document.getElementById("menuList");
const menuItems = document.getElementsByClassName("menu-item");
const emptyBanner = document.getElementById("emptyBanner");
const queueCard = document.getElementById("queueCard");

let popularOnly = false;

function showMenus() {
  let html = "";
  const menus = getMenus();
  for (let i = 0; i < menus.length; i++) {
    const menu = menus[i];
    html = html + menuCard(menu, menu.store + " | " + menu.category);
  }
  menuList.innerHTML = html;
  bindCards();
}

function queueInfo(order) {
  if (order.status === "Menunggu") {
    const ahead = peopleAhead(order);
    let rest = ahead + " antrean lagi";
    if (ahead === 0) {
      rest = "Giliranmu berikutnya";
    }
    return { rest: rest, time: "±" + ((ahead + 1) * MINUTES_EACH) + " menit", progress: Math.round(100 / (ahead + 2)) };
  } else if (order.status === "Diproses") {
    return { rest: "Pesananmu sedang dibuat", time: "Sebentar lagi siap", progress: 75 };
  } else {
    return { rest: "Pesanan siap diambil", time: "Tunjukkan kode QR di detail pesanan", progress: 100 };
  }
}

function showQueue() {
  updateOrders();
  const order = getOrder();

  if (order === null) {
    emptyBanner.classList.remove("d-none");
    queueCard.classList.add("d-none");
    return;
  }

  emptyBanner.classList.add("d-none");
  queueCard.classList.remove("d-none");

  const info = queueInfo(order);

  document.getElementById("queueStore").textContent = order.storeName;
  document.getElementById("queueNumber").textContent = queueText(order.queueNumber);
  document.getElementById("queueServing").textContent = servingNow(order);
  document.getElementById("queueRest").textContent = info.rest;
  document.getElementById("queueTime").textContent = info.time;
  document.getElementById("queueFill").style.width = info.progress + "%";
  document.getElementById("queueLink").href = "detail_pesanan.html?id=" + order.id;

  const chip = document.getElementById("queueChip");
  const icon = document.getElementById("queueIcon");
  const text = document.getElementById("queueStatus");
  setStatus(chip, icon, text, order.status);
  updateBadge();
}

function filterMenu() {
  const keyword = searchInput.value.toLowerCase().trim();
  let visibleCount = 0;

  for (let i = 0; i < menuItems.length; i++) {
    const item = menuItems[i];
    const menuName = item.dataset.name.toLowerCase();
    const storeName = item.dataset.store.toLowerCase();
    const isPopular = item.dataset.popular === "yes";

    let isMatch = false;
    if (menuName.includes(keyword) || storeName.includes(keyword)) {
      isMatch = true;
    }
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
  filterMenu();
}

chipAll.addEventListener("click", function () {
  selectChip(false);
});

chipPopular.addEventListener("click", function () {
  selectChip(true);
});

seeAll.addEventListener("click", function (event) {
  event.preventDefault();
  searchInput.value = "";
  selectChip(false);
});

searchInput.addEventListener("input", function () {
  filterMenu();
});

showMenus();
showQueue();

setInterval(function () {
  showQueue();
}, 5000);
