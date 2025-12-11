const state = {
  inventory: [
    { name: "Paracetamol 500mg", code: "PCM500", batch: "B-2025", expires: "2025-06-30", qty: 120, cost: 0.8, price: 2.5 },
    { name: "Ibuprofen 200mg", code: "IBU200", batch: "B-2024", expires: "2024-09-15", qty: 30, cost: 1.1, price: 3.2 },
    { name: "Vitamin C 1000mg", code: "VITC1K", batch: "B-2026", expires: "2026-01-10", qty: 80, cost: 0.5, price: 1.6 },
    { name: "Amoxicillin 500mg", code: "AMX500", batch: "B-2024", expires: "2024-12-05", qty: 18, cost: 2.2, price: 5.5 },
  ],
  sales: [
    { id: "S-1042", date: "2025-12-11", customer: "Walk-in", items: 4, total: 38.4, payment: "Cash" },
    { id: "S-1041", date: "2025-12-10", customer: "Mona Adel", items: 2, total: 14.5, payment: "Card" },
    { id: "S-1040", date: "2025-12-10", customer: "Walk-in", items: 1, total: 3.2, payment: "Cash" },
  ],
  suppliers: [
    { name: "Medico Supplies", contact: "+20100 222 111", status: "Open PO", next: "2025-12-14" },
    { name: "HealPharm", contact: "+20112 555 900", status: "On time", next: "2025-12-18" },
    { name: "LifeCare", contact: "+20109 888 443", status: "Delayed", next: "2025-12-20" },
  ],
  customers: [
    { name: "Mona Adel", phone: "+20100 777 221", notes: "Prefers card", last: "2025-12-10" },
    { name: "Karim Lotfy", phone: "+20101 554 332", notes: "Asthma inhaler", last: "2025-12-08" },
    { name: "Walk-in", phone: "-", notes: "General", last: "2025-12-11" },
  ],
  settings: {
    dark: false,
  },
};

const selectors = {
  sections: document.querySelectorAll(".section"),
  navBtns: document.querySelectorAll(".nav-btn"),
  inventoryTable: document.getElementById("inventoryTable"),
  salesTable: document.getElementById("salesTable"),
  suppliersTable: document.getElementById("suppliersTable"),
  customersTable: document.getElementById("customersTable"),
  alertsList: document.getElementById("alertsList"),
  recentSales: document.getElementById("recentSales"),
  statInventory: document.getElementById("statInventory"),
  statLowStock: document.getElementById("statLowStock"),
  statSales: document.getElementById("statSales"),
  statOrders: document.getElementById("statOrders"),
  inventorySearch: document.getElementById("inventorySearch"),
  addInventoryBtn: document.getElementById("addInventoryBtn"),
  modal: document.getElementById("modal"),
  closeModal: document.getElementById("closeModal"),
  cancelModal: document.getElementById("cancelModal"),
  itemForm: document.getElementById("itemForm"),
  themeToggle: document.getElementById("themeToggle"),
  kpiMargin: document.getElementById("kpiMargin"),
  kpiTurnover: document.getElementById("kpiTurnover"),
  kpiReturns: document.getElementById("kpiReturns"),
};

function switchSection(id) {
  selectors.sections.forEach((sec) => {
    sec.classList.toggle("active", sec.id === id);
  });
  selectors.navBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === id);
  });
}

