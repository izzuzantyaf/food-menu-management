const API_URL = "https://my-json-server.typicode.com/sqiva-sistem/sqiva-dummy/menus";

const FALLBACK_MENUS = [
  { id: 1, name: "Nasi Goreng Singapore", category: "Food", price: 25000, stock: 3 },
  { id: 2, name: "Mie Ayam Wonogiri", category: "Food", price: 18000, stock: 10 },
  { id: 3, name: "Es Teh", category: "Drink", price: 5000, stock: 20 },
  { id: 4, name: "Jus Alpukat", category: "Drink", price: 15000, stock: 2 },
  { id: 5, name: "Ayam Bakar", category: "Food", price: 30000, stock: 5 },
];

let menus = [];
let order = [];
let searchQuery = "";
let editingId = null;

const menuListEl = document.getElementById("menu-list");
const searchInputEl = document.getElementById("search-input");
const sourceNoteEl = document.getElementById("source-note");
const addMenuBtn = document.getElementById("add-menu-btn");
const modalEl = document.getElementById("modal");
const modalTitleEl = document.getElementById("modal-title");
const modalCloseBtn = document.getElementById("modal-close-btn");
const menuForm = document.getElementById("menu-form");
const menuIdEl = document.getElementById("menu-id");
const menuNameEl = document.getElementById("menu-name");
const menuCategoryEl = document.getElementById("menu-category");
const menuPriceEl = document.getElementById("menu-price");
const menuStockEl = document.getElementById("menu-stock");
const orderListEl = document.getElementById("order-list");
const orderTotalItemsEl = document.getElementById("order-total-items");
const orderTotalPriceEl = document.getElementById("order-total-price");
const toastEl = document.getElementById("toast");

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

async function getMenus() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const data = await response.json();
    sourceNoteEl.textContent = "Data dimuat dari API";
    return data;
  } catch (error) {
    console.error("Failed to fetch menus, using fallback data:", error);
    sourceNoteEl.textContent = "Koneksi gagal, menampilkan data fallback";
    return FALLBACK_MENUS;
  }
}

