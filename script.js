const CART_KEY = "komartCart";
const ORDER_KEY = "komartOrder";
const CHECKOUT_KEY = "komartCheckout";
const HISTORY_KEY = "komartHistory";
const NOTIF_KEY = "komartNotif";
const FAV_KEY = "komartFavorite";
const ADMIN_KEY = "komart_db";
const PENDING_KEY = "komart_pending_orders";
const MAX_QTY = 20;
const MINUTES_EACH = 5;
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

let toastTimer = null;

function readList(key) {
  const saved = localStorage.getItem(key);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function getCart() {
  return readList(CART_KEY);
}

function saveCart(cart) {
  saveList(CART_KEY, cart);
  updateBadge();
}

function getHistory() {
  return readList(HISTORY_KEY);
}

function saveHistory(history) {
  saveList(HISTORY_KEY, history);
}

function getNotifs() {
  return readList(NOTIF_KEY);
}

function saveNotifs(notifs) {
  saveList(NOTIF_KEY, notifs);
  updateBadge();
}

function getFavorites() {
  return readList(FAV_KEY);
}

function saveFavorites(favorites) {
  saveList(FAV_KEY, favorites);
}

function getCheckout() {
  const saved = localStorage.getItem(CHECKOUT_KEY);
  if (saved === null) {
    return null;
  }
  return JSON.parse(saved);
}

function saveCheckout(checkout) {
  localStorage.setItem(CHECKOUT_KEY, JSON.stringify(checkout));
}

function getOrder() {
  const saved = localStorage.getItem(ORDER_KEY);
  if (saved === null) {
    return null;
  }
  return JSON.parse(saved);
}

function saveOrder(order) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

function removeOrder() {
  localStorage.removeItem(ORDER_KEY);
}

function unreadCount() {
  const notifs = getNotifs();
  let count = 0;
  for (let i = 0; i < notifs.length; i++) {
    if (notifs[i].read === false) {
      count = count + 1;
    }
  }
  return count;
}

function updateBadge() {
  const badges = document.getElementsByClassName("cart-badge");
  const count = getCart().length;
  for (let i = 0; i < badges.length; i++) {
    badges[i].textContent = count;
    if (count > 0) {
      badges[i].classList.remove("d-none");
    } else {
      badges[i].classList.add("d-none");
    }
  }

  const dots = document.getElementsByClassName("bell-dot");
  for (let i = 0; i < dots.length; i++) {
    if (unreadCount() > 0) {
      dots[i].classList.remove("d-none");
    } else {
      dots[i].classList.add("d-none");
    }
  }
}

function addNotif(title, text, icon, orderId) {
  const notifs = getNotifs();
  notifs.unshift({
    title: title,
    text: text,
    icon: icon,
    orderId: orderId,
    date: new Date().toISOString(),
    read: false
  });
  saveNotifs(notifs);
}

function getStores(cart) {
  const stores = [];
  for (let i = 0; i < cart.length; i++) {
    if (stores.includes(cart[i].store) === false) {
      stores.push(cart[i].store);
    }
  }
  return stores;
}

function getSubtotal(cart) {
  let subtotal = 0;
  for (let i = 0; i < cart.length; i++) {
    subtotal = subtotal + cart[i].price * cart[i].quantity;
  }
  return subtotal;
}

function formatRupiah(number) {
  return "Rp" + number.toLocaleString("id-ID");
}

function safeText(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function padNumber(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

function formatDate(isoText) {
  const date = new Date(isoText);
  return date.getDate() + " " + MONTHS[date.getMonth()] + " " + date.getFullYear();
}

function shortDate(isoText) {
  const date = new Date(isoText);
  return date.getDate() + " " + MONTHS_SHORT[date.getMonth()] + " " + date.getFullYear();
}

function monthYear(isoText) {
  const date = new Date(isoText);
  return MONTHS[date.getMonth()] + " " + date.getFullYear();
}

function formatHour(isoText) {
  const date = new Date(isoText);
  return padNumber(date.getHours()) + "." + padNumber(date.getMinutes());
}

function formatTime(isoText) {
  const date = new Date(isoText);
  return formatHour(isoText) + "." + padNumber(date.getSeconds());
}

function makeId(date) {
  const year = date.getFullYear();
  const month = padNumber(date.getMonth() + 1);
  const day = padNumber(date.getDate());
  const hour = padNumber(date.getHours());
  const minute = padNumber(date.getMinutes());
  const second = padNumber(date.getSeconds());
  return "wj1590" + year + month + day + hour + minute + second;
}

function queueText(number) {
  if (number < 10) {
    return "A-0" + number;
  }
  return "A-" + number;
}

function servingText(number) {
  if (number < 10) {
    return "A-0" + number;
  }
  return "A-" + number;
}

function getAdmin() {
  const saved = localStorage.getItem(ADMIN_KEY);
  if (saved === null) {
    return null;
  }
  return JSON.parse(saved);
}

function saveAdmin(db) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(db));
}

function adminOrder(order) {
  const date = new Date(order.date);
  const notes = [];
  const items = [];

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    let desc = serveLabel(item.serveType);
    if (item.note !== "") {
      notes.push(item.note);
      desc = "Catatan: " + item.note + " (" + serveLabel(item.serveType) + ")";
    }
    items.push({
      name: item.name,
      desc: desc,
      cat: "Menu",
      qty: item.quantity,
      price: item.price,
      img: item.image
    });
  }

  let payMethod = order.method;
  let payStatus = "Lunas";
  if (order.method === "Bayar di kasir") {
    payMethod = "Tunai";
    payStatus = "Belum dibayar";
  }

  let note = "Tidak ada catatan khusus.";
  if (notes.length > 0) {
    note = notes.join("; ");
  }

  return {
    id: order.id,
    no: queueText(order.queueNumber),
    customer: order.customerName,
    phone: order.customerPhone + " | Online",
    time: padNumber(date.getHours()) + ":" + padNumber(date.getMinutes()),
    readyTime: "",
    status: "Menunggu",
    payMethod: payMethod,
    payStatus: payStatus,
    trxId: "TRX-" + order.id,
    note: note,
    items: items
  };
}

