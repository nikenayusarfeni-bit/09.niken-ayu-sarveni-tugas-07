/* ==========================================================================
   INTRAVA — Application Controller, RBAC, Views & Interactions
   Author  : Niken Ayu Sarfeni
   Version : 2026.001
   ========================================================================== */

(function () {
  "use strict";

  const {
    DEMO_USERS,
    loadState,
    saveState,
    resetDemoState,
    loadSession,
    saveSession,
    getStockReportRows,
    formatRupiah,
    formatTanggal,
    generateNextCode,
    escapeHtml,
    exportToCSV,
  } = window.IntravaData;

  let state = loadState();
  let currentUser = null;
  let currentPage = "dashboard";

  // Filter states per view so typing/filtering feels snappy
  const filters = {
    barangSearch: "",
    barangKategori: "all",
    supplierSearch: "",
    customerSearch: "",
    pembelianSearch: "",
    penjualanSearch: "",
    lapPembelianFrom: "",
    lapPembelianTo: "",
    lapPembelianSupplier: "all",
    lapPenjualanFrom: "",
    lapPenjualanTo: "",
    lapPenjualanCustomer: "all",
    lapStokSearch: "",
    lapStokKategori: "all",
    lapStokStatus: "all",
    penetapanSearch: "",
  };

  // Menu definitions & strict RBAC rules
  const MENU_CONFIG = [
    {
      section: "Utama",
      items: [
        { id: "dashboard", label: "Dashboard", shortLabel: "Beranda", roles: ["pembelian", "penjualan", "manajer_penjualan"], icon: "home" },
      ],
    },
    {
      section: "Master Data",
      items: [
        { id: "barang", label: "Master Barang", shortLabel: "Barang", roles: ["pembelian", "penjualan"], icon: "box" },
        { id: "supplier", label: "Master Supplier", shortLabel: "Supplier", roles: ["pembelian"], icon: "truck" },
        { id: "customer", label: "Master Customer", shortLabel: "Customer", roles: ["penjualan"], icon: "users" },
      ],
    },
    {
      section: "Transaksi",
      items: [
        { id: "pembelian", label: "Transaksi Pembelian", shortLabel: "Beli", roles: ["pembelian"], icon: "cart-in" },
        { id: "penetapan-harga", label: "Penetapan Harga Jual", shortLabel: "Harga", roles: ["manajer_penjualan"], icon: "tag" },
        { id: "penjualan", label: "Transaksi Penjualan", shortLabel: "Jual", roles: ["penjualan", "manajer_penjualan"], icon: "cart-out" },
      ],
    },
    {
      section: "Laporan",
      items: [
        { id: "laporan-pembelian", label: "Laporan Pembelian", shortLabel: "Lap. Beli", roles: ["pembelian"], icon: "doc" },
        { id: "laporan-penjualan", label: "Laporan Penjualan", shortLabel: "Lap. Jual", roles: ["penjualan", "manajer_penjualan"], icon: "doc" },
        { id: "laporan-stok", label: "Laporan Stok", shortLabel: "Stok", roles: ["pembelian", "penjualan"], icon: "chart" },
      ],
    },
  ];

  const PAGE_META = {
    dashboard: { title: "Dashboard", subtitle: "Ringkasan operasional & persediaan terintegrasi" },
    barang: { title: "Master Barang", subtitle: "Katalog barang dagang & pantauan stok real-time" },
    supplier: { title: "Master Supplier", subtitle: "Daftar pemasok barang (Khusus Bagian Pembelian)" },
    customer: { title: "Master Customer", subtitle: "Daftar pelanggan (Khusus Bagian Penjualan)" },
    pembelian: { title: "Transaksi Pembelian", subtitle: "Pencatatan barang masuk dari supplier" },
    "penetapan-harga": { title: "Transaksi Penetapan Harga Jual", subtitle: "Wewenang Manajer Penjualan menetapkan harga jual resmi barang" },
    penjualan: { title: "Transaksi Penjualan", subtitle: "Pencatatan barang keluar kepada customer" },
    "laporan-pembelian": { title: "Laporan Pembelian", subtitle: "Rekapitulasi transaksi & nilai pembelian" },
    "laporan-penjualan": { title: "Laporan Penjualan", subtitle: "Rekapitulasi omzet & estimasi margin penjualan" },
    "laporan-stok": { title: "Laporan Stok", subtitle: "Mutasi persediaan awal, masuk, keluar, dan stok akhir" },
  };

  function getIconSvg(name, size = 18) {
    const icons = {
      home: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      box: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
      truck: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
      users: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      "cart-in": `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M12 10v6"/><polyline points="9 13 12 16 15 13"/></svg>`,
      "cart-out": `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
      tag: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
      doc: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
      chart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    };
    return icons[name] || icons.doc;
  }

  function canAccess(pageId, role) {
    for (const sec of MENU_CONFIG) {
      const found = sec.items.find((i) => i.id === pageId);
      if (found) return found.roles.includes(role);
    }
    return false;
  }

  function showToast(message, type = "success") {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // =========================================================================
  // Auth & Shell Rendering
  // =========================================================================

  function initAuthEvents() {
    saveSession(null);
    const loginForm = document.getElementById("login-form");
    const usernameInput = document.getElementById("login-username");
    const passwordInput = document.getElementById("login-password");
    const errorBox = document.getElementById("login-error");

    usernameInput.value = "";
    passwordInput.value = "";

    const hideError = () => errorBox.classList.add("hidden");
    usernameInput.addEventListener("input", hideError);
    passwordInput.addEventListener("input", hideError);

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = usernameInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      if (!username || !password) {
        errorBox.textContent = "Harap isi User dan Kata Sandi terlebih dahulu.";
        errorBox.classList.remove("hidden");
        return;
      }

      const user = DEMO_USERS.find(
        (u) => u.username === username && u.password === password
      );

      if (!user) {
        errorBox.textContent = "User atau Kata Sandi tidak sesuai. Periksa kembali akun Anda.";
        errorBox.classList.remove("hidden");
        return;
      }

      errorBox.classList.add("hidden");
      loginAs(user);
    });

    const fillButtons = document.querySelectorAll("[data-fill-user]");
    fillButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetUser = btn.getAttribute("data-fill-user");
        const matched = DEMO_USERS.find((u) => u.username === targetUser);
        if (!matched) return;
        usernameInput.value = matched.username;
        passwordInput.value = matched.password;
        hideError();
        fillButtons.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.focus();
      });
    });

    document.getElementById("btn-logout").addEventListener("click", logout);
    document.getElementById("topbar-switch-role").addEventListener("click", logout);

    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      openConfirmModal(
        "Reset Data Contoh?",
        "Seluruh perubahan master data dan transaksi akan dikembalikan ke data contoh awal yang konsisten.",
        () => {
          state = resetDemoState();
          renderCurrentView();
          showToast("Data contoh awal berhasil dipulihkan.", "success");
        },
        "Reset Data"
      );
    });

    // Mobile drawer controls
    document.getElementById("open-sidebar-btn").addEventListener("click", () => toggleSidebar(true));
    document.getElementById("close-sidebar-btn").addEventListener("click", () => toggleSidebar(false));
    document.getElementById("sidebar-backdrop").addEventListener("click", () => toggleSidebar(false));
  }

  function toggleSidebar(open) {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (open) {
      sidebar.classList.add("open");
      backdrop.classList.remove("hidden");
    } else {
      sidebar.classList.remove("open");
      backdrop.classList.add("hidden");
    }
  }

  function loginAs(user) {
    currentUser = user;
    saveSession(user);
    currentPage = "dashboard";
    renderAppVisibility();
    showToast(`Berhasil masuk sebagai ${user.roleLabel}.`, "success");
  }

  function logout() {
    currentUser = null;
    saveSession(null);
    const uInp = document.getElementById("login-username");
    const pInp = document.getElementById("login-password");
    if (uInp) uInp.value = "";
    if (pInp) pInp.value = "";
    document.querySelectorAll("[data-fill-user]").forEach((b) => b.classList.remove("selected"));
    toggleSidebar(false);
    closeModal();
    renderAppVisibility();
  }

  function renderAppVisibility() {
    const loginScreen = document.getElementById("login-screen");
    const appShell = document.getElementById("app-shell");

    if (!currentUser) {
      loginScreen.classList.remove("hidden");
      appShell.classList.add("hidden");
      return;
    }

    loginScreen.classList.add("hidden");
    appShell.classList.remove("hidden");

    if (!canAccess(currentPage, currentUser.role)) {
      currentPage = "dashboard";
    }

    renderSidebar();
    renderBottomNav();
    renderTopbar();
    renderCurrentView();
  }

  function renderSidebar() {
    const userCard = document.getElementById("sidebar-user-card");
    const roleClass = `role-${currentUser.role}`;
    userCard.innerHTML = `
      <div class="sidebar-user-name">${escapeHtml(currentUser.roleLabel)}</div>
      <div class="sidebar-user-sub">User: ${escapeHtml(currentUser.username)}</div>
      <span class="sidebar-user-role ${roleClass}">Aktif</span>
    `;

    const nav = document.getElementById("sidebar-nav");
    nav.innerHTML = MENU_CONFIG.map((section) => {
      const visibleItems = section.items.filter((item) => item.roles.includes(currentUser.role));
      if (!visibleItems.length) return "";
      const buttons = visibleItems
        .map(
          (item) => `
          <button type="button" class="nav-item ${currentPage === item.id ? "active" : ""}" data-nav="${item.id}">
            ${getIconSvg(item.icon, 18)}
            <span>${escapeHtml(item.label)}</span>
          </button>`
        )
        .join("");
      return `<div class="nav-section-label">${escapeHtml(section.section)}</div>${buttons}`;
    }).join("");

    nav.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.getAttribute("data-nav"));
        toggleSidebar(false);
      });
    });
  }

  function renderBottomNav() {
    const bottomNav = document.getElementById("mobile-bottom-nav");
    const quickIds =
      currentUser.role === "pembelian"
        ? ["dashboard", "pembelian", "barang", "supplier", "laporan-stok"]
        : currentUser.role === "manajer_penjualan"
        ? ["dashboard", "penetapan-harga", "penjualan", "laporan-penjualan"]
        : ["dashboard", "penjualan", "barang", "customer", "laporan-stok"];

    const allItems = MENU_CONFIG.flatMap((s) => s.items);
    bottomNav.innerHTML = quickIds
      .map((id) => {
        const item = allItems.find((x) => x.id === id);
        if (!item) return "";
        return `
          <button type="button" class="bottom-nav-btn ${currentPage === item.id ? "active" : ""}" data-bottom-nav="${item.id}">
            ${getIconSvg(item.icon, 19)}
            <span>${escapeHtml(item.shortLabel)}</span>
          </button>`;
      })
      .join("");

    bottomNav.querySelectorAll("[data-bottom-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.getAttribute("data-bottom-nav"));
      });
    });
  }

  function renderTopbar() {
    const meta = PAGE_META[currentPage] || PAGE_META.dashboard;
    document.getElementById("page-title").textContent = meta.title;
    document.getElementById("page-subtitle").textContent = meta.subtitle;

    const pill = document.getElementById("topbar-role-badge");
    pill.className = `role-pill ${currentUser.role}`;
    pill.textContent = currentUser.roleLabel;
  }

  function navigateTo(pageId) {
    if (!canAccess(pageId, currentUser.role)) {
      showToast("Akses ditolak: menu tersebut tidak tersedia untuk role Anda.", "error");
      return;
    }
    currentPage = pageId;
    renderSidebar();
    renderBottomNav();
    renderTopbar();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    const container = document.getElementById("main-content");
    if (!canAccess(currentPage, currentUser.role)) {
      container.innerHTML = `
        <div class="alert alert-danger">
          <strong>Akses Ditolak.</strong> Halaman ini hanya dapat diakses oleh role yang berwenang.
        </div>`;
      return;
    }

    switch (currentPage) {
      case "dashboard":
        renderDashboard(container);
        break;
      case "barang":
        renderMasterBarang(container);
        break;
      case "supplier":
        renderMasterPartner(container, "supplier");
        break;
      case "customer":
        renderMasterPartner(container, "customer");
        break;
      case "pembelian":
        renderTransaksiList(container, "pembelian");
        break;
      case "penetapan-harga":
        renderPenetapanHarga(container);
        break;
      case "penjualan":
        renderTransaksiList(container, "penjualan");
        break;
      case "laporan-pembelian":
        renderLaporanTransaksi(container, "pembelian");
        break;
      case "laporan-penjualan":
        renderLaporanTransaksi(container, "penjualan");
        break;
      case "laporan-stok":
        renderLaporanStok(container);
        break;
      default:
        renderDashboard(container);
    }
  }

  // =========================================================================
  // 1. Dashboard View
  // =========================================================================

  function renderDashboard(container) {
    const stockRows = getStockReportRows(state);
    const totalSku = stockRows.length;
    const totalUnit = stockRows.reduce((acc, r) => acc + r.stokAkhir, 0);
    const lowStockItems = stockRows.filter((r) => r.stokAkhir <= r.stokMin);
    const nilaiPersediaan = stockRows.reduce((acc, r) => acc + r.nilaiStok, 0);

    const isPembelian = currentUser.role === "pembelian";
    const isManajer = currentUser.role === "manajer_penjualan";
    const trxList = isPembelian ? state.pembelian : state.penjualan;
    const totalTrxNilai = trxList.reduce((acc, t) => acc + Number(t.total || 0), 0);
    const recentTrx = [...trxList].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5);
    const maxStok = Math.max(1, ...stockRows.map((r) => r.stokAkhir));
    const totalLabaPenjualan = state.penjualan.reduce(
      (s, t) =>
        s +
        t.items.reduce((si, it) => {
          const brg = state.barang.find((b) => b.id === it.barangId);
          const modal = it.hargaBeli != null ? it.hargaBeli : brg ? brg.hargaBeli : 0;
          return si + Number(it.qty || 0) * (Number(it.harga || 0) - Number(modal || 0));
        }, 0),
      0
    );

    container.innerHTML = `
      <div class="quick-actions-grid">
        ${
          isPembelian
            ? `
          <button type="button" class="btn btn-emerald" id="dash-new-trx">+ Catat Pembelian Baru</button>
          <button type="button" class="btn btn-secondary" data-go="supplier">Kelola Supplier (${state.suppliers.length})</button>
          <button type="button" class="btn btn-secondary" data-go="barang">Kelola Master Barang</button>
          <button type="button" class="btn btn-secondary" data-go="laporan-stok">Lihat Laporan Stok</button>
        `
            : isManajer
            ? `
          <button type="button" class="btn btn-primary" id="dash-new-ph">+ Tetapkan Harga Jual Baru</button>
          <button type="button" class="btn btn-sky" id="dash-new-trx">+ Catat Penjualan Baru</button>
          <button type="button" class="btn btn-secondary" data-go="penetapan-harga">Daftar Harga Jual (${state.penetapanHarga.length})</button>
          <button type="button" class="btn btn-secondary" data-go="laporan-penjualan">Lihat Laporan Penjualan</button>
        `
            : `
          <button type="button" class="btn btn-sky" id="dash-new-trx">+ Catat Penjualan Baru</button>
          <button type="button" class="btn btn-secondary" data-go="customer">Kelola Customer (${state.customers.length})</button>
          <button type="button" class="btn btn-secondary" data-go="barang">Cek Katalog &amp; Stok</button>
          <button type="button" class="btn btn-secondary" data-go="laporan-stok">Lihat Laporan Stok</button>
        `
        }
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">${isPembelian ? "Total Pembelian" : "Total Omzet Penjualan"}</span>
            <span class="kpi-icon ${isPembelian ? "emerald" : "sky"}">${getIconSvg(isPembelian ? "cart-in" : "cart-out")}</span>
          </div>
          <div class="kpi-value">${formatRupiah(totalTrxNilai)}</div>
          <div class="kpi-note">${trxList.length} transaksi tercatat</div>
        </div>

        ${
          isManajer
            ? `
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Estimasi Laba Kotor</span>
              <span class="kpi-icon emerald">${getIconSvg("chart")}</span>
            </div>
            <div class="kpi-value">${formatRupiah(totalLabaPenjualan)}</div>
            <div class="kpi-note">Dari ${state.penjualan.length} transaksi penjualan</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Transaksi Penetapan Harga</span>
              <span class="kpi-icon indigo">${getIconSvg("tag")}</span>
            </div>
            <div class="kpi-value">${state.penetapanHarga.length} Dokumen</div>
            <div class="kpi-note">Mengatur harga jual ${totalSku} barang</div>
          </div>
        `
            : `
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Total Persediaan</span>
              <span class="kpi-icon indigo">${getIconSvg("box")}</span>
            </div>
            <div class="kpi-value">${totalUnit} Unit/Pcs</div>
            <div class="kpi-note">Dari ${totalSku} jenis barang aktif</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Nilai Aset Persediaan</span>
              <span class="kpi-icon emerald">${getIconSvg("chart")}</span>
            </div>
            <div class="kpi-value">${formatRupiah(nilaiPersediaan)}</div>
            <div class="kpi-note">Berdasarkan harga beli × stok akhir</div>
          </div>
        `
        }

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Peringatan Stok Menipis</span>
            <span class="kpi-icon ${lowStockItems.length ? "amber" : "emerald"}">${getIconSvg("doc")}</span>
          </div>
          <div class="kpi-value">${lowStockItems.length} Barang</div>
          <div class="kpi-note">${lowStockItems.length ? "Perlu perhatian restock" : "Semua stok dalam batas aman"}</div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${isPembelian ? "Pembelian Terbaru" : "Penjualan Terbaru"}</h3>
              <p class="card-subtitle">5 transaksi terakhir pada ${escapeHtml(currentUser.roleLabel)}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="${isPembelian ? "pembelian" : "penjualan"}">Lihat Semua</button>
          </div>
          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>No. Nota</th>
                  <th>Tanggal</th>
                  <th>${isPembelian ? "Supplier" : "Customer"}</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${
                  recentTrx.length
                    ? recentTrx
                        .map(
                          (t) => `
                  <tr>
                    <td class="font-mono fw-600">${escapeHtml(t.id)}</td>
                    <td>${formatTanggal(t.tanggal)}</td>
                    <td>${escapeHtml(isPembelian ? t.supplierNama : t.customerNama)}</td>
                    <td class="text-right fw-700">${formatRupiah(t.total)}</td>
                  </tr>`
                        )
                        .join("")
                    : `<tr><td colspan="4" class="empty-state">Belum ada transaksi.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${isManajer ? "Daftar Harga Jual Terkini" : "Status Stok Barang"}</h3>
              <p class="card-subtitle">${isManajer ? "Harga jual resmi yang berlaku untuk Bagian Penjualan" : "Sinkron otomatis dari pembelian &amp; penjualan"}</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="${isManajer ? "penetapan-harga" : "laporan-stok"}">${isManajer ? "Kelola Harga" : "Laporan Stok"}</button>
          </div>
          <div class="card-body">
            ${
              isManajer
                ? `<div class="stock-bar-list">
                    ${state.barang
                      .map((b) => {
                        const margin = Number(b.hargaJual) - Number(b.hargaBeli);
                        const pct = b.hargaBeli > 0 ? Math.round((margin / b.hargaBeli) * 100) : 0;
                        return `
                        <div class="stock-bar-meta" style="padding-bottom:8px;border-bottom:1px solid var(--border);">
                          <div>
                            <div class="fw-600">${escapeHtml(b.nama)}</div>
                            <div class="text-muted" style="font-size:11.5px;">Beli: ${formatRupiah(b.hargaBeli)} • Stok: ${b.stok} ${escapeHtml(b.satuan)}</div>
                          </div>
                          <div style="text-align:right;">
                            <div class="fw-700" style="color:var(--primary);">${formatRupiah(b.hargaJual)}</div>
                            <span class="badge ${margin >= 0 ? "badge-emerald" : "badge-rose"}">Margin ${pct}%</span>
                          </div>
                        </div>`;
                      })
                      .join("")}
                   </div>`
                : `<div class="stock-bar-list">
                    ${stockRows
                      .map((r) => {
                        const pct = Math.min(100, Math.round((r.stokAkhir / maxStok) * 100));
                        const barColor =
                          r.status === "Habis" ? "#dc2626" : r.status === "Menipis" ? "#d97706" : "#059669";
                        const badgeClass =
                          r.status === "Habis" ? "badge-rose" : r.status === "Menipis" ? "badge-amber" : "badge-emerald";
                        return `
                        <div class="stock-bar-item">
                          <div class="stock-bar-meta">
                            <span class="fw-600">${escapeHtml(r.nama)}</span>
                            <span>
                              <strong>${r.stokAkhir} ${escapeHtml(r.satuan)}</strong>
                              <span class="badge ${badgeClass}" style="margin-left:6px;">${r.status}</span>
                            </span>
                          </div>
                          <div class="stock-bar-track">
                            <div class="stock-bar-fill" style="width:${pct}%;background:${barColor};"></div>
                          </div>
                        </div>`;
                      })
                      .join("")}
                  </div>`
            }
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.getAttribute("data-go")));
    });

    const dashNewTrx = document.getElementById("dash-new-trx");
    if (dashNewTrx) {
      dashNewTrx.addEventListener("click", () => {
        openTransaksiFormModal(isPembelian ? "pembelian" : "penjualan");
      });
    }

    const dashNewPh = document.getElementById("dash-new-ph");
    if (dashNewPh) {
      dashNewPh.addEventListener("click", () => openPenetapanHargaModal());
    }
  }

  // =========================================================================
  // 2. Master Barang
  // =========================================================================

  function renderMasterBarang(container) {
    const canManage = currentUser.role === "pembelian";
    const categories = ["all", ...new Set(state.barang.map((b) => b.kategori))];
    const keyword = filters.barangSearch.toLowerCase();

    const rows = state.barang.filter((b) => {
      const matchSearch =
        !keyword ||
        b.id.toLowerCase().includes(keyword) ||
        b.nama.toLowerCase().includes(keyword) ||
        b.kategori.toLowerCase().includes(keyword);
      const matchKat = filters.barangKategori === "all" || b.kategori === filters.barangKategori;
      return matchSearch && matchKat;
    });

    container.innerHTML = `
      ${
        !canManage
          ? `<div class="alert alert-info" style="margin-bottom:16px;">
              <strong>Mode Informasi Stok:</strong> Bagian Penjualan dapat melihat daftar barang, harga jual, dan stok terkini secara real-time. Pengelolaan master barang dilakukan oleh Bagian Pembelian.
             </div>`
          : ""
      }

      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="search" id="search-barang" placeholder="Cari kode atau nama barang..." value="${escapeHtml(filters.barangSearch)}" />
          <select id="filter-barang-kat">
            ${categories
              .map(
                (k) =>
                  `<option value="${escapeHtml(k)}" ${filters.barangKategori === k ? "selected" : ""}>${
                    k === "all" ? "Semua Kategori" : escapeHtml(k)
                  }</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="toolbar-actions">
          ${
            canManage
              ? `<button type="button" class="btn btn-primary" id="btn-add-barang">+ Tambah Barang</button>`
              : ""
          }
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th>Satuan</th>
                <th class="text-right">Harga Beli</th>
                <th class="text-right">Harga Jual</th>
                <th class="text-right">Stok Tersedia</th>
                <th>Status</th>
                ${canManage ? `<th class="text-center">Aksi</th>` : ""}
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map((b) => {
                        const status = b.stok <= 0 ? "Habis" : b.stok <= b.stokMin ? "Menipis" : "Aman";
                        const badgeClass =
                          status === "Habis" ? "badge-rose" : status === "Menipis" ? "badge-amber" : "badge-emerald";
                        return `
                        <tr>
                          <td class="font-mono fw-600">${escapeHtml(b.id)}</td>
                          <td class="fw-600">${escapeHtml(b.nama)}</td>
                          <td><span class="badge badge-slate">${escapeHtml(b.kategori)}</span></td>
                          <td>${escapeHtml(b.satuan)}</td>
                          <td class="text-right">${formatRupiah(b.hargaBeli)}</td>
                          <td class="text-right fw-600">${formatRupiah(b.hargaJual)}</td>
                          <td class="text-right fw-700">${b.stok}</td>
                          <td><span class="badge ${badgeClass}">${status}</span></td>
                          ${
                            canManage
                              ? `<td class="text-center">
                                  <div class="action-group">
                                    <button type="button" class="btn btn-secondary btn-sm" data-edit-barang="${escapeHtml(b.id)}">Edit</button>
                                    <button type="button" class="btn btn-outline-danger btn-sm" data-del-barang="${escapeHtml(b.id)}">Hapus</button>
                                  </div>
                                </td>`
                              : ""
                          }
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="${canManage ? 9 : 8}" class="empty-state"><strong>Data barang tidak ditemukan</strong>Coba ubah kata kunci atau filter kategori.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("search-barang").addEventListener("input", (e) => {
      filters.barangSearch = e.target.value;
      renderMasterBarang(container);
      const input = document.getElementById("search-barang");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });

    document.getElementById("filter-barang-kat").addEventListener("change", (e) => {
      filters.barangKategori = e.target.value;
      renderMasterBarang(container);
    });

    if (canManage) {
      document.getElementById("btn-add-barang").addEventListener("click", () => openBarangModal());
      container.querySelectorAll("[data-edit-barang]").forEach((btn) => {
        btn.addEventListener("click", () => openBarangModal(btn.getAttribute("data-edit-barang")));
      });
      container.querySelectorAll("[data-del-barang]").forEach((btn) => {
        btn.addEventListener("click", () => deleteBarang(btn.getAttribute("data-del-barang")));
      });
    }
  }

  function openBarangModal(editId = null) {
    const existing = editId ? state.barang.find((b) => b.id === editId) : null;
    const defaultId = existing ? existing.id : generateNextCode(state.barang, "BRG-", 3);

    openModal({
      title: existing ? `Edit Barang (${existing.id})` : "Tambah Master Barang",
      bodyHtml: `
        <form id="form-barang" class="login-form">
          <div class="form-row">
            <div class="form-group">
              <label for="brg-id">Kode Barang</label>
              <input id="brg-id" type="text" value="${escapeHtml(defaultId)}" ${existing ? "readonly" : "required"} />
            </div>
            <div class="form-group">
              <label for="brg-kategori">Kategori</label>
              <input id="brg-kategori" type="text" value="${escapeHtml(existing ? existing.kategori : "Komputer")}" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="brg-nama">Nama Barang</label>
              <input id="brg-nama" type="text" value="${escapeHtml(existing ? existing.nama : "")}" placeholder="Nama produk" required />
            </div>
            <div class="form-group">
              <label for="brg-satuan">Satuan</label>
              <select id="brg-satuan">
                ${["Unit", "Pcs", "Box", "Set", "Pack"]
                  .map((s) => `<option value="${s}" ${existing && existing.satuan === s ? "selected" : ""}>${s}</option>`)
                  .join("")}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="brg-beli">Harga Beli (Rp)</label>
              <input id="brg-beli" type="number" min="0" step="500" value="${existing ? existing.hargaBeli : 0}" required />
            </div>
            <div class="form-group">
              <label for="brg-jual">Harga Jual (Rp) ${existing ? "• Ketetapan Manajer" : "(Awal)"}</label>
              <input id="brg-jual" type="number" min="0" step="500" value="${existing ? existing.hargaJual : 0}" ${
      existing ? 'readonly class="locked-price"' : "required"
    } />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="brg-stok-awal">Stok Awal</label>
              <input id="brg-stok-awal" type="number" min="0" value="${existing ? existing.stokAwal : 0}" required />
            </div>
            <div class="form-group">
              <label for="brg-stok-min">Batas Stok Minimum</label>
              <input id="brg-stok-min" type="number" min="0" value="${existing ? existing.stokMin : 5}" required />
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Batal</button>
        <button type="submit" form="form-barang" class="btn btn-primary">${existing ? "Simpan Perubahan" : "Simpan Barang"}</button>
      `,
      onMount: () => {
        document.getElementById("form-barang").addEventListener("submit", (e) => {
          e.preventDefault();
          const id = document.getElementById("brg-id").value.trim().toUpperCase();
          const nama = document.getElementById("brg-nama").value.trim();
          const kategori = document.getElementById("brg-kategori").value.trim() || "Umum";
          const satuan = document.getElementById("brg-satuan").value;
          const hargaBeli = Math.max(0, Number(document.getElementById("brg-beli").value || 0));
          const hargaJual = existing
            ? Number(existing.hargaJual || 0)
            : Math.max(0, Number(document.getElementById("brg-jual").value || 0));
          const stokAwal = Math.max(0, parseInt(document.getElementById("brg-stok-awal").value || "0", 10));
          const stokMin = Math.max(0, parseInt(document.getElementById("brg-stok-min").value || "0", 10));

          if (!id || !nama) {
            showToast("Kode dan Nama Barang wajib diisi.", "error");
            return;
          }

          if (!existing && state.barang.some((b) => b.id === id)) {
            showToast(`Kode barang ${id} sudah digunakan.`, "error");
            return;
          }

          if (existing) {
            Object.assign(existing, { nama, kategori, satuan, hargaBeli, hargaJual, stokAwal, stokMin });
            showToast(`Barang ${nama} berhasil diperbarui.`, "success");
          } else {
            state.barang.push({ id, nama, kategori, satuan, hargaBeli, hargaJual, stokAwal, stokMin, stok: stokAwal });
            showToast(`Barang ${nama} berhasil ditambahkan.`, "success");
          }

          saveState(state);
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  function deleteBarang(id) {
    const usedInBuy = state.pembelian.some((t) => t.items.some((i) => i.barangId === id));
    const usedInSell = state.penjualan.some((t) => t.items.some((i) => i.barangId === id));
    if (usedInBuy || usedInSell) {
      showToast("Barang tidak dapat dihapus karena sudah memiliki riwayat transaksi.", "warning");
      return;
    }

    const target = state.barang.find((b) => b.id === id);
    if (!target) return;

    openConfirmModal(
      "Hapus Barang?",
      `Yakin ingin menghapus "${target.nama}" (${target.id}) dari Master Barang?`,
      () => {
        state.barang = state.barang.filter((b) => b.id !== id);
        saveState(state);
        renderCurrentView();
        showToast("Barang berhasil dihapus.", "success");
      },
      "Hapus"
    );
  }

  // =========================================================================
  // 3. Master Supplier & Master Customer
  // =========================================================================

  function renderMasterPartner(container, type) {
    const isSupplier = type === "supplier";
    const list = isSupplier ? state.suppliers : state.customers;
    const searchVal = isSupplier ? filters.supplierSearch : filters.customerSearch;
    const kw = searchVal.toLowerCase();

    const filtered = list.filter(
      (p) =>
        !kw ||
        p.id.toLowerCase().includes(kw) ||
        p.nama.toLowerCase().includes(kw) ||
        p.kontak.toLowerCase().includes(kw) ||
        p.alamat.toLowerCase().includes(kw)
    );

    const searchInputId = `search-${type}`;

    container.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="search" id="${searchInputId}" placeholder="Cari kode, nama, kontak, atau alamat ${isSupplier ? "supplier" : "customer"}..." value="${escapeHtml(searchVal)}" />
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn ${isSupplier ? "btn-emerald" : "btn-sky"}" id="btn-add-${type}">
            + Tambah ${isSupplier ? "Supplier" : "Customer"}
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama ${isSupplier ? "Supplier" : "Customer"}</th>
                <th>Kontak PIC</th>
                <th>Telepon</th>
                <th>Email</th>
                <th>Alamat</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map(
                        (p) => `
                <tr>
                  <td class="font-mono fw-600">${escapeHtml(p.id)}</td>
                  <td class="fw-600">${escapeHtml(p.nama)}</td>
                  <td>${escapeHtml(p.kontak)}</td>
                  <td>${escapeHtml(p.telepon)}</td>
                  <td>${escapeHtml(p.email || "-")}</td>
                  <td>${escapeHtml(p.alamat)}</td>
                  <td class="text-center">
                    <div class="action-group">
                      <button type="button" class="btn btn-secondary btn-sm" data-edit-partner="${escapeHtml(p.id)}">Edit</button>
                      <button type="button" class="btn btn-outline-danger btn-sm" data-del-partner="${escapeHtml(p.id)}">Hapus</button>
                    </div>
                  </td>
                </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" class="empty-state"><strong>Data ${isSupplier ? "supplier" : "customer"} kosong</strong>Tambahkan data baru atau ubah kata kunci pencarian.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById(searchInputId).addEventListener("input", (e) => {
      if (isSupplier) filters.supplierSearch = e.target.value;
      else filters.customerSearch = e.target.value;
      renderMasterPartner(container, type);
      const inp = document.getElementById(searchInputId);
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });

    document.getElementById(`btn-add-${type}`).addEventListener("click", () => openPartnerModal(type));
    container.querySelectorAll("[data-edit-partner]").forEach((btn) => {
      btn.addEventListener("click", () => openPartnerModal(type, btn.getAttribute("data-edit-partner")));
    });
    container.querySelectorAll("[data-del-partner]").forEach((btn) => {
      btn.addEventListener("click", () => deletePartner(type, btn.getAttribute("data-del-partner")));
    });
  }

  function openPartnerModal(type, editId = null) {
    const isSupplier = type === "supplier";
    const list = isSupplier ? state.suppliers : state.customers;
    const existing = editId ? list.find((p) => p.id === editId) : null;
    const defaultId = existing ? existing.id : generateNextCode(list, isSupplier ? "SUP-" : "CUS-", 3);

    openModal({
      title: existing
        ? `Edit ${isSupplier ? "Supplier" : "Customer"} (${existing.id})`
        : `Tambah ${isSupplier ? "Master Supplier" : "Master Customer"}`,
      bodyHtml: `
        <form id="form-partner" class="login-form">
          <div class="form-row">
            <div class="form-group">
              <label for="prt-id">Kode</label>
              <input id="prt-id" type="text" value="${escapeHtml(defaultId)}" ${existing ? "readonly" : "required"} />
            </div>
            <div class="form-group">
              <label for="prt-nama">Nama ${isSupplier ? "Supplier" : "Customer"}</label>
              <input id="prt-nama" type="text" value="${escapeHtml(existing ? existing.nama : "")}" placeholder="PT / CV / Toko..." required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="prt-kontak">Nama PIC / Kontak</label>
              <input id="prt-kontak" type="text" value="${escapeHtml(existing ? existing.kontak : "")}" required />
            </div>
            <div class="form-group">
              <label for="prt-telepon">Telepon</label>
              <input id="prt-telepon" type="text" value="${escapeHtml(existing ? existing.telepon : "")}" required />
            </div>
          </div>
          <div class="form-group">
            <label for="prt-email">Email</label>
            <input id="prt-email" type="email" value="${escapeHtml(existing ? existing.email || "" : "")}" placeholder="email@perusahaan.co.id" />
          </div>
          <div class="form-group">
            <label for="prt-alamat">Alamat</label>
            <textarea id="prt-alamat" required>${escapeHtml(existing ? existing.alamat : "")}</textarea>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Batal</button>
        <button type="submit" form="form-partner" class="btn ${isSupplier ? "btn-emerald" : "btn-sky"}">
          ${existing ? "Simpan Perubahan" : "Simpan Data"}
        </button>
      `,
      onMount: () => {
        document.getElementById("form-partner").addEventListener("submit", (e) => {
          e.preventDefault();
          const id = document.getElementById("prt-id").value.trim().toUpperCase();
          const nama = document.getElementById("prt-nama").value.trim();
          const kontak = document.getElementById("prt-kontak").value.trim();
          const telepon = document.getElementById("prt-telepon").value.trim();
          const email = document.getElementById("prt-email").value.trim();
          const alamat = document.getElementById("prt-alamat").value.trim();

          if (!id || !nama || !kontak || !telepon || !alamat) {
            showToast("Mohon lengkapi seluruh kolom wajib.", "error");
            return;
          }
          if (!existing && list.some((p) => p.id === id)) {
            showToast(`Kode ${id} sudah terdaftar.`, "error");
            return;
          }

          if (existing) {
            Object.assign(existing, { nama, kontak, telepon, email, alamat });
            showToast(`Data ${nama} berhasil diperbarui.`, "success");
          } else {
            list.push({ id, nama, kontak, telepon, email, alamat });
            showToast(`Data ${nama} berhasil ditambahkan.`, "success");
          }

          saveState(state);
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  function deletePartner(type, id) {
    const isSupplier = type === "supplier";
    const list = isSupplier ? state.suppliers : state.customers;
    const isUsed = isSupplier
      ? state.pembelian.some((t) => t.supplierId === id)
      : state.penjualan.some((t) => t.customerId === id);

    if (isUsed) {
      showToast(
        `${isSupplier ? "Supplier" : "Customer"} tidak dapat dihapus karena sudah terhubung pada transaksi.`,
        "warning"
      );
      return;
    }

    const target = list.find((p) => p.id === id);
    if (!target) return;

    openConfirmModal(
      `Hapus ${isSupplier ? "Supplier" : "Customer"}?`,
      `Yakin ingin menghapus "${target.nama}" (${target.id})?`,
      () => {
        if (isSupplier) state.suppliers = state.suppliers.filter((p) => p.id !== id);
        else state.customers = state.customers.filter((p) => p.id !== id);
        saveState(state);
        renderCurrentView();
        showToast("Data berhasil dihapus.", "success");
      },
      "Hapus"
    );
  }

  // =========================================================================
  // 4. Transaksi Pembelian & Penjualan
  // =========================================================================

  function renderTransaksiList(container, type) {
    const isBuy = type === "pembelian";
    const list = isBuy ? state.pembelian : state.penjualan;
    const kw = (isBuy ? filters.pembelianSearch : filters.penjualanSearch).toLowerCase();

    const rows = [...list]
      .filter((t) => {
        const partner = isBuy ? t.supplierNama : t.customerNama;
        return (
          !kw ||
          t.id.toLowerCase().includes(kw) ||
          partner.toLowerCase().includes(kw) ||
          (t.catatan || "").toLowerCase().includes(kw)
        );
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id));

    const searchId = `search-${type}`;

    container.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="search" id="${searchId}" placeholder="Cari nomor nota, ${isBuy ? "supplier" : "customer"}, atau catatan..." value="${escapeHtml(isBuy ? filters.pembelianSearch : filters.penjualanSearch)}" />
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn ${isBuy ? "btn-emerald" : "btn-sky"}" id="btn-new-${type}">
            + Transaksi ${isBuy ? "Pembelian" : "Penjualan"} Baru
          </button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>No. Nota</th>
                <th>Tanggal</th>
                <th>${isBuy ? "Supplier" : "Customer"}</th>
                <th>Petugas</th>
                <th class="text-center">Item</th>
                <th class="text-right">Total Nilai</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map((t) => {
                        const qtySum = t.items.reduce((s, i) => s + Number(i.qty || 0), 0);
                        return `
                        <tr>
                          <td class="font-mono fw-700">${escapeHtml(t.id)}</td>
                          <td>${formatTanggal(t.tanggal)}</td>
                          <td class="fw-600">${escapeHtml(isBuy ? t.supplierNama : t.customerNama)}</td>
                          <td>${escapeHtml(t.petugas)}</td>
                          <td class="text-center"><span class="badge badge-slate">${t.items.length} baris (${qtySum} qty)</span></td>
                          <td class="text-right fw-700">${formatRupiah(t.total)}</td>
                          <td class="text-center">
                            <div class="action-group">
                              <button type="button" class="btn btn-secondary btn-sm" data-view-trx="${escapeHtml(t.id)}">Detail / Nota</button>
                              <button type="button" class="btn btn-outline-danger btn-sm" data-del-trx="${escapeHtml(t.id)}">Hapus</button>
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="7" class="empty-state"><strong>Belum ada transaksi ${type}</strong>Klik tombol tambah di atas untuk mencatat transaksi baru.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById(searchId).addEventListener("input", (e) => {
      if (isBuy) filters.pembelianSearch = e.target.value;
      else filters.penjualanSearch = e.target.value;
      renderTransaksiList(container, type);
      const inp = document.getElementById(searchId);
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });

    document.getElementById(`btn-new-${type}`).addEventListener("click", () => openTransaksiFormModal(type));
    container.querySelectorAll("[data-view-trx]").forEach((btn) => {
      btn.addEventListener("click", () => openTransaksiDetailModal(type, btn.getAttribute("data-view-trx")));
    });
    container.querySelectorAll("[data-del-trx]").forEach((btn) => {
      btn.addEventListener("click", () => deleteTransaksi(type, btn.getAttribute("data-del-trx")));
    });
  }

  function openTransaksiFormModal(type) {
    const isBuy = type === "pembelian";
    const lockHargaJual = !isBuy && currentUser.role === "penjualan";
    const partners = isBuy ? state.suppliers : state.customers;
    const list = isBuy ? state.pembelian : state.penjualan;
    const prefix = isBuy ? "PB-2026-" : "PJ-2026-";
    const nextNo = generateNextCode(list, prefix, 3);

    if (!partners.length) {
      showToast(`Tambahkan data ${isBuy ? "Supplier" : "Customer"} terlebih dahulu.`, "warning");
      return;
    }
    if (!state.barang.length) {
      showToast("Master Barang masih kosong.", "warning");
      return;
    }

    // Item draft rows
    const availableInitial = isBuy ? state.barang[0] : state.barang.find((b) => b.stok > 0) || state.barang[0];
    const draftItems = [
      {
        barangId: availableInitial.id,
        qty: 1,
        harga: isBuy ? availableInitial.hargaBeli : availableInitial.hargaJual,
      },
    ];

    openModal({
      title: isBuy ? "Catat Transaksi Pembelian Baru" : "Catat Transaksi Penjualan Baru",
      large: true,
      bodyHtml: `
        <form id="form-trx" class="login-form">
          ${
            lockHargaJual
              ? `<div class="alert alert-info">
                  <strong>Ketetapan Harga Berlaku:</strong> Harga jual diambil otomatis dari ketetapan <strong>Manajer Penjualan</strong> dan tidak dapat diubah oleh Bagian Penjualan.
                 </div>`
              : ""
          }
          <div class="form-row-3">
            <div class="form-group">
              <label for="trx-id">No. Nota</label>
              <input id="trx-id" type="text" value="${escapeHtml(nextNo)}" required />
            </div>
            <div class="form-group">
              <label for="trx-tanggal">Tanggal</label>
              <input id="trx-tanggal" type="date" value="${todayISO()}" required />
            </div>
            <div class="form-group">
              <label for="trx-partner">${isBuy ? "Supplier" : "Customer"}</label>
              <select id="trx-partner" required>
                ${partners.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nama)} (${escapeHtml(p.id)})</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="trx-items-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>Daftar Barang (${isBuy ? "Stok akan bertambah otomatis" : "Stok akan berkurang otomatis"})</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-add-trx-row">+ Tambah Baris Barang</button>
            </div>
            <div id="trx-rows-container" style="display:flex;flex-direction:column;gap:10px;"></div>
            <div class="trx-total-bar">
              <span>Grand Total Transaksi</span>
              <span id="trx-grand-total">Rp 0</span>
            </div>
          </div>

          <div class="form-group">
            <label for="trx-catatan">Catatan Transaksi (Opsional)</label>
            <input id="trx-catatan" type="text" placeholder="Contoh: Pembayaran tempo 14 hari / pengiriman ekspedisi" />
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Batal</button>
        <button type="submit" form="form-trx" class="btn ${isBuy ? "btn-emerald" : "btn-sky"}">
          Simpan Transaksi &amp; Perbarui Stok
        </button>
      `,
      onMount: () => {
        const rowsContainer = document.getElementById("trx-rows-container");
        const grandTotalEl = document.getElementById("trx-grand-total");

        function renderRows() {
          let grandTotal = 0;
          rowsContainer.innerHTML = draftItems
            .map((row, idx) => {
              const brg = state.barang.find((b) => b.id === row.barangId) || state.barang[0];
              const sub = Number(row.qty || 0) * Number(row.harga || 0);
              grandTotal += sub;
              return `
              <div class="trx-item-row" data-row-idx="${idx}">
                <div class="form-group">
                  <label>Barang ${!isBuy ? `(Stok: ${brg.stok} ${escapeHtml(brg.satuan)})` : `(Stok saat ini: ${brg.stok})`}</label>
                  <select class="trx-select-barang" data-idx="${idx}">
                    ${state.barang
                      .map(
                        (b) =>
                          `<option value="${escapeHtml(b.id)}" ${b.id === row.barangId ? "selected" : ""}>${escapeHtml(
                            b.id
                          )} — ${escapeHtml(b.nama)} (Stok: ${b.stok})</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div class="form-group">
                  <label>Qty</label>
                  <input type="number" class="trx-input-qty" data-idx="${idx}" min="1" ${!isBuy ? `max="${Math.max(1, brg.stok)}"` : ""} value="${row.qty}" required />
                </div>
                <div class="form-group">
                  <label>${
                    isBuy
                      ? "Harga Beli (Rp)"
                      : lockHargaJual
                      ? "Harga Jual (Terkunci)"
                      : "Harga Jual (Rp)"
                  }</label>
                  <input type="number" class="trx-input-harga ${lockHargaJual ? "locked-price" : ""}" data-idx="${idx}" min="0" step="500" value="${
                lockHargaJual ? brg.hargaJual : row.harga
              }" ${lockHargaJual ? 'readonly tabindex="-1"' : "required"} />
                </div>
                <div class="form-group">
                  <label>Subtotal</label>
                  <input type="text" class="trx-input-subtotal" value="${formatRupiah(
                    Number(row.qty || 0) * Number(lockHargaJual ? brg.hargaJual : row.harga || 0)
                  )}" readonly style="background:#f1f5f9;font-weight:700;" />
                </div>
                <button type="button" class="btn btn-outline-danger btn-sm trx-del-row" data-idx="${idx}" ${
                  draftItems.length === 1 ? "disabled" : ""
                } title="Hapus baris">✕</button>
              </div>`;
            })
            .join("");

          grandTotalEl.textContent = formatRupiah(grandTotal);

          rowsContainer.querySelectorAll(".trx-select-barang").forEach((sel) => {
            sel.addEventListener("change", (e) => {
              const i = Number(e.target.dataset.idx);
              const b = state.barang.find((x) => x.id === e.target.value);
              draftItems[i].barangId = e.target.value;
              if (b) {
                draftItems[i].harga = isBuy ? b.hargaBeli : b.hargaJual;
              }
              renderRows();
            });
          });

          rowsContainer.querySelectorAll(".trx-input-qty").forEach((inp) => {
            inp.addEventListener("input", (e) => {
              const i = Number(e.target.dataset.idx);
              draftItems[i].qty = Math.max(1, parseInt(e.target.value || "1", 10));
              updateTotalsOnly();
            });
          });

          rowsContainer.querySelectorAll(".trx-input-harga").forEach((inp) => {
            inp.addEventListener("input", (e) => {
              if (lockHargaJual) return;
              const i = Number(e.target.dataset.idx);
              draftItems[i].harga = Math.max(0, Number(e.target.value || 0));
              updateTotalsOnly();
            });
          });

          rowsContainer.querySelectorAll(".trx-del-row").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const i = Number(e.target.dataset.idx);
              if (draftItems.length > 1) {
                draftItems.splice(i, 1);
                renderRows();
              }
            });
          });
        }

        function updateTotalsOnly() {
          let gt = 0;
          draftItems.forEach((row, idx) => {
            const brg = state.barang.find((b) => b.id === row.barangId);
            const effectiveHarga = lockHargaJual && brg ? Number(brg.hargaJual || 0) : Number(row.harga || 0);
            const sub = Number(row.qty || 0) * effectiveHarga;
            gt += sub;
            const rowEl = rowsContainer.querySelector(`[data-row-idx="${idx}"]`);
            if (rowEl) {
              const subInp = rowEl.querySelector(".trx-input-subtotal");
              if (subInp) subInp.value = formatRupiah(sub);
            }
          });
          grandTotalEl.textContent = formatRupiah(gt);
        }

        document.getElementById("btn-add-trx-row").addEventListener("click", () => {
          const b = state.barang[0];
          draftItems.push({
            barangId: b.id,
            qty: 1,
            harga: isBuy ? b.hargaBeli : b.hargaJual,
          });
          renderRows();
        });

        renderRows();

        document.getElementById("form-trx").addEventListener("submit", (e) => {
          e.preventDefault();
          const trxId = document.getElementById("trx-id").value.trim().toUpperCase();
          const tanggal = document.getElementById("trx-tanggal").value;
          const partnerId = document.getElementById("trx-partner").value;
          const catatan = document.getElementById("trx-catatan").value.trim();

          if (!trxId || !tanggal || !partnerId) {
            showToast("Nomor nota, tanggal, dan partner wajib diisi.", "error");
            return;
          }
          if (list.some((t) => t.id === trxId)) {
            showToast(`Nomor nota ${trxId} sudah terdaftar.`, "error");
            return;
          }

          // Agregasi qty per barang untuk validasi stok pada penjualan
          const qtyPerBarang = {};
          const finalItems = draftItems.map((row) => {
            const brg = state.barang.find((b) => b.id === row.barangId);
            const qty = Math.max(1, parseInt(row.qty || "1", 10));
            const harga = lockHargaJual ? Number(brg.hargaJual || 0) : Math.max(0, Number(row.harga || 0));
            qtyPerBarang[row.barangId] = (qtyPerBarang[row.barangId] || 0) + qty;
            return {
              barangId: brg.id,
              nama: brg.nama,
              satuan: brg.satuan,
              qty,
              harga,
              hargaBeli: brg.hargaBeli,
              subtotal: qty * harga,
            };
          });

          if (!isBuy) {
            for (const [bId, totalQty] of Object.entries(qtyPerBarang)) {
              const brg = state.barang.find((b) => b.id === bId);
              if (!brg || totalQty > brg.stok) {
                showToast(
                  `Stok "${brg ? brg.nama : bId}" tidak mencukupi (Tersedia: ${brg ? brg.stok : 0}, Diminta: ${totalQty}).`,
                  "error"
                );
                return;
              }
            }
          }

          const total = finalItems.reduce((s, it) => s + it.subtotal, 0);
          const partner = partners.find((p) => p.id === partnerId);

          if (isBuy) {
            state.pembelian.push({
              id: trxId,
              tanggal,
              supplierId: partner.id,
              supplierNama: partner.nama,
              petugas: currentUser.nama,
              catatan,
              items: finalItems.map(({ hargaBeli, ...rest }) => rest),
              total,
            });
          } else {
            state.penjualan.push({
              id: trxId,
              tanggal,
              customerId: partner.id,
              customerNama: partner.nama,
              petugas: currentUser.nama,
              catatan,
              items: finalItems,
              total,
            });
          }

          saveState(state);
          closeModal();
          renderCurrentView();
          showToast(
            `Transaksi ${trxId} tersimpan & stok barang berhasil ${isBuy ? "bertambah" : "berkurang"}.`,
            "success"
          );
        });
      },
    });
  }

  function openTransaksiDetailModal(type, trxId) {
    const isBuy = type === "pembelian";
    const list = isBuy ? state.pembelian : state.penjualan;
    const trx = list.find((t) => t.id === trxId);
    if (!trx) return;

    openModal({
      title: `${isBuy ? "Nota Pembelian" : "Invoice Penjualan"} — ${trx.id}`,
      large: true,
      bodyHtml: `
        <div class="invoice-box">
          <div class="invoice-head">
            <div>
              <div style="font-size:18px;font-weight:800;color:var(--primary);">INTRAVA</div>
              <div class="text-muted" style="font-size:12px;">Inventory &amp; Trading Application</div>
            </div>
            <div style="text-align:right;">
              <div class="font-mono fw-700" style="font-size:15px;">${escapeHtml(trx.id)}</div>
              <div class="text-muted">${formatTanggal(trx.tanggal)}</div>
            </div>
          </div>
          <div class="form-row" style="margin-bottom:14px;">
            <div>
              <div class="text-muted" style="font-size:12px;">${isBuy ? "Supplier" : "Customer"}</div>
              <div class="fw-700">${escapeHtml(isBuy ? trx.supplierNama : trx.customerNama)}</div>
            </div>
            <div>
              <div class="text-muted" style="font-size:12px;">Petugas Pencatat</div>
              <div class="fw-600">${escapeHtml(trx.petugas)}</div>
            </div>
          </div>
          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Barang</th>
                  <th class="text-right">Qty</th>
                  <th class="text-right">Harga Satuan</th>
                  <th class="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${trx.items
                  .map(
                    (it) => `
                  <tr>
                    <td class="font-mono">${escapeHtml(it.barangId)}</td>
                    <td class="fw-600">${escapeHtml(it.nama)}</td>
                    <td class="text-right">${it.qty} ${escapeHtml(it.satuan)}</td>
                    <td class="text-right">${formatRupiah(it.harga)}</td>
                    <td class="text-right fw-700">${formatRupiah(it.subtotal)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="4" class="text-right fw-700">GRAND TOTAL</td>
                  <td class="text-right fw-700" style="font-size:15px;color:var(--primary);">${formatRupiah(trx.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          ${
            trx.catatan
              ? `<div style="margin-top:12px;font-size:12.5px;color:var(--text-muted);"><strong>Catatan:</strong> ${escapeHtml(trx.catatan)}</div>`
              : ""
          }
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" onclick="window.print()">Cetak Nota</button>
        <button type="button" class="btn btn-primary" data-close-modal>Tutup</button>
      `,
    });
  }

  function deleteTransaksi(type, trxId) {
    const isBuy = type === "pembelian";
    const list = isBuy ? state.pembelian : state.penjualan;
    const trx = list.find((t) => t.id === trxId);
    if (!trx) return;

    // Jika menghapus pembelian, pastikan stok tidak menjadi negatif karena barang sudah terjual
    if (isBuy) {
      for (const it of trx.items) {
        const brg = state.barang.find((b) => b.id === it.barangId);
        if (brg && brg.stok - Number(it.qty) < 0) {
          showToast(
            `Pembelian ${trxId} tidak dapat dihapus karena stok "${brg.nama}" akan menjadi negatif (sudah terjual).`,
            "error"
          );
          return;
        }
      }
    }

    openConfirmModal(
      `Hapus Transaksi ${trxId}?`,
      `Menghapus transaksi ini akan ${isBuy ? "mengurangi" : "mengembalikan"} jumlah stok barang secara otomatis.`,
      () => {
        if (isBuy) state.pembelian = state.pembelian.filter((t) => t.id !== trxId);
        else state.penjualan = state.penjualan.filter((t) => t.id !== trxId);
        saveState(state);
        renderCurrentView();
        showToast(`Transaksi ${trxId} dihapus & stok disesuaikan.`, "success");
      },
      "Hapus Transaksi"
    );
  }

  // =========================================================================
  // 4b. Transaksi Penetapan Harga Jual (Khusus Manajer Penjualan)
  // =========================================================================

  function renderPenetapanHarga(container) {
    const kw = filters.penetapanSearch.toLowerCase();
    const barangRows = state.barang.filter(
      (b) =>
        !kw ||
        b.id.toLowerCase().includes(kw) ||
        b.nama.toLowerCase().includes(kw) ||
        b.kategori.toLowerCase().includes(kw)
    );

    const historyRows = [...(state.penetapanHarga || [])].sort(
      (a, b) => b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id)
    );

    const avgMarginPct = state.barang.length
      ? Math.round(
          state.barang.reduce((s, b) => {
            const m = b.hargaBeli > 0 ? ((b.hargaJual - b.hargaBeli) / b.hargaBeli) * 100 : 0;
            return s + m;
          }, 0) / state.barang.length
        )
      : 0;

    container.innerHTML = `
      <div class="alert alert-info" style="margin-bottom:16px;">
        <strong>Wewenang Manajer Penjualan:</strong> Setiap transaksi penetapan harga jual akan memperbarui harga jual resmi barang dan otomatis mengunci harga tersebut pada transaksi Bagian Penjualan.
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Produk Ditetapkan Harganya</div>
          <div class="kpi-value">${state.barang.length} Barang</div>
          <div class="kpi-note">Berlaku aktif untuk Bagian Penjualan</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Rata-rata Margin Jual</div>
          <div class="kpi-value" style="color:var(--emerald);">${avgMarginPct}%</div>
          <div class="kpi-note">Selisih rata-rata harga jual vs beli</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Dokumen Penetapan</div>
          <div class="kpi-value">${historyRows.length} Dokumen</div>
          <div class="kpi-note">${historyRows[0] ? "Terakhir: " + formatTanggal(historyRows[0].tanggal) : "Belum ada dokumen"}</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="search" id="search-penetapan" placeholder="Cari kode, nama, atau kategori barang..." value="${escapeHtml(filters.penetapanSearch)}" />
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-primary" id="btn-new-penetapan">+ Transaksi Penetapan Harga Jual</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">Daftar Harga Jual Aktif</h3>
            <p class="card-subtitle">Klik &ldquo;Tetapkan Harga&rdquo; untuk membuat transaksi penetapan harga pada barang tertentu</p>
          </div>
        </div>
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th class="text-right">Harga Beli</th>
                <th class="text-right">Harga Jual Aktif</th>
                <th class="text-right">Margin</th>
                <th class="text-right">Stok</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                barangRows.length
                  ? barangRows
                      .map((b) => {
                        const margin = Number(b.hargaJual) - Number(b.hargaBeli);
                        const pct = b.hargaBeli > 0 ? Math.round((margin / b.hargaBeli) * 100) : 0;
                        return `
                        <tr>
                          <td class="font-mono fw-600">${escapeHtml(b.id)}</td>
                          <td class="fw-600">${escapeHtml(b.nama)}</td>
                          <td><span class="badge badge-slate">${escapeHtml(b.kategori)}</span></td>
                          <td class="text-right">${formatRupiah(b.hargaBeli)}</td>
                          <td class="text-right fw-700" style="color:var(--primary);">${formatRupiah(b.hargaJual)}</td>
                          <td class="text-right">
                            <span class="badge ${margin >= 0 ? "badge-emerald" : "badge-rose"}">${formatRupiah(margin)} (${pct}%)</span>
                          </td>
                          <td class="text-right">${b.stok} ${escapeHtml(b.satuan)}</td>
                          <td class="text-center">
                            <button type="button" class="btn btn-secondary btn-sm" data-set-harga="${escapeHtml(b.id)}">Tetapkan Harga</button>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="8" class="empty-state"><strong>Barang tidak ditemukan</strong></td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Riwayat Transaksi Penetapan Harga Jual</h3>
            <p class="card-subtitle">Jejak perubahan harga jual resmi oleh Manajer Penjualan</p>
          </div>
        </div>
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>No. Dokumen</th>
                <th>Tanggal</th>
                <th>Manajer Penjualan</th>
                <th>Ringkasan Perubahan</th>
                <th>Catatan</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                historyRows.length
                  ? historyRows
                      .map((ph) => {
                        const ringkas = ph.items
                          .map((i) => `${i.nama}: ${formatRupiah(i.hargaJualBaru)}`)
                          .join(", ");
                        return `
                        <tr>
                          <td class="font-mono fw-700">${escapeHtml(ph.id)}</td>
                          <td>${formatTanggal(ph.tanggal)}</td>
                          <td class="fw-600">${escapeHtml(ph.petugas)}</td>
                          <td style="max-width:340px;">${escapeHtml(ringkas)}</td>
                          <td>${escapeHtml(ph.catatan || "-")}</td>
                          <td class="text-center">
                            <button type="button" class="btn btn-secondary btn-sm" data-view-ph="${escapeHtml(ph.id)}">Detail / Cetak</button>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="6" class="empty-state"><strong>Belum ada riwayat penetapan harga jual</strong></td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("search-penetapan").addEventListener("input", (e) => {
      filters.penetapanSearch = e.target.value;
      renderPenetapanHarga(container);
      const inp = document.getElementById("search-penetapan");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });

    document.getElementById("btn-new-penetapan").addEventListener("click", () => openPenetapanHargaModal());
    container.querySelectorAll("[data-set-harga]").forEach((btn) => {
      btn.addEventListener("click", () => openPenetapanHargaModal(btn.getAttribute("data-set-harga")));
    });
    container.querySelectorAll("[data-view-ph]").forEach((btn) => {
      btn.addEventListener("click", () => openPenetapanHargaDetailModal(btn.getAttribute("data-view-ph")));
    });
  }

  function openPenetapanHargaModal(preselectBarangId = null) {
    if (!state.barang.length) {
      showToast("Master Barang masih kosong.", "warning");
      return;
    }
    const nextNo = generateNextCode(state.penetapanHarga || [], "PH-2026-", 3);
    const initialBarang =
      (preselectBarangId && state.barang.find((b) => b.id === preselectBarangId)) || state.barang[0];

    const draftRows = [
      {
        barangId: initialBarang.id,
        hargaJualBaru: initialBarang.hargaJual,
      },
    ];

    openModal({
      title: "Transaksi Penetapan Harga Jual Baru",
      large: true,
      bodyHtml: `
        <form id="form-ph" class="login-form">
          <div class="form-row">
            <div class="form-group">
              <label for="ph-id">No. Dokumen</label>
              <input id="ph-id" type="text" value="${escapeHtml(nextNo)}" required />
            </div>
            <div class="form-group">
              <label for="ph-tanggal">Tanggal Berlaku</label>
              <input id="ph-tanggal" type="date" value="${todayISO()}" required />
            </div>
          </div>

          <div class="trx-items-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>Daftar Barang yang Ditetapkan Harga Jualnya</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-add-ph-row">+ Tambah Barang</button>
            </div>
            <div id="ph-rows-container" style="display:flex;flex-direction:column;gap:10px;"></div>
          </div>

          <div class="form-group">
            <label for="ph-catatan">Catatan / Keterangan Penetapan Harga</label>
            <input id="ph-catatan" type="text" placeholder="Contoh: Penyesuaian margin akhir tahun 2026" />
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Batal</button>
        <button type="submit" form="form-ph" class="btn btn-primary">Simpan &amp; Terapkan Harga Jual</button>
      `,
      onMount: () => {
        const rowsContainer = document.getElementById("ph-rows-container");

        function renderPhRows() {
          rowsContainer.innerHTML = draftRows
            .map((row, idx) => {
              const brg = state.barang.find((b) => b.id === row.barangId) || state.barang[0];
              const margin = Number(row.hargaJualBaru || 0) - Number(brg.hargaBeli || 0);
              const pct = brg.hargaBeli > 0 ? Math.round((margin / brg.hargaBeli) * 100) : 0;
              return `
              <div class="trx-item-row" data-ph-idx="${idx}">
                <div class="form-group">
                  <label>Barang (Beli: ${formatRupiah(brg.hargaBeli)})</label>
                  <select class="ph-select-barang" data-idx="${idx}">
                    ${state.barang
                      .map(
                        (b) =>
                          `<option value="${escapeHtml(b.id)}" ${b.id === row.barangId ? "selected" : ""}>${escapeHtml(
                            b.id
                          )} — ${escapeHtml(b.nama)}</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div class="form-group">
                  <label>Harga Lama</label>
                  <input type="text" value="${formatRupiah(brg.hargaJual)}" readonly class="locked-price" />
                </div>
                <div class="form-group">
                  <label>Harga Jual Baru (Rp)</label>
                  <input type="number" class="ph-input-harga" data-idx="${idx}" min="0" step="500" value="${row.hargaJualBaru}" required />
                </div>
                <div class="form-group">
                  <label>Margin Baru</label>
                  <input type="text" class="ph-margin-preview" value="${formatRupiah(margin)} (${pct}%)" readonly style="background:#f1f5f9;font-weight:700;color:${
                margin >= 0 ? "var(--emerald)" : "var(--rose)"
              };" />
                </div>
                <button type="button" class="btn btn-outline-danger btn-sm ph-del-row" data-idx="${idx}" ${
                  draftRows.length === 1 ? "disabled" : ""
                } title="Hapus baris">✕</button>
              </div>`;
            })
            .join("");

          rowsContainer.querySelectorAll(".ph-select-barang").forEach((sel) => {
            sel.addEventListener("change", (e) => {
              const i = Number(e.target.dataset.idx);
              const b = state.barang.find((x) => x.id === e.target.value);
              draftRows[i].barangId = e.target.value;
              if (b) draftRows[i].hargaJualBaru = b.hargaJual;
              renderPhRows();
            });
          });

          rowsContainer.querySelectorAll(".ph-input-harga").forEach((inp) => {
            inp.addEventListener("input", (e) => {
              const i = Number(e.target.dataset.idx);
              draftRows[i].hargaJualBaru = Math.max(0, Number(e.target.value || 0));
              const brg = state.barang.find((b) => b.id === draftRows[i].barangId);
              const margin = draftRows[i].hargaJualBaru - Number(brg ? brg.hargaBeli : 0);
              const pct = brg && brg.hargaBeli > 0 ? Math.round((margin / brg.hargaBeli) * 100) : 0;
              const rowEl = rowsContainer.querySelector(`[data-ph-idx="${i}"]`);
              const preview = rowEl ? rowEl.querySelector(".ph-margin-preview") : null;
              if (preview) {
                preview.value = `${formatRupiah(margin)} (${pct}%)`;
                preview.style.color = margin >= 0 ? "var(--emerald)" : "var(--rose)";
              }
            });
          });

          rowsContainer.querySelectorAll(".ph-del-row").forEach((btn) => {
            btn.addEventListener("click", (e) => {
              const i = Number(e.target.dataset.idx);
              if (draftRows.length > 1) {
                draftRows.splice(i, 1);
                renderPhRows();
              }
            });
          });
        }

        document.getElementById("btn-add-ph-row").addEventListener("click", () => {
          const unused = state.barang.find((b) => !draftRows.some((r) => r.barangId === b.id)) || state.barang[0];
          draftRows.push({
            barangId: unused.id,
            hargaJualBaru: unused.hargaJual,
          });
          renderPhRows();
        });

        renderPhRows();

        document.getElementById("form-ph").addEventListener("submit", (e) => {
          e.preventDefault();
          const phId = document.getElementById("ph-id").value.trim().toUpperCase();
          const tanggal = document.getElementById("ph-tanggal").value;
          const catatan = document.getElementById("ph-catatan").value.trim();

          if (!phId || !tanggal) {
            showToast("No. Dokumen dan Tanggal wajib diisi.", "error");
            return;
          }
          if ((state.penetapanHarga || []).some((p) => p.id === phId)) {
            showToast(`No. Dokumen ${phId} sudah terdaftar.`, "error");
            return;
          }

          const items = draftRows.map((row) => {
            const brg = state.barang.find((b) => b.id === row.barangId);
            const hargaBaru = Math.max(0, Number(row.hargaJualBaru || 0));
            return {
              barangId: brg.id,
              nama: brg.nama,
              satuan: brg.satuan,
              hargaBeli: brg.hargaBeli,
              hargaJualLama: brg.hargaJual,
              hargaJualBaru: hargaBaru,
            };
          });

          // Terapkan harga jual baru ke Master Barang
          items.forEach((it) => {
            const brg = state.barang.find((b) => b.id === it.barangId);
            if (brg) brg.hargaJual = it.hargaJualBaru;
          });

          if (!Array.isArray(state.penetapanHarga)) state.penetapanHarga = [];
          state.penetapanHarga.push({
            id: phId,
            tanggal,
            petugas: currentUser.nama,
            catatan,
            items,
          });

          saveState(state);
          closeModal();
          renderCurrentView();
          showToast(`Penetapan harga jual ${phId} berhasil disimpan & diterapkan.`, "success");
        });
      },
    });
  }

  function openPenetapanHargaDetailModal(phId) {
    const ph = (state.penetapanHarga || []).find((p) => p.id === phId);
    if (!ph) return;

    openModal({
      title: `Dokumen Penetapan Harga Jual — ${ph.id}`,
      large: true,
      bodyHtml: `
        <div class="invoice-box">
          <div class="invoice-head">
            <div>
              <div style="font-size:18px;font-weight:800;color:var(--primary);">INTRAVA</div>
              <div class="text-muted" style="font-size:12px;">Surat Ketetapan Harga Jual Resmi</div>
            </div>
            <div style="text-align:right;">
              <div class="font-mono fw-700" style="font-size:15px;">${escapeHtml(ph.id)}</div>
              <div class="text-muted">${formatTanggal(ph.tanggal)}</div>
            </div>
          </div>
          <div style="margin-bottom:14px;">
            <div class="text-muted" style="font-size:12px;">Ditetapkan Oleh</div>
            <div class="fw-700">${escapeHtml(ph.petugas)} (Manajer Penjualan)</div>
          </div>
          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Barang</th>
                  <th class="text-right">Harga Beli</th>
                  <th class="text-right">Harga Jual Lama</th>
                  <th class="text-right">Harga Jual Baru</th>
                </tr>
              </thead>
              <tbody>
                ${ph.items
                  .map(
                    (it) => `
                  <tr>
                    <td class="font-mono">${escapeHtml(it.barangId)}</td>
                    <td class="fw-600">${escapeHtml(it.nama)}</td>
                    <td class="text-right">${formatRupiah(it.hargaBeli)}</td>
                    <td class="text-right text-muted">${formatRupiah(it.hargaJualLama)}</td>
                    <td class="text-right fw-700" style="color:var(--primary);">${formatRupiah(it.hargaJualBaru)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          ${
            ph.catatan
              ? `<div style="margin-top:12px;font-size:12.5px;color:var(--text-muted);"><strong>Catatan:</strong> ${escapeHtml(ph.catatan)}</div>`
              : ""
          }
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" onclick="window.print()">Cetak Dokumen</button>
        <button type="button" class="btn btn-primary" data-close-modal>Tutup</button>
      `,
    });
  }

  // =========================================================================
  // 5. Laporan Pembelian & Laporan Penjualan
  // =========================================================================

  function renderLaporanTransaksi(container, type) {
    const isBuy = type === "pembelian";
    const list = isBuy ? state.pembelian : state.penjualan;
    const partners = isBuy ? state.suppliers : state.customers;

    const fromVal = isBuy ? filters.lapPembelianFrom : filters.lapPenjualanFrom;
    const toVal = isBuy ? filters.lapPembelianTo : filters.lapPenjualanTo;
    const partnerVal = isBuy ? filters.lapPembelianSupplier : filters.lapPenjualanCustomer;

    const filtered = [...list]
      .filter((t) => {
        if (fromVal && t.tanggal < fromVal) return false;
        if (toVal && t.tanggal > toVal) return false;
        const pid = isBuy ? t.supplierId : t.customerId;
        if (partnerVal !== "all" && pid !== partnerVal) return false;
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    const totalNilai = filtered.reduce((s, t) => s + Number(t.total || 0), 0);
    const totalUnit = filtered.reduce(
      (s, t) => s + t.items.reduce((si, it) => si + Number(it.qty || 0), 0),
      0
    );
    const totalHpp = isBuy
      ? 0
      : filtered.reduce(
          (s, t) =>
            s +
            t.items.reduce((si, it) => {
              const brg = state.barang.find((b) => b.id === it.barangId);
              const modal = it.hargaBeli != null ? it.hargaBeli : brg ? brg.hargaBeli : 0;
              return si + Number(it.qty || 0) * Number(modal || 0);
            }, 0),
          0
        );
    const estimasiLaba = totalNilai - totalHpp;

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${isBuy ? "Total Nilai Pembelian" : "Total Omzet Penjualan"}</div>
          <div class="kpi-value">${formatRupiah(totalNilai)}</div>
          <div class="kpi-note">Sesuai filter periode aktif</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Jumlah Transaksi</div>
          <div class="kpi-value">${filtered.length} Nota</div>
          <div class="kpi-note">${totalUnit} unit/pcs barang ${isBuy ? "masuk" : "terjual"}</div>
        </div>
        ${
          !isBuy
            ? `<div class="kpi-card">
                <div class="kpi-label">Estimasi Laba Kotor</div>
                <div class="kpi-value" style="color:var(--emerald);">${formatRupiah(estimasiLaba)}</div>
                <div class="kpi-note">Selisih harga jual &amp; harga beli</div>
              </div>`
            : `<div class="kpi-card">
                <div class="kpi-label">Rata-rata per Transaksi</div>
                <div class="kpi-value">${formatRupiah(filtered.length ? Math.round(totalNilai / filtered.length) : 0)}</div>
                <div class="kpi-note">Nilai rata-rata nota pembelian</div>
              </div>`
        }
      </div>

      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="date" id="lap-from" value="${escapeHtml(fromVal)}" title="Tanggal mulai" />
          <input type="date" id="lap-to" value="${escapeHtml(toVal)}" title="Tanggal akhir" />
          <select id="lap-partner">
            <option value="all">Semua ${isBuy ? "Supplier" : "Customer"}</option>
            ${partners
              .map(
                (p) =>
                  `<option value="${escapeHtml(p.id)}" ${partnerVal === p.id ? "selected" : ""}>${escapeHtml(p.nama)}</option>`
              )
              .join("")}
          </select>
          <button type="button" class="btn btn-ghost btn-sm" id="lap-reset-filter">Reset Filter</button>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-secondary" id="lap-export-csv">Export CSV</button>
          <button type="button" class="btn btn-primary" onclick="window.print()">Cetak Laporan</button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>No. Nota</th>
                <th>Tanggal</th>
                <th>${isBuy ? "Supplier" : "Customer"}</th>
                <th>Rincian Barang</th>
                <th class="text-right">Total Qty</th>
                <th class="text-right">Total Nilai</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map((t) => {
                        const qty = t.items.reduce((s, i) => s + Number(i.qty || 0), 0);
                        const rincian = t.items.map((i) => `${i.nama} (${i.qty})`).join(", ");
                        return `
                        <tr>
                          <td class="font-mono fw-700">${escapeHtml(t.id)}</td>
                          <td>${formatTanggal(t.tanggal)}</td>
                          <td class="fw-600">${escapeHtml(isBuy ? t.supplierNama : t.customerNama)}</td>
                          <td style="max-width:340px;">${escapeHtml(rincian)}</td>
                          <td class="text-right">${qty}</td>
                          <td class="text-right fw-700">${formatRupiah(t.total)}</td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="6" class="empty-state"><strong>Tidak ada data laporan pada filter ini</strong></td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("lap-from").addEventListener("change", (e) => {
      if (isBuy) filters.lapPembelianFrom = e.target.value;
      else filters.lapPenjualanFrom = e.target.value;
      renderLaporanTransaksi(container, type);
    });
    document.getElementById("lap-to").addEventListener("change", (e) => {
      if (isBuy) filters.lapPembelianTo = e.target.value;
      else filters.lapPenjualanTo = e.target.value;
      renderLaporanTransaksi(container, type);
    });
    document.getElementById("lap-partner").addEventListener("change", (e) => {
      if (isBuy) filters.lapPembelianSupplier = e.target.value;
      else filters.lapPenjualanCustomer = e.target.value;
      renderLaporanTransaksi(container, type);
    });
    document.getElementById("lap-reset-filter").addEventListener("click", () => {
      if (isBuy) {
        filters.lapPembelianFrom = "";
        filters.lapPembelianTo = "";
        filters.lapPembelianSupplier = "all";
      } else {
        filters.lapPenjualanFrom = "";
        filters.lapPenjualanTo = "";
        filters.lapPenjualanCustomer = "all";
      }
      renderLaporanTransaksi(container, type);
    });

    document.getElementById("lap-export-csv").addEventListener("click", () => {
      const headers = ["No Nota", "Tanggal", isBuy ? "Supplier" : "Customer", "Petugas", "Total Qty", "Total Nilai (Rp)"];
      const csvRows = filtered.map((t) => [
        t.id,
        t.tanggal,
        isBuy ? t.supplierNama : t.customerNama,
        t.petugas,
        t.items.reduce((s, i) => s + Number(i.qty || 0), 0),
        t.total,
      ]);
      exportToCSV(`INTRAVA_Laporan_${type}_${todayISO()}.csv`, headers, csvRows);
      showToast("File CSV laporan berhasil diunduh.", "success");
    });
  }

  // =========================================================================
  // 6. Laporan Stok (Dapat Diakses Bagian Pembelian & Bagian Penjualan)
  // =========================================================================

  function renderLaporanStok(container) {
    const allRows = getStockReportRows(state);
    const categories = ["all", ...new Set(allRows.map((r) => r.kategori))];
    const kw = filters.lapStokSearch.toLowerCase();

    const rows = allRows.filter((r) => {
      const matchSearch =
        !kw || r.id.toLowerCase().includes(kw) || r.nama.toLowerCase().includes(kw);
      const matchKat = filters.lapStokKategori === "all" || r.kategori === filters.lapStokKategori;
      const matchStatus = filters.lapStokStatus === "all" || r.status === filters.lapStokStatus;
      return matchSearch && matchKat && matchStatus;
    });

    const totalStokAkhir = rows.reduce((s, r) => s + r.stokAkhir, 0);
    const totalMasuk = rows.reduce((s, r) => s + r.masuk, 0);
    const totalKeluar = rows.reduce((s, r) => s + r.keluar, 0);
    const totalNilai = rows.reduce((s, r) => s + r.nilaiStok, 0);

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Stok Akhir</div>
          <div class="kpi-value">${totalStokAkhir} Unit/Pcs</div>
          <div class="kpi-note">${rows.length} barang ditampilkan</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Barang Masuk</div>
          <div class="kpi-value" style="color:var(--emerald);">+${totalMasuk}</div>
          <div class="kpi-note">Akumulasi transaksi pembelian</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Barang Keluar</div>
          <div class="kpi-value" style="color:var(--sky);">-${totalKeluar}</div>
          <div class="kpi-note">Akumulasi transaksi penjualan</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Nilai Total Persediaan</div>
          <div class="kpi-value">${formatRupiah(totalNilai)}</div>
          <div class="kpi-note">Valuasi stok akhir (harga beli)</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-filters">
          <input type="search" id="stok-search" placeholder="Cari kode atau nama barang..." value="${escapeHtml(filters.lapStokSearch)}" />
          <select id="stok-kat">
            ${categories
              .map(
                (k) =>
                  `<option value="${escapeHtml(k)}" ${filters.lapStokKategori === k ? "selected" : ""}>${
                    k === "all" ? "Semua Kategori" : escapeHtml(k)
                  }</option>`
              )
              .join("")}
          </select>
          <select id="stok-status">
            ${["all", "Aman", "Menipis", "Habis"]
              .map(
                (st) =>
                  `<option value="${st}" ${filters.lapStokStatus === st ? "selected" : ""}>${
                    st === "all" ? "Semua Status" : st
                  }</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-secondary" id="stok-export-csv">Export CSV</button>
          <button type="button" class="btn btn-primary" onclick="window.print()">Cetak Laporan</button>
        </div>
      </div>

      <div class="card">
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th class="text-right">Stok Awal</th>
                <th class="text-right">Masuk</th>
                <th class="text-right">Keluar</th>
                <th class="text-right">Stok Akhir</th>
                <th class="text-right">Min</th>
                <th>Status</th>
                <th class="text-right">Nilai Persediaan</th>
                <th class="text-center">Mutasi</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map((r) => {
                        const badgeClass =
                          r.status === "Habis" ? "badge-rose" : r.status === "Menipis" ? "badge-amber" : "badge-emerald";
                        return `
                        <tr>
                          <td class="font-mono fw-600">${escapeHtml(r.id)}</td>
                          <td class="fw-600">${escapeHtml(r.nama)}</td>
                          <td>${escapeHtml(r.kategori)}</td>
                          <td class="text-right">${r.stokAwal}</td>
                          <td class="text-right" style="color:var(--emerald);font-weight:600;">+${r.masuk}</td>
                          <td class="text-right" style="color:var(--sky);font-weight:600;">-${r.keluar}</td>
                          <td class="text-right fw-700">${r.stokAkhir} ${escapeHtml(r.satuan)}</td>
                          <td class="text-right text-muted">${r.stokMin}</td>
                          <td><span class="badge ${badgeClass}">${r.status}</span></td>
                          <td class="text-right fw-600">${formatRupiah(r.nilaiStok)}</td>
                          <td class="text-center">
                            <button type="button" class="btn btn-secondary btn-sm" data-mutasi-id="${escapeHtml(r.id)}">Kartu Stok</button>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="11" class="empty-state"><strong>Tidak ada data stok yang sesuai filter</strong></td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("stok-search").addEventListener("input", (e) => {
      filters.lapStokSearch = e.target.value;
      renderLaporanStok(container);
      const inp = document.getElementById("stok-search");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });
    document.getElementById("stok-kat").addEventListener("change", (e) => {
      filters.lapStokKategori = e.target.value;
      renderLaporanStok(container);
    });
    document.getElementById("stok-status").addEventListener("change", (e) => {
      filters.lapStokStatus = e.target.value;
      renderLaporanStok(container);
    });

    document.getElementById("stok-export-csv").addEventListener("click", () => {
      const headers = [
        "Kode",
        "Nama Barang",
        "Kategori",
        "Satuan",
        "Stok Awal",
        "Masuk",
        "Keluar",
        "Stok Akhir",
        "Stok Min",
        "Status",
        "Nilai Persediaan (Rp)",
      ];
      const csvRows = rows.map((r) => [
        r.id,
        r.nama,
        r.kategori,
        r.satuan,
        r.stokAwal,
        r.masuk,
        r.keluar,
        r.stokAkhir,
        r.stokMin,
        r.status,
        r.nilaiStok,
      ]);
      exportToCSV(`INTRAVA_Laporan_Stok_${todayISO()}.csv`, headers, csvRows);
      showToast("File CSV Laporan Stok berhasil diunduh.", "success");
    });

    container.querySelectorAll("[data-mutasi-id]").forEach((btn) => {
      btn.addEventListener("click", () => openKartuStokModal(btn.getAttribute("data-mutasi-id")));
    });
  }

  function openKartuStokModal(barangId) {
    const brg = state.barang.find((b) => b.id === barangId);
    if (!brg) return;

    const events = [];
    state.pembelian.forEach((t) => {
      t.items.forEach((it) => {
        if (it.barangId === barangId) {
          events.push({
            tanggal: t.tanggal,
            nota: t.id,
            jenis: "Pembelian (Masuk)",
            partner: t.supplierNama,
            delta: Number(it.qty),
          });
        }
      });
    });
    state.penjualan.forEach((t) => {
      t.items.forEach((it) => {
        if (it.barangId === barangId) {
          events.push({
            tanggal: t.tanggal,
            nota: t.id,
            jenis: "Penjualan (Keluar)",
            partner: t.customerNama,
            delta: -Number(it.qty),
          });
        }
      });
    });

    events.sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.nota.localeCompare(b.nota));

    let saldo = Number(brg.stokAwal || 0);
    const rowsHtml = events
      .map((ev) => {
        saldo += ev.delta;
        const isIn = ev.delta > 0;
        return `
        <tr>
          <td>${formatTanggal(ev.tanggal)}</td>
          <td class="font-mono fw-600">${escapeHtml(ev.nota)}</td>
          <td><span class="badge ${isIn ? "badge-emerald" : "badge-sky"}">${ev.jenis}</span></td>
          <td>${escapeHtml(ev.partner)}</td>
          <td class="text-right fw-700" style="color:${isIn ? "var(--emerald)" : "var(--sky)"};">
            ${isIn ? "+" + ev.delta : ev.delta}
          </td>
          <td class="text-right fw-700">${saldo}</td>
        </tr>`;
      })
      .join("");

    openModal({
      title: `Kartu Mutasi Stok — ${brg.nama} (${brg.id})`,
      large: true,
      bodyHtml: `
        <div class="alert alert-info">
          Stok Awal: <strong>${brg.stokAwal} ${escapeHtml(brg.satuan)}</strong> • Stok Akhir Saat Ini: <strong>${brg.stok} ${escapeHtml(brg.satuan)}</strong>
        </div>
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>No. Nota</th>
                <th>Aktivitas</th>
                <th>Supplier / Customer</th>
                <th class="text-right">Perubahan</th>
                <th class="text-right">Saldo Stok</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>-</td>
                <td class="font-mono">AWAL</td>
                <td><span class="badge badge-slate">Saldo Awal</span></td>
                <td>Persediaan Awal</td>
                <td class="text-right">${brg.stokAwal}</td>
                <td class="text-right fw-700">${brg.stokAwal}</td>
              </tr>
              ${rowsHtml || `<tr><td colspan="6" class="empty-state">Belum ada mutasi transaksi untuk barang ini.</td></tr>`}
            </tbody>
          </table>
        </div>
      `,
      footerHtml: `<button type="button" class="btn btn-primary" data-close-modal>Tutup</button>`,
    });
  }

  // =========================================================================
  // Modal Helpers
  // =========================================================================

  function openModal({ title, bodyHtml, footerHtml, large = false, onMount = null }) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="modal-dialog ${large ? "modal-lg" : ""}">
        <div class="modal-header">
          <h3 class="modal-title">${escapeHtml(title)}</h3>
          <button type="button" class="icon-btn" data-close-modal aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-footer">${footerHtml || ""}</div>
      </div>
    `;
    root.classList.remove("hidden");

    root.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    root.onclick = (e) => {
      if (e.target === root) closeModal();
    };

    if (typeof onMount === "function") onMount();
  }

  function openConfirmModal(title, message, onConfirm, confirmLabel = "Ya, Lanjutkan") {
    openModal({
      title,
      bodyHtml: `<p style="margin:0;font-size:14px;">${escapeHtml(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-close-modal>Batal</button>
        <button type="button" class="btn btn-danger" id="btn-confirm-ok">${escapeHtml(confirmLabel)}</button>
      `,
      onMount: () => {
        document.getElementById("btn-confirm-ok").addEventListener("click", () => {
          closeModal();
          onConfirm();
        });
      },
    });
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    root.classList.add("hidden");
    root.innerHTML = "";
  }

  // =========================================================================
  // Bootstrap
  // =========================================================================

  document.addEventListener("DOMContentLoaded", () => {
    initAuthEvents();
    renderAppVisibility();
  });
})();
