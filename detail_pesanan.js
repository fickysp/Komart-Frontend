let currentOrder = null;

function findOrder() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("id");
  const history = getHistory();

  for (let i = 0; i < history.length; i++) {
    if (history[i].id === orderId) {
      return history[i];
    }
  }

  return getOrder();
}

function pickupText(status) {
  if (status === "Diproses") {
    return "Pesananmu sedang disiapkan";
  } else if (status === "Siap diambil") {
    return "Pesananmu sudah siap diambil";
  } else if (status === "Selesai") {
    return "Pesanan sudah diterima, selamat menikmati";
  } else if (status === "Dibatalkan") {
    return "Pesanan ini sudah dibatalkan";
  } else {
    return "Pesananmu sedang menunggu giliran";
  }
}

function servingInfo(order) {
  if (order.status === "Menunggu") {
    const ahead = peopleAhead(order);
    return "Sedang dilayani " + servingNow(order) + ", sekitar " + ((ahead + 1) * MINUTES_EACH) + " menit lagi";
  } else if (order.status === "Diproses") {
    return "Pesananmu sedang dibuat, sebentar lagi siap";
  } else if (order.status === "Siap diambil") {
    return "Silakan ambil pesananmu di toko";
  } else {
    return "Terima kasih sudah memesan di Komart";
  }
}

function itemHtml(item) {
  let noteHtml = "";
  if (item.note !== "") {
    noteHtml = `
      <p class="item-note">
        <span class="icon">sticky_note_2</span>
        ${safeText(item.note)}
      </p>`;
  }

  return `
    <div class="detail-item">
      <img src="${item.image}" alt="${item.name}" class="detail-img">
      <div class="detail-info">
        <h4 class="detail-name">${item.quantity}x ${item.name}</h4>
        <p class="detail-price">${formatRupiah(item.price)} / porsi, total ${formatRupiah(item.price * item.quantity)}</p>
        ${noteHtml}
      </div>
      <span class="serve-chip">${serveLabel(item.serveType)}</span>
    </div>`;
}

function showLeft(order) {
  let code = order.id;
  if (order.code) {
    code = order.code;
  }

  document.getElementById("orderCode").textContent = "#" + code;
  document.getElementById("orderDate").textContent = shortDate(order.date) + ", " + formatHour(order.date);

  const chip = document.getElementById("orderChip");
  const icon = document.getElementById("orderIcon");
  const text = document.getElementById("orderStatus");
  setStatus(chip, icon, text, order.status);

  document.getElementById("pickupStore").textContent = order.storeName;
  document.getElementById("pickupMsg").textContent = pickupText(order.status);
  document.getElementById("pickupNumber").textContent = order.queueNumber;

  const pickupServing = document.getElementById("pickupServing");
  if (order.status === "Dibatalkan") {
    pickupServing.classList.add("d-none");
  } else {
    pickupServing.classList.remove("d-none");
    pickupServing.textContent = servingInfo(order);
  }
}

function showRight(order) {
  document.getElementById("detailMeta").textContent = order.storeName + " | Ambil di restoran";

  let itemsHtml = "";
  for (let i = 0; i < order.items.length; i++) {
    itemsHtml = itemsHtml + itemHtml(order.items[i]);
  }
  document.getElementById("itemList").innerHTML = itemsHtml;

  document.getElementById("detailSubtotal").textContent = formatRupiah(order.subtotal);
  document.getElementById("detailTotal").textContent = formatRupiah(order.total);
  document.getElementById("detailName").textContent = order.customerName;
  document.getElementById("detailPhone").textContent = order.customerPhone;
  document.getElementById("detailEmail").textContent = order.customerEmail;

  const chip = document.getElementById("payChip");
  const icon = document.getElementById("payIcon");
  const text = document.getElementById("payText");
  setStatus(chip, icon, text, order.payStatus);
  text.textContent = order.method + " (" + order.payStatus + ")";

  const cancelBtn = document.getElementById("cancelBtn");
  if (order.status === "Menunggu") {
    cancelBtn.classList.remove("d-none");
  } else {
    cancelBtn.classList.add("d-none");
  }
}

function cancelOrder() {
  let refundText = "";
  if (currentOrder.payStatus === "Lunas") {
    refundText = " Dana " + formatRupiah(currentOrder.total) + " akan dikembalikan ke " + currentOrder.method + ".";
  }

  askConfirm("Batalkan pesanan", "Pesanan " + queueText(currentOrder.queueNumber) + " di " + currentOrder.storeName + " akan dibatalkan." + refundText, "Ya, batalkan", function () {
    const history = getHistory();
    for (let i = 0; i < history.length; i++) {
      if (history[i].id === currentOrder.id) {
        history[i].status = "Dibatalkan";
        history[i].seenStatus = "Dibatalkan";
        if (history[i].payStatus === "Lunas") {
          history[i].payStatus = "Dikembalikan";
        } else {
          history[i].payStatus = "Dibatalkan";
        }
      }
    }

    saveHistory(history);
    cancelAdmin(currentOrder);
    updateOrders();
    addNotif("Pesanan dibatalkan", "Pesanan " + queueText(currentOrder.queueNumber) + " di " + currentOrder.storeName + " sudah dibatalkan.", "cancel", currentOrder.id);
    showToast("Pesanan berhasil dibatalkan");
    showDetail();
  });
}

function fillCart(cart) {
  for (let i = 0; i < currentOrder.items.length; i++) {
    const item = currentOrder.items[i];
    let found = false;

    for (let j = 0; j < cart.length; j++) {
      const sameMenu = cart[j].id === item.id;
      const sameNote = cart[j].note === item.note;
      const sameServe = cart[j].serveType === item.serveType;
      if (sameMenu && sameNote && sameServe) {
        cart[j].quantity = cart[j].quantity + item.quantity;
        if (cart[j].quantity > MAX_QTY) {
          cart[j].quantity = MAX_QTY;
        }
        found = true;
      }
    }

    if (found === false) {
      cart.push({
        id: item.id,
        name: item.name,
        store: item.store,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        note: item.note,
        serveType: item.serveType
      });
    }
  }

  saveCart(cart);
  window.location.href = "keranjang.html";
}

function orderAgain() {
  const storeName = currentOrder.storeName;

  if (storeOpen(storeName) === false) {
    showToast(storeName + " sedang tutup, coba lagi saat toko buka");
    return;
  }

  const cart = getCart();
  if (cart.length > 0 && cart[0].store !== storeName) {
    askConfirm("Ganti isi keranjang", "Keranjangmu berisi menu dari " + cart[0].store + ". Satu pesanan hanya bisa dari satu toko, jadi isi keranjang akan diganti.", "Ganti keranjang", function () {
      fillCart([]);
    });
    return;
  }

  fillCart(cart);
}

function showDetail() {
  updateOrders();
  currentOrder = findOrder();

  if (currentOrder === null) {
    window.location.href = "riwayat.html";
    return;
  }

  showLeft(currentOrder);
  showRight(currentOrder);
  updateBadge();
}

document.getElementById("reorderBtn").addEventListener("click", function () {
  orderAgain();
});

document.getElementById("cancelBtn").addEventListener("click", function () {
  cancelOrder();
});

showDetail();

setInterval(function () {
  showDetail();
}, 5000);