function renderInventory(filter = "") {
  const rows = state.inventory
    .filter((item) => {
      const text = `${item.name} ${item.code}`.toLowerCase();
      return text.includes(filter.toLowerCase());
    })
    .map((item) => {
      const lowStock = item.qty <= 20;
      return `
        <tr>
          <td>${item.name}</td>
          <td>${item.code}</td>
          <td>${item.batch}</td>
          <td>${item.expires}</td>
          <td>${item.qty} ${lowStock ? '<span class="badge">Low</span>' : ""}</td>
          <td>$${item.cost.toFixed(2)}</td>
          <td>$${item.price.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");
  selectors.inventoryTable.innerHTML = rows || `<tr><td colspan="7">No items</td></tr>`;
}

function renderSales() {
  selectors.salesTable.innerHTML = state.sales
    .map(
      (sale, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${sale.date}</td>
          <td>${sale.customer}</td>
          <td>${sale.items}</td>
          <td>$${sale.total.toFixed(2)}</td>
          <td>${sale.payment}</td>
        </tr>
      `
    )
    .join("");
}

function renderSuppliers() {
  selectors.suppliersTable.innerHTML = state.suppliers
    .map(
      (sup) => `
        <tr>
          <td>${sup.name}</td>
          <td>${sup.contact}</td>
          <td>${sup.status}</td>
          <td>${sup.next}</td>
        </tr>
      `
    )
    .join("");
}

function renderCustomers() {
  selectors.customersTable.innerHTML = state.customers
    .map(
      (c) => `
        <tr>
          <td>${c.name}</td>
          <td>${c.phone}</td>
          <td>${c.notes}</td>
          <td>${c.last}</td>
        </tr>
      `
    )
    .join("");
}

function buildAlerts() {
  const today = new Date();
  const soon = new Date();
  soon.setDate(today.getDate() + 45);

  const alerts = state.inventory
    .filter((item) => {
      const exp = new Date(item.expires);
      return item.qty <= 20 || exp <= soon;
    })
    .map((item) => {
      const exp = new Date(item.expires);
      const days = Math.round((exp - today) / (1000 * 60 * 60 * 24));
      const expiryText = days <= 0 ? "Expired" : `${days} days`;
      return `
        <div class="row">
          <div>
            <div>${item.name}</div>
            <div class="muted">Batch ${item.batch} • Expires ${item.expires}</div>
          </div>
          <div>
            ${item.qty <= 20 ? '<span class="badge">Low</span>' : ""}
            <span class="badge">${expiryText}</span>
          </div>
        </div>
      `;
    });

  selectors.alertsList.innerHTML = alerts.join("") || `<div class="muted">No alerts</div>`;
}

function renderRecentSales() {
  selectors.recentSales.innerHTML = state.sales
    .slice(0, 4)
    .map(
      (sale) => `
        <div class="row">
          <div>
            <div>${sale.customer}</div>
            <div class="muted">${sale.items} items • ${sale.date}</div>
          </div>
          <div class="badge">$${sale.total.toFixed(2)}</div>
        </div>
      `
    )
    .join("");
}

function renderStats() {
  const totalQty = state.inventory.reduce((sum, i) => sum + i.qty, 0);
  const low = state.inventory.filter((i) => i.qty <= 20).length;
  const todaySales = state.sales
    .filter((s) => s.date === "2025-12-11")
    .reduce((sum, s) => sum + s.total, 0);
  const orders = state.suppliers.filter((s) => s.status !== "On time").length;

  selectors.statInventory.textContent = totalQty;
  selectors.statLowStock.textContent = low;
  selectors.statSales.textContent = `$${todaySales.toFixed(2)}`;
  selectors.statOrders.textContent = orders;
}

function renderKpis() {
  const revenue = state.sales.reduce((sum, s) => sum + s.total, 0);
  const cost = state.inventory.reduce((sum, i) => sum + i.cost * i.qty, 0) * 0.05;
  const margin = revenue ? ((revenue - cost) / revenue) * 100 : 0;
  selectors.kpiMargin.textContent = `${margin.toFixed(1)}%`;
  selectors.kpiTurnover.textContent = "42 days";
  selectors.kpiReturns.textContent = "1.2%";
}

function openModal() {
  selectors.modal.classList.remove("hidden");
}

function closeModal() {
  selectors.modal.classList.add("hidden");
  selectors.itemForm.reset();
}

function attachEvents() {
  selectors.navBtns.forEach((btn) =>
    btn.addEventListener("click", () => switchSection(btn.dataset.section))
  );

  selectors.inventorySearch.addEventListener("input", (e) => {
    renderInventory(e.target.value);
  });

  selectors.addInventoryBtn.addEventListener("click", openModal);
  selectors.closeModal.addEventListener("click", closeModal);
  selectors.cancelModal.addEventListener("click", closeModal);

  selectors.itemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(selectors.itemForm));
    state.inventory.unshift({
      name: data.name,
      code: data.code,
      batch: data.batch,
      expires: data.expires,
      qty: Number(data.qty),
      cost: Number(data.cost),
      price: Number(data.price),
    });
    closeModal();
    renderInventory(selectors.inventorySearch.value);
    buildAlerts();
    renderStats();
  });

  selectors.themeToggle.addEventListener("change", (e) => {
    state.settings.dark = e.target.checked;
    document.body.classList.toggle("dark", state.settings.dark);
  });
}

function init() {
  attachEvents();
  renderInventory();
  renderSales();
  renderSuppliers();
  renderCustomers();
  buildAlerts();
  renderRecentSales();
  renderStats();
  renderKpis();
}

document.addEventListener("DOMContentLoaded", init);

