const STORE_LIST = [
  { id: "KedaiNasiMadura", name: "Kedai Nasi Madura", desc: "Gurih, bumbu khas Nusa Madura", rating: "4,9 (2,1RB)", queue: 10, serving: 15, open: "08.00", close: "17.00", place: "Cikini", popular: true },
  { id: "TahuLontong", name: "Tahu Lontong Lemongan", desc: "Tahu lontong khas Lamongan", rating: "4,9 (312)", queue: 7, serving: 6, open: "08.00", close: "17.00", place: "Menteng", popular: false },
  { id: "WarungJakarta", name: "Warung Jakarta", desc: "Soto Betawi dan es teh legendaris", rating: "5,0 (1,5RB)", queue: 9, serving: 8, open: "07.00", close: "16.00", place: "Kemang", popular: true },
  { id: "DapurNusantara", name: "Dapur Nusantara", desc: "Nasi goreng dan mie rumahan", rating: "4,9 (980)", queue: 4, serving: 3, open: "09.00", close: "21.00", place: "Tebet", popular: false }
];

const MENU_LIST = [
  { id: "EsTehManis", name: "Es Teh Manis", store: "Warung Jakarta", category: "Drink", price: 8000, rating: "5,0 (1,5RB)", sold: "300", time: "5 - 10 menit", popular: true },
  { id: "SotoBetawi", name: "Soto Betawi", store: "Warung Jakarta", category: "Food", price: 15000, rating: "5,0 (1,5RB)", sold: "140", time: "25 - 30 menit", popular: false },
  { id: "NasiGoreng", name: "Nasi Goreng Kampung", store: "Dapur Nusantara", category: "Food", price: 32000, rating: "4,9 (980)", sold: "260", time: "20 - 25 menit", popular: true },
  { id: "MieTekTek", name: "Mie Tek-Tek", store: "Dapur Nusantara", category: "Food", price: 28000, rating: "4,8 (720)", sold: "190", time: "20 - 25 menit", popular: false },
  { id: "AyamGeprek", name: "Ayam Geprek", store: "Kedai Nasi Madura", category: "Food", price: 22000, rating: "4,8 (2,1RB)", sold: "410", time: "15 - 20 menit", popular: true },
  { id: "EsJeruk", name: "Es Jeruk", store: "Warung Jakarta", category: "Drink", price: 10000, rating: "4,9 (860)", sold: "220", time: "5 - 10 menit", popular: false },
  { id: "TempeMendoan", name: "Tempe Mendoan", store: "Warung Bang Jupri", category: "Food", price: 12000, rating: "4,7 (540)", sold: "130", time: "10 - 15 menit", popular: false },
  { id: "KopiSusu", name: "Kopi Susu", store: "Kedai Nasi Madura", category: "Drink", price: 15000, rating: "4,8 (1,2RB)", sold: "350", time: "5 - 10 menit", popular: true }
];

function adminStore() {
  const saved = localStorage.getItem("komart_db");
  if (saved === null) {
    return null;
  }
  return JSON.parse(saved);
}

function adminImage(path) {
  return path.replace("../assets/", "./assets/");
}

function getMenus() {
  const result = [];
  for (let i = 0; i < MENU_LIST.length; i++) {
    const menu = MENU_LIST[i];
    menu.image = "./assets/" + menu.id + ".jpg";
    result.push(menu);
  }
  return result;
}

function adminMenus() {
  const db = adminStore();
  const result = [];
  if (db === null) {
    return result;
  }

  for (let i = 0; i < db.menus.length; i++) {
    const item = db.menus[i];
    if (item.available !== false) {
      let category = "Food";
      if (item.cat === "Minuman") {
        category = "Drink";
      }
      result.push({
        id: "MenuAdmin" + item.id,
        name: item.name,
        store: db.store.name,
        category: category,
        price: item.price,
        image: adminImage(item.img),
        rating: "4,9 (Baru)",
        sold: "120+",
        time: (db.store.estMinutes || 15) + " menit",
        popular: false
      });
    }
  }
  return result;
}

function storeMenus(store) {
  if (store.id === "DapurNusantara" && adminStore() !== null) {
    return adminMenus();
  }

  const menus = getMenus();
  const result = [];
  for (let i = 0; i < menus.length; i++) {
    if (menus[i].store === store.name) {
      result.push(menus[i]);
    }
  }
  return result;
}

function findStore(key) {
  const db = adminStore();

  for (let i = 0; i < STORE_LIST.length; i++) {
    const store = Object.assign({}, STORE_LIST[i]);
    store.hours = store.open + "-" + store.close;

    if (store.id === "DapurNusantara" && db !== null) {
      store.name = db.store.name;
      store.place = db.store.location;
      store.queue = db.orders.length;
      store.hours = db.store.hours;
      store.forceOpen = db.store.isOpen;
    }

    if (store.id === key || store.name === key) {
      return store;
    }
  }
  return null;
}

function storeOpen(storeName) {
  const store = findStore(storeName);
  if (store === null) {
    return true;
  }
  if (store.forceOpen === true || store.forceOpen === false) {
    return store.forceOpen;
  }
  return isOpen(store.open, store.close);
}

function findMenu(id) {
  const menus = getMenus().concat(adminMenus());
  for (let i = 0; i < menus.length; i++) {
    if (menus[i].id === id) {
      return menus[i];
    }
  }
  return null;
}