function sendOrder(order) {
  const db = getAdmin();
  const newOrder = adminOrder(order);

  if (db === null) {
    const pending = readList(PENDING_KEY);
    pending.push(newOrder);
    saveList(PENDING_KEY, pending);
    return;
  }

  let exists = false;
  for (let i = 0; i < db.orders.length; i++) {
    if (db.orders[i].id === order.id) {
      exists = true;
    }
  }

  if (exists === false) {
    db.orders.push(newOrder);
    saveAdmin(db);
  }
}

function completeOrder() {
  const cart = getCart();
  const checkout = getCheckout();
  const history = getHistory();
  const now = new Date();
  const subtotal = getSubtotal(cart);
  const queueNumber = 14 + history.length;

  let payStatus = "Lunas";
  if (checkout.method === "Bayar di kasir") {
    payStatus = "Menunggu";
  }

  const order = {
    id: makeId(now),
    code: "Ordr" + (101 + history.length),
    date: now.toISOString(),
    storeName: cart[0].store,
    items: cart,
    subtotal: subtotal,
    total: subtotal,
    customerName: checkout.name,
    customerPhone: checkout.phone,
    customerEmail: checkout.email,
    method: checkout.method,
    payStatus: payStatus,
    queueNumber: queueNumber,
    servingNumber: queueNumber - 1,
    status: "Menunggu",
    seenStatus: "Menunggu"
  };

  history.unshift(order);
  saveHistory(history);
  saveOrder(order);
  sendOrder(order);
  saveCart([]);
  addNotif("Pesanan dibuat", "Nomor antreanmu " + queueText(queueNumber) + " di " + order.storeName + ".", "receipt_long", order.id);

  return order;
}

function statusNotif(order) {
  const number = queueText(order.queueNumber);

  if (order.status === "Diproses") {
    addNotif("Pesanan sedang dibuat", order.storeName + " sedang menyiapkan pesanan " + number + ".", "skillet", order.id);
  } else if (order.status === "Siap diambil") {
    addNotif("Pesanan siap diambil", "Ambil pesanan " + number + " di " + order.storeName + " dan tunjukkan kode QR.", "room_service", order.id);
  } else if (order.status === "Selesai") {
    addNotif("Pesanan selesai", "Terima kasih, pesanan " + number + " sudah diterima. Selamat menikmati.", "check_circle", order.id);
  } else if (order.status === "Dibatalkan") {
    addNotif("Pesanan dibatalkan", "Pesanan " + number + " di " + order.storeName + " dibatalkan.", "cancel", order.id);
  }
}

function updateOrders() {
  const history = getHistory();
  let changed = false;

  for (let i = 0; i < history.length; i++) {
    const order = history[i];
    if (order.seenStatus === undefined) {
      order.seenStatus = order.status;
      changed = true;
    }
    if (order.status !== order.seenStatus) {
      statusNotif(order);
      order.seenStatus = order.status;
      changed = true;
    }
  }

  if (changed) {
    saveHistory(history);
  }

  syncOrder(history);
}