function transformMenus(rawMenus) {
  return rawMenus
    .filter((menu) => menu.category === "Food")
    .map((menu) => ({ ...menu, isLowStock: menu.stock < 3 }))
    .sort((a, b) => b.price - a.price);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getVisibleMenus() {
  const query = searchQuery.trim().toLowerCase();
  return menus.filter((menu) => menu.name.toLowerCase().includes(query));
}

function renderMenus() {
  const visibleMenus = getVisibleMenus();

  if (visibleMenus.length === 0) {
    menuListEl.innerHTML =
      '<div class="empty-state">Tidak ada menu yang cocok dengan pencarian Anda.</div>';
    return;
  }

  menuListEl.innerHTML = visibleMenus
    .map((menu) => {
      const statusBadge = menu.isLowStock ? '<span class="badge badge-low-stock">Low Stock</span>' : "";
      const addDisabled = menu.stock <= 0;

      return `
        <article class="menu-card">
          <div class="menu-card-top">
            <h3 class="menu-name">${escapeHtml(menu.name)}</h3>
            <span class="badge badge-category">${escapeHtml(menu.category)}</span>
          </div>
          <div class="menu-price">${rupiah(menu.price)}</div>
          <div class="menu-stock">Stock: ${menu.stock}</div>
          <div>${statusBadge}</div>
          <div class="menu-actions">
            <button class="btn btn-success" data-action="order" data-id="${menu.id}" ${addDisabled ? "disabled" : ""}>
              ${addDisabled ? "Stock Habis" : "Tambah ke Pesanan"}
            </button>
            <button class="btn btn-warning" data-action="edit" data-id="${menu.id}">Edit</button>
            <button class="btn btn-danger" data-action="delete" data-id="${menu.id}">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function addToOrder(menuId) {
  const menu = getVisibleMenus().find((item) => item.id === menuId);
  if (!menu) {
    showToast("Menu tidak ditemukan atau tidak tampil");
    return;
  }

  if (menu.stock <= 0) {
    showToast("Stock habis, menu tidak dapat ditambahkan");
    return;
  }

  const existing = order.find((item) => item.menuId === menuId);
  if (existing) {
    existing.name = menu.name;
    existing.price = menu.price;
    existing.quantity += 1;
  } else {
    order.push({ menuId: menu.id, name: menu.name, price: menu.price, quantity: 1 });
  }

  menu.stock -= 1;
  menu.isLowStock = menu.stock < 3;

  renderOrder();
  renderMenus();
  showToast(`${menu.name} ditambahkan ke pesanan`);
}

function calculateTotal(orderItems) {
  return orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
}

function renderOrder() {
  if (order.length === 0) {
    orderListEl.innerHTML = '<li class="order-empty">Belum ada item dalam pesanan.</li>';
  } else {
    orderListEl.innerHTML = order
      .map(
        (item) => `
          <li class="order-item">
            <div>
              <span class="order-item-name">${escapeHtml(item.name)}</span>
              <span class="order-item-qty"> x ${item.quantity}</span>
            </div>
            <div>${rupiah(item.price * item.quantity)}</div>
          </li>
        `
      )
      .join("");
  }

  const totalItems = order.reduce((sum, item) => sum + item.quantity, 0);
  orderTotalItemsEl.textContent = `Total item: ${totalItems}`;
  orderTotalPriceEl.textContent = `Total harga: ${rupiah(calculateTotal(order))}`;
}

function openModal(menu = null) {
  editingId = menu ? menu.id : null;
  modalTitleEl.textContent = menu ? "Edit Menu" : "Tambah Menu";
  menuIdEl.value = menu ? menu.id : "";
  menuNameEl.value = menu ? menu.name : "";
  menuCategoryEl.value = menu ? menu.category : "";
  menuPriceEl.value = menu ? menu.price : "";
  menuStockEl.value = menu ? menu.stock : "";
  clearErrors();
  modalEl.classList.remove("hidden");
  menuNameEl.focus();
}

function closeModal() {
  modalEl.classList.add("hidden");
  editingId = null;
}

function clearErrors() {
  document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
}

function validateForm() {
  let isValid = true;
  clearErrors();

  const name = menuNameEl.value.trim();
  const category = menuCategoryEl.value;
  const price = Number(menuPriceEl.value);
  const stock = Number(menuStockEl.value);

  if (!name) {
    document.getElementById("error-name").textContent = "Nama menu wajib diisi.";
    isValid = false;
  }

  if (!category) {
    document.getElementById("error-category").textContent = "Kategori wajib diisi.";
    isValid = false;
  }

  if (!menuPriceEl.value || Number.isNaN(price) || price <= 0) {
    document.getElementById("error-price").textContent = "Harga wajib diisi dan harus lebih dari 0.";
    isValid = false;
  }

  if (!menuStockEl.value || Number.isNaN(stock) || stock <= 0 || stock < 0) {
    document.getElementById("error-stock").textContent =
      "Stock wajib diisi, lebih dari 0, dan tidak boleh bernilai negatif.";
    isValid = false;
  }

  return isValid;
}

function handleFormSubmit(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const formData = {
    name: menuNameEl.value.trim(),
    category: menuCategoryEl.value,
    price: Number(menuPriceEl.value),
    stock: Number(menuStockEl.value),
    isLowStock: Number(menuStockEl.value) < 3,
  };

  if (editingId) {
    const index = menus.findIndex((menu) => menu.id === editingId);
    if (index !== -1) {
      menus[index] = { ...menus[index], ...formData };
      order.forEach((item) => {
        if (item.menuId === editingId) {
          item.name = menus[index].name;
          item.price = menus[index].price;
        }
      });
    }
    showToast("Menu berhasil diperbarui");
  } else {
    const newId = menus.length > 0 ? Math.max(...menus.map((menu) => menu.id)) + 1 : 1;
    menus.push({ id: newId, ...formData });
    showToast("Menu berhasil ditambahkan");
  }

  menus.sort((a, b) => b.price - a.price);
  closeModal();
  renderMenus();
  renderOrder();
}

function handleDelete(menuId) {
  const menu = menus.find((item) => item.id === menuId);
  if (!menu) return;

  if (!window.confirm(`Hapus menu "${menu.name}"?`)) return;

  menus = menus.filter((item) => item.id !== menuId);
  order = order.filter((item) => item.menuId !== menuId);
  renderOrder();
  renderMenus();
  showToast("Menu berhasil dihapus");
}

function handleMenuListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const menuId = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "order") addToOrder(menuId);
  if (action === "edit") openModal(menus.find((menu) => menu.id === menuId));
  if (action === "delete") handleDelete(menuId);
}

let debounceTimer = null;
searchInputEl.addEventListener("input", (event) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    searchQuery = event.target.value;
    renderMenus();
  }, 500);
});

menuListEl.addEventListener("click", handleMenuListClick);
addMenuBtn.addEventListener("click", () => openModal());
modalCloseBtn.addEventListener("click", closeModal);
menuForm.addEventListener("submit", handleFormSubmit);

modalEl.addEventListener("click", (event) => {
  if (event.target === modalEl) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalEl.classList.contains("hidden")) closeModal();
});

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2500);
}

(async function init() {
  try {
    const rawMenus = await getMenus();
    menus = transformMenus(rawMenus);
  } catch (error) {
    console.error("Unexpected error during init:", error);
    menus = transformMenus(FALLBACK_MENUS);
    sourceNoteEl.textContent = "Terjadi kesalahan, menampilkan data fallback";
  }
  renderMenus();
  renderOrder();
})();
