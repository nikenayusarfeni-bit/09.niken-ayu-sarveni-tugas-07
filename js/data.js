/* ==========================================================================
   INTRAVA — Data Seed, State Persistence & Shared Helpers
   Author  : Niken Ayu Sarfeni
   Version : 2026.001
   ========================================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEY = "intrava_app_state_v2026_001";
  const SESSION_KEY = "intrava_session_v2026_001";

  const APP_INFO = {
    name: "INTRAVA",
    fullName: "Inventory & Trading Application",
    author: "Niken Ayu Sarfeni",
    version: "2026.001",
  };

  const DEMO_USERS = [
    {
      id: "USR-01",
      username: "pembelian",
      password: "pembelian123",
      nama: "Siti Rahmawati",
      jabatan: "Staf Bagian Pembelian",
      role: "pembelian",
      roleLabel: "Bagian Pembelian",
    },
    {
      id: "USR-02",
      username: "penjualan",
      password: "penjualan123",
      nama: "Budi Santoso",
      jabatan: "Staf Bagian Penjualan",
      role: "penjualan",
      roleLabel: "Bagian Penjualan",
    },
    {
      id: "USR-03",
      username: "manajer",
      password: "manajer123",
      nama: "Dewi Kartika",
      jabatan: "Manajer Penjualan",
      role: "manajer_penjualan",
      roleLabel: "Manajer Penjualan",
    },
  ];

  function createSeedState() {
    const suppliers = [
      {
        id: "SUP-001",
        nama: "PT Nusantara Teknologi",
        kontak: "Bapak Hendra",
        telepon: "021-5551001",
        email: "sales@nusantaratek.co.id",
        alamat: "Jl. Jend. Sudirman Kav. 45, Jakarta Selatan",
      },
      {
        id: "SUP-002",
        nama: "CV Mitra Perangkat",
        kontak: "Ibu Ratna",
        telepon: "022-4202202",
        email: "order@mitraperangkat.id",
        alamat: "Jl. Asia Afrika No. 88, Bandung",
      },
      {
        id: "SUP-003",
        nama: "PT Sinar Jaya Distribusi",
        kontak: "Bapak Agus",
        telepon: "031-5313303",
        email: "distribusi@sinarjaya.co.id",
        alamat: "Jl. Basuki Rahmat No. 12, Surabaya",
      },
      {
        id: "SUP-004",
        nama: "PT Global Komponen",
        kontak: "Ibu Dewi",
        telepon: "021-6284404",
        email: "cs@globalkomponen.com",
        alamat: "Jl. Mangga Dua Raya No. 18, Jakarta Utara",
      },
    ];

    const customers = [
      {
        id: "CUS-001",
        nama: "PT Maju Bersama",
        kontak: "Bapak Andi Wijaya",
        telepon: "021-7885501",
        email: "procurement@majubersama.co.id",
        alamat: "Jl. TB Simatupang No. 20, Jakarta Selatan",
      },
      {
        id: "CUS-002",
        nama: "CV Karya Mandiri",
        kontak: "Ibu Sari Lestari",
        telepon: "024-8416602",
        email: "sari@karyamandiri.id",
        alamat: "Jl. Pemuda No. 55, Semarang",
      },
      {
        id: "CUS-003",
        nama: "Toko Digital Sentosa",
        kontak: "Bapak Rizky",
        telepon: "0274-517703",
        email: "rizky@digitalsentosa.com",
        alamat: "Jl. Malioboro No. 102, Yogyakarta",
      },
      {
        id: "CUS-004",
        nama: "PT Cipta Solusi Abadi",
        kontak: "Ibu Maya Putri",
        telepon: "031-5998804",
        email: "maya@ciptasolusi.co.id",
        alamat: "Jl. Ahmad Yani No. 74, Surabaya",
      },
    ];

    const barangBase = [
      {
        id: "BRG-001",
        nama: 'Laptop Business Pro 14"',
        kategori: "Komputer",
        satuan: "Unit",
        hargaBeli: 8500000,
        hargaJual: 10200000,
        stokAwal: 6,
        stokMin: 5,
      },
      {
        id: "BRG-002",
        nama: 'Monitor LED IPS 24"',
        kategori: "Komputer",
        satuan: "Unit",
        hargaBeli: 1650000,
        hargaJual: 2150000,
        stokAwal: 8,
        stokMin: 5,
      },
      {
        id: "BRG-003",
        nama: "Printer Laser Multifungsi",
        kategori: "Periferal",
        satuan: "Unit",
        hargaBeli: 2400000,
        hargaJual: 2950000,
        stokAwal: 4,
        stokMin: 4,
      },
      {
        id: "BRG-004",
        nama: "Keyboard Mekanikal Wireless",
        kategori: "Aksesoris",
        satuan: "Pcs",
        hargaBeli: 420000,
        hargaJual: 580000,
        stokAwal: 15,
        stokMin: 8,
      },
      {
        id: "BRG-005",
        nama: "Mouse Ergonomis Bluetooth",
        kategori: "Aksesoris",
        satuan: "Pcs",
        hargaBeli: 185000,
        hargaJual: 260000,
        stokAwal: 20,
        stokMin: 10,
      },
      {
        id: "BRG-006",
        nama: "Router WiFi 6 Dual Band",
        kategori: "Jaringan",
        satuan: "Unit",
        hargaBeli: 780000,
        hargaJual: 1050000,
        stokAwal: 5,
        stokMin: 5,
      },
      {
        id: "BRG-007",
        nama: "SSD NVMe 1TB Gen4",
        kategori: "Penyimpanan",
        satuan: "Pcs",
        hargaBeli: 1100000,
        hargaJual: 1450000,
        stokAwal: 10,
        stokMin: 6,
      },
      {
        id: "BRG-008",
        nama: "Webcam Full HD 1080p",
        kategori: "Aksesoris",
        satuan: "Pcs",
        hargaBeli: 320000,
        hargaJual: 450000,
        stokAwal: 7,
        stokMin: 5,
      },
    ];

    const pembelian = [
      {
        id: "PB-2026-001",
        tanggal: "2026-11-25",
        supplierId: "SUP-001",
        supplierNama: "PT Nusantara Teknologi",
        petugas: "Siti Rahmawati",
        catatan: "Pengadaan stok laptop dan monitor bulan November",
        items: [
          { barangId: "BRG-001", nama: 'Laptop Business Pro 14"', satuan: "Unit", qty: 6, harga: 8500000, subtotal: 51000000 },
          { barangId: "BRG-002", nama: 'Monitor LED IPS 24"', satuan: "Unit", qty: 8, harga: 1650000, subtotal: 13200000 },
        ],
        total: 64200000,
      },
      {
        id: "PB-2026-002",
        tanggal: "2026-11-28",
        supplierId: "SUP-002",
        supplierNama: "CV Mitra Perangkat",
        petugas: "Siti Rahmawati",
        catatan: "Restock printer dan keyboard",
        items: [
          { barangId: "BRG-003", nama: "Printer Laser Multifungsi", satuan: "Unit", qty: 6, harga: 2400000, subtotal: 14400000 },
          { barangId: "BRG-004", nama: "Keyboard Mekanikal Wireless", satuan: "Pcs", qty: 20, harga: 420000, subtotal: 8400000 },
        ],
        total: 22800000,
      },
      {
        id: "PB-2026-003",
        tanggal: "2026-12-02",
        supplierId: "SUP-003",
        supplierNama: "PT Sinar Jaya Distribusi",
        petugas: "Siti Rahmawati",
        catatan: "Pembelian aksesoris dan perangkat jaringan",
        items: [
          { barangId: "BRG-002", nama: 'Monitor LED IPS 24"', satuan: "Unit", qty: 4, harga: 1650000, subtotal: 6600000 },
          { barangId: "BRG-005", nama: "Mouse Ergonomis Bluetooth", satuan: "Pcs", qty: 25, harga: 185000, subtotal: 4625000 },
          { barangId: "BRG-006", nama: "Router WiFi 6 Dual Band", satuan: "Unit", qty: 8, harga: 780000, subtotal: 6240000 },
        ],
        total: 17465000,
      },
      {
        id: "PB-2026-004",
        tanggal: "2026-12-05",
        supplierId: "SUP-004",
        supplierNama: "PT Global Komponen",
        petugas: "Siti Rahmawati",
        catatan: "Stok tambahan awal Desember",
        items: [
          { barangId: "BRG-001", nama: 'Laptop Business Pro 14"', satuan: "Unit", qty: 4, harga: 8500000, subtotal: 34000000 },
          { barangId: "BRG-007", nama: "SSD NVMe 1TB Gen4", satuan: "Pcs", qty: 15, harga: 1100000, subtotal: 16500000 },
          { barangId: "BRG-008", nama: "Webcam Full HD 1080p", satuan: "Pcs", qty: 10, harga: 320000, subtotal: 3200000 },
        ],
        total: 53700000,
      },
    ];

    const penjualan = [
      {
        id: "PJ-2026-001",
        tanggal: "2026-12-01",
        customerId: "CUS-001",
        customerNama: "PT Maju Bersama",
        petugas: "Budi Santoso",
        catatan: "Pengiriman paket workstation kantor",
        items: [
          { barangId: "BRG-001", nama: 'Laptop Business Pro 14"', satuan: "Unit", qty: 4, harga: 10200000, hargaBeli: 8500000, subtotal: 40800000 },
          { barangId: "BRG-002", nama: 'Monitor LED IPS 24"', satuan: "Unit", qty: 4, harga: 2150000, hargaBeli: 1650000, subtotal: 8600000 },
          { barangId: "BRG-005", nama: "Mouse Ergonomis Bluetooth", satuan: "Pcs", qty: 12, harga: 260000, hargaBeli: 185000, subtotal: 3120000 },
        ],
        total: 52520000,
      },
      {
        id: "PJ-2026-002",
        tanggal: "2026-12-04",
        customerId: "CUS-002",
        customerNama: "CV Karya Mandiri",
        petugas: "Budi Santoso",
        catatan: "Pesanan upgrade perangkat administrasi",
        items: [
          { barangId: "BRG-003", nama: "Printer Laser Multifungsi", satuan: "Unit", qty: 3, harga: 2950000, hargaBeli: 2400000, subtotal: 8850000 },
          { barangId: "BRG-004", nama: "Keyboard Mekanikal Wireless", satuan: "Pcs", qty: 10, harga: 580000, hargaBeli: 420000, subtotal: 5800000 },
          { barangId: "BRG-007", nama: "SSD NVMe 1TB Gen4", satuan: "Pcs", qty: 6, harga: 1450000, hargaBeli: 1100000, subtotal: 8700000 },
        ],
        total: 23350000,
      },
      {
        id: "PJ-2026-003",
        tanggal: "2026-12-07",
        customerId: "CUS-003",
        customerNama: "Toko Digital Sentosa",
        petugas: "Budi Santoso",
        catatan: "Pesanan reseller Yogyakarta",
        items: [
          { barangId: "BRG-002", nama: 'Monitor LED IPS 24"', satuan: "Unit", qty: 6, harga: 2150000, hargaBeli: 1650000, subtotal: 12900000 },
          { barangId: "BRG-006", nama: "Router WiFi 6 Dual Band", satuan: "Unit", qty: 5, harga: 1050000, hargaBeli: 780000, subtotal: 5250000 },
          { barangId: "BRG-008", nama: "Webcam Full HD 1080p", satuan: "Pcs", qty: 7, harga: 450000, hargaBeli: 320000, subtotal: 3150000 },
        ],
        total: 21300000,
      },
      {
        id: "PJ-2026-004",
        tanggal: "2026-12-08",
        customerId: "CUS-004",
        customerNama: "PT Cipta Solusi Abadi",
        petugas: "Budi Santoso",
        catatan: "Proyek pengadaan tim IT Surabaya",
        items: [
          { barangId: "BRG-001", nama: 'Laptop Business Pro 14"', satuan: "Unit", qty: 4, harga: 10200000, hargaBeli: 8500000, subtotal: 40800000 },
          { barangId: "BRG-003", nama: "Printer Laser Multifungsi", satuan: "Unit", qty: 4, harga: 2950000, hargaBeli: 2400000, subtotal: 11800000 },
          { barangId: "BRG-007", nama: "SSD NVMe 1TB Gen4", satuan: "Pcs", qty: 5, harga: 1450000, hargaBeli: 1100000, subtotal: 7250000 },
        ],
        total: 59850000,
      },
      {
        id: "PJ-2026-005",
        tanggal: "2026-12-09",
        customerId: "CUS-001",
        customerNama: "PT Maju Bersama",
        petugas: "Budi Santoso",
        catatan: "Pembelian aksesoris meeting room",
        items: [
          { barangId: "BRG-004", nama: "Keyboard Mekanikal Wireless", satuan: "Pcs", qty: 8, harga: 580000, hargaBeli: 420000, subtotal: 4640000 },
          { barangId: "BRG-005", nama: "Mouse Ergonomis Bluetooth", satuan: "Pcs", qty: 10, harga: 260000, hargaBeli: 185000, subtotal: 2600000 },
          { barangId: "BRG-006", nama: "Router WiFi 6 Dual Band", satuan: "Unit", qty: 4, harga: 1050000, hargaBeli: 780000, subtotal: 4200000 },
          { barangId: "BRG-008", nama: "Webcam Full HD 1080p", satuan: "Pcs", qty: 8, harga: 450000, hargaBeli: 320000, subtotal: 3600000 },
        ],
        total: 15040000,
      },
    ];

    const penetapanHarga = [
      {
        id: "PH-2026-001",
        tanggal: "2026-11-24",
        petugas: "Dewi Kartika",
        catatan: "Penetapan harga jual resmi kategori komputer & periferal",
        items: [
          {
            barangId: "BRG-001",
            nama: 'Laptop Business Pro 14"',
            satuan: "Unit",
            hargaBeli: 8500000,
            hargaJualLama: 9800000,
            hargaJualBaru: 10200000,
          },
          {
            barangId: "BRG-002",
            nama: 'Monitor LED IPS 24"',
            satuan: "Unit",
            hargaBeli: 1650000,
            hargaJualLama: 2050000,
            hargaJualBaru: 2150000,
          },
          {
            barangId: "BRG-003",
            nama: "Printer Laser Multifungsi",
            satuan: "Unit",
            hargaBeli: 2400000,
            hargaJualLama: 2850000,
            hargaJualBaru: 2950000,
          },
          {
            barangId: "BRG-004",
            nama: "Keyboard Mekanikal Wireless",
            satuan: "Pcs",
            hargaBeli: 420000,
            hargaJualLama: 550000,
            hargaJualBaru: 580000,
          },
        ],
      },
      {
        id: "PH-2026-002",
        tanggal: "2026-11-30",
        petugas: "Dewi Kartika",
        catatan: "Penetapan harga jual resmi aksesoris, jaringan & penyimpanan",
        items: [
          {
            barangId: "BRG-005",
            nama: "Mouse Ergonomis Bluetooth",
            satuan: "Pcs",
            hargaBeli: 185000,
            hargaJualLama: 245000,
            hargaJualBaru: 260000,
          },
          {
            barangId: "BRG-006",
            nama: "Router WiFi 6 Dual Band",
            satuan: "Unit",
            hargaBeli: 780000,
            hargaJualLama: 990000,
            hargaJualBaru: 1050000,
          },
          {
            barangId: "BRG-007",
            nama: "SSD NVMe 1TB Gen4",
            satuan: "Pcs",
            hargaBeli: 1100000,
            hargaJualLama: 1400000,
            hargaJualBaru: 1450000,
          },
          {
            barangId: "BRG-008",
            nama: "Webcam Full HD 1080p",
            satuan: "Pcs",
            hargaBeli: 320000,
            hargaJualLama: 430000,
            hargaJualBaru: 450000,
          },
        ],
      },
    ];

    const state = {
      suppliers,
      customers,
      barang: barangBase.map((b) => ({ ...b, stok: b.stokAwal })),
      pembelian,
      penjualan,
      penetapanHarga,
    };

    recalculateAllStocks(state);
    return state;
  }

  /**
   * Menghitung ulang stok setiap barang secara konsisten dari:
   * stok = stokAwal + totalMasuk (pembelian) - totalKeluar (penjualan)
   */
  function recalculateAllStocks(state) {
    const masukMap = {};
    const keluarMap = {};

    (state.pembelian || []).forEach((trx) => {
      (trx.items || []).forEach((it) => {
        masukMap[it.barangId] = (masukMap[it.barangId] || 0) + Number(it.qty || 0);
      });
    });

    (state.penjualan || []).forEach((trx) => {
      (trx.items || []).forEach((it) => {
        keluarMap[it.barangId] = (keluarMap[it.barangId] || 0) + Number(it.qty || 0);
      });
    });

    (state.barang || []).forEach((b) => {
      const masuk = masukMap[b.id] || 0;
      const keluar = keluarMap[b.id] || 0;
      b.stok = Number(b.stokAwal || 0) + masuk - keluar;
    });
  }

  function getStockReportRows(state) {
    const masukMap = {};
    const keluarMap = {};

    (state.pembelian || []).forEach((trx) => {
      (trx.items || []).forEach((it) => {
        masukMap[it.barangId] = (masukMap[it.barangId] || 0) + Number(it.qty || 0);
      });
    });

    (state.penjualan || []).forEach((trx) => {
      (trx.items || []).forEach((it) => {
        keluarMap[it.barangId] = (keluarMap[it.barangId] || 0) + Number(it.qty || 0);
      });
    });

    return (state.barang || []).map((b) => {
      const masuk = masukMap[b.id] || 0;
      const keluar = keluarMap[b.id] || 0;
      const stokAkhir = Number(b.stokAwal || 0) + masuk - keluar;
      const status =
        stokAkhir <= 0 ? "Habis" : stokAkhir <= Number(b.stokMin || 0) ? "Menipis" : "Aman";
      return {
        ...b,
        masuk,
        keluar,
        stokAkhir,
        nilaiStok: stokAkhir * Number(b.hargaBeli || 0),
        status,
      };
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.barang)) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      if (!Array.isArray(parsed.penetapanHarga)) {
        parsed.penetapanHarga = createSeedState().penetapanHarga;
        saveState(parsed);
      }
      recalculateAllStocks(parsed);
      return parsed;
    } catch (err) {
      const seed = createSeedState();
      return seed;
    }
  }

  function saveState(state) {
    recalculateAllStocks(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Gagal menyimpan state ke localStorage:", err);
    }
  }

  function resetDemoState() {
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(user) {
    try {
      if (user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (err) {
      console.warn("Gagal menyimpan sesi:", err);
    }
  }

  function formatRupiah(num) {
    const n = Number(num || 0);
    return "Rp " + n.toLocaleString("id-ID");
  }

  function formatTanggal(isoDate) {
    if (!isoDate) return "-";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const bulan = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
    ];
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parts[2]} ${bulan[mIdx] || parts[1]} ${parts[0]}`;
  }

  function generateNextCode(list, prefix, padLen) {
    let maxNum = 0;
    (list || []).forEach((item) => {
      const id = String(item.id || "");
      if (id.startsWith(prefix)) {
        const suffix = id.slice(prefix.length).replace(/\D/g, "");
        const val = parseInt(suffix, 10);
        if (!isNaN(val) && val > maxNum) maxNum = val;
      }
    });
    return prefix + String(maxNum + 1).padStart(padLen || 3, "0");
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function exportToCSV(filename, headers, rows) {
    const escapeCell = (val) => {
      const s = String(val == null ? "" : val).replace(/"/g, '""');
      return `"${s}"`;
    };
    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCell).join(",")]
        .concat(rows.map((r) => r.map(escapeCell).join(",")))
        .join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  global.IntravaData = {
    APP_INFO,
    DEMO_USERS,
    loadState,
    saveState,
    resetDemoState,
    loadSession,
    saveSession,
    recalculateAllStocks,
    getStockReportRows,
    formatRupiah,
    formatTanggal,
    generateNextCode,
    escapeHtml,
    exportToCSV,
  };
})(window);

