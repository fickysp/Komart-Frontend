const emptyNotif = document.getElementById("emptyNotif");
const filledNotif = document.getElementById("filledNotif");
const notifList = document.getElementById("notifList");

function notifCard(notif) {
  let cardClass = "notif-card d-flex gap-3 mb-3";
  if (notif.read === false) {
    cardClass = "notif-card unread d-flex gap-3 mb-3";
  }

  let link = "";
  if (notif.orderId !== "") {
    link = `<a href="detail_pesanan.html?id=${notif.orderId}" class="detail-link">Lihat pesanan</a>`;
  }

  return `
    <article class="${cardClass}">
      <div class="notif-icon">
        <span class="icon">${notif.icon}</span>
      </div>
      <div class="notif-body">
        <h2 class="notif-title">${notif.title}</h2>
        <p class="notif-text">${notif.text}</p>
        <div class="notif-foot mt-2">
          <span class="notif-time">${shortDate(notif.date)}, ${formatHour(notif.date)}</span>
          ${link}
        </div>
      </div>
    </article>`;
}

function markRead() {
  const notifs = getNotifs();
  for (let i = 0; i < notifs.length; i++) {
    notifs[i].read = true;
  }
  saveNotifs(notifs);
}

function showNotifs() {
  const notifs = getNotifs();

  if (notifs.length === 0) {
    emptyNotif.classList.remove("d-none");
    filledNotif.classList.add("d-none");
    return;
  }

  emptyNotif.classList.add("d-none");
  filledNotif.classList.remove("d-none");

  let html = "";
  for (let i = 0; i < notifs.length; i++) {
    html = html + notifCard(notifs[i]);
  }
  notifList.innerHTML = html;

  markRead();
}

document.getElementById("clearBtn").addEventListener("click", function () {
  askConfirm("Hapus semua notifikasi", "Semua notifikasi akan dihapus dan tidak bisa dikembalikan.", "Hapus semua", function () {
    saveNotifs([]);
    showToast("Notifikasi dihapus");
    showNotifs();
  });
});

showNotifs();