function syncOrder(history) {
  const active = getOrder();
  if (active === null) {
    return;
  }

  let latest = null;
  for (let i = 0; i < history.length; i++) {
    if (history[i].id === active.id) {
      latest = history[i];
    }
  }

  if (latest === null || latest.status === "Selesai" || latest.status === "Dibatalkan") {
    removeOrder();
  } else {
    saveOrder(latest);
  }
}

function peopleAhead(order) {
  const db = getAdmin();
  if (db === null) {
    return order.queueNumber - order.servingNumber;
  }

  let count = 0;
  for (let i = 0; i < db.orders.length; i++) {
    if (db.orders[i].id === order.id) {
      return count;
    }
    if (db.orders[i].status === "Menunggu" || db.orders[i].status === "Diproses") {
      count = count + 1;
    }
  }
  return count;
}

function servingNow(order) {
  if (order.status !== "Menunggu") {
    return queueText(order.queueNumber);
  }

  const db = getAdmin();
  if (db !== null) {
    for (let i = 0; i < db.orders.length; i++) {
      if (db.orders[i].status === "Diproses") {
        return db.orders[i].no;
      }
    }
  }

  return servingText(order.queueNumber - 1);
}

function cancelAdmin(order) {
  const db = getAdmin();

  if (db === null) {
    const pending = readList(PENDING_KEY);
    const remaining = [];
    for (let i = 0; i < pending.length; i++) {
      if (pending[i].id !== order.id) {
        remaining.push(pending[i]);
      }
    }
    saveList(PENDING_KEY, remaining);
    return;
  }

  let index = -1;
  for (let i = 0; i < db.orders.length; i++) {
    if (db.orders[i].id === order.id) {
      index = i;
    }
  }
  if (index === -1) {
    return;
  }

  const removed = db.orders.splice(index, 1)[0];
  const now = new Date();

  let payStatus = "Belum dibayar";
  let refundInfo = "Tidak ada pengembalian dana karena pesanan belum dibayar.";
  if (removed.payStatus === "Lunas") {
    payStatus = "Dikembalikan (Refund)";
    refundInfo = "Dana sebesar " + formatRupiah(order.total) + " dikembalikan ke " + removed.payMethod + " pelanggan.";
  }

  const items = [];
  for (let i = 0; i < removed.items.length; i++) {
    items.push({ name: removed.items[i].name, qty: removed.items[i].qty, price: removed.items[i].price });
  }

  db.history.unshift({
    id: removed.id,
    no: removed.no,
    customer: removed.customer,
    phone: removed.phone,
    orderTime: removed.time,
    endTime: padNumber(now.getHours()) + ":" + padNumber(now.getMinutes()),
    status: "Dibatalkan",
    payMethod: removed.payMethod,
    payStatus: payStatus,
    trxId: removed.trxId,
    customerNote: removed.note,
    cancelReason: "Dibatalkan oleh pelanggan",
    refundInfo: refundInfo,
    items: items
  });

  saveAdmin(db);
}

function serveLabel(serveType) {
  if (serveType === "Di Tempat") {
    return "Di tempat";
  }
  return "Bungkus";
}

function statusClass(status) {
  if (status === "Diproses") {
    return "process";
  } else if (status === "Siap diambil" || status === "Lunas") {
    return "paid";
  } else if (status === "Selesai" || status === "Dikembalikan" || status === "Refund") {
    return "done";
  } else if (status === "Dibatalkan" || status === "Batal") {
    return "cancel";
  } else {
    return "waiting";
  }
}

function statusIcon(status) {
  if (status === "Diproses") {
    return "skillet";
  } else if (status === "Siap diambil") {
    return "room_service";
  } else if (status === "Selesai" || status === "Lunas") {
    return "check_circle";
  } else if (status === "Dikembalikan" || status === "Refund") {
    return "undo";
  } else if (status === "Dibatalkan" || status === "Batal") {
    return "cancel";
  } else {
    return "schedule";
  }
}

function setStatus(chip, icon, text, status) {
  chip.className = "status " + statusClass(status);
  icon.textContent = statusIcon(status);
  text.textContent = status;
}

function toMinutes(timeText) {
  const parts = timeText.split(".");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function isOpen(openTime, closeTime) {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes >= toMinutes(openTime) && nowMinutes < toMinutes(closeTime)) {
    return true;
  }
  return false;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (toast === null) {
    return;
  }

  toast.textContent = message;
  toast.classList.remove("d-none");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.add("d-none");
  }, 2500);
}

function goBack() {
  if (document.referrer !== "" && window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = "index.html";
  }
}

updateOrders();

document.addEventListener("DOMContentLoaded", function () {
  updateBadge();

  const backBtn = document.getElementById("backBtn");
  if (backBtn !== null) {
    backBtn.addEventListener("click", function () {
      goBack();
    });
  }
});
