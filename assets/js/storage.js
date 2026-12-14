/**
 * ============================================================================
 * Raja Ayam - Modul Penyimpanan LocalStorage & Fungsi Kalkulasi Bisnis
 * ============================================================================
 * Mengimplementasikan function, selection (if/else/switch), looping (reduce),
 * object manipulation, serta pengelolaan state di browser LocalStorage.
 */

const STORAGE_KEYS = {
  CART: 'rajaAyam_cart_v1',
  PROMO: 'rajaAyam_promo_v1',
  SERVICE_TYPE: 'rajaAyam_serviceType_v1',
  TRANSACTIONS: 'rajaAyam_transactions_v1',
  CUSTOMER_ORDERS: 'rajaAyam_customerOrders_v1',
  MENU_OVERRIDES: 'rajaAyam_menuOverrides_v1',
  ADMIN_SESSION: 'rajaAyam_adminSession_v1'
};

/**
 * Format angka menjadi mata uang Rupiah Indonesia (contoh: Rp 25.000).
 * @param {number} amount
 * @returns {string}
 */
function formatRupiah(amount) {
  const safeNumber = Number(amount) || 0;
  return 'Rp ' + safeNumber.toLocaleString('id-ID');
}

/**
 * Mengambil daftar item keranjang dari LocalStorage.
 * @returns {Array<Object>}
 */
function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

/**
 * Menyimpan daftar item keranjang ke LocalStorage.
 * @param {Array<Object>} cart
 */
function saveCart(cart) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

/**
 * Menghapus seluruh item keranjang dan kode promo aktif.
 */
function clearCartStorage() {
  localStorage.removeItem(STORAGE_KEYS.CART);
  localStorage.removeItem(STORAGE_KEYS.PROMO);
}

/**
 * Mengambil atau mengatur kode promo aktif di LocalStorage.
 */
function getActivePromoCode() {
  return localStorage.getItem(STORAGE_KEYS.PROMO) || '';
}

function setActivePromoCode(code) {
  if (!code) {
    localStorage.removeItem(STORAGE_KEYS.PROMO);
  } else {
    localStorage.setItem(STORAGE_KEYS.PROMO, code.toUpperCase());
  }
}

/**
 * Mengambil atau menyimpan tipe layanan terpilih (dine-in / take-away / delivery).
 */
function getSavedServiceType() {
  return localStorage.getItem(STORAGE_KEYS.SERVICE_TYPE) || 'dine-in';
}

function setSavedServiceType(serviceType) {
  localStorage.setItem(STORAGE_KEYS.SERVICE_TYPE, serviceType);
}

/**
 * Menghitung ringkasan pembayaran lengkap: Subtotal, Diskon, Pajak 10%, Ongkir, Total.
 * Mengimplementasikan looping (reduce) dan selection (if/else & switch).
 * @param {Array<Object>} cart
 * @param {string} serviceType
 * @param {string} promoCode
 * @returns {Object}
 */
function calculateOrderSummary(cart, serviceType, promoCode) {
  // Hitung subtotal menggunakan looping reduce
  const subtotal = cart.reduce(function (total, item) {
    return total + (item.unitPrice * item.qty);
  }, 0);

  // Tentukan biaya pengiriman berdasarkan tipe layanan (Selection: switch)
  let deliveryFee = 0;
  switch (serviceType) {
    case 'delivery':
      deliveryFee = subtotal > 0 ? 10000 : 0;
      break;
    case 'take-away':
    case 'dine-in':
    default:
      deliveryFee = 0;
      break;
  }

  // Validasi dan hitung diskon promo (Selection: if / else if)
  let discount = 0;
  let appliedPromo = '';
  let promoMessage = '';
  const normalizedCode = (promoCode || '').trim().toUpperCase();

  if (normalizedCode && PROMO_CODES[normalizedCode]) {
    const promo = PROMO_CODES[normalizedCode];
    if (subtotal === 0) {
      promoMessage = 'Tambahkan menu terlebih dahulu untuk memakai promo.';
    } else if (subtotal < promo.minSubtotal) {
      promoMessage = 'Minimal belanja ' + formatRupiah(promo.minSubtotal) + ' untuk kode ' + promo.code + '.';
    } else if (promo.type === 'delivery' && serviceType !== 'delivery') {
      promoMessage = 'Kode ' + promo.code + ' hanya berlaku untuk layanan Delivery.';
    } else {
      appliedPromo = promo.code;
      if (promo.type === 'percent') {
        discount = Math.round((subtotal * promo.value) / 100);
      } else if (promo.type === 'delivery') {
        discount = Math.min(deliveryFee, promo.value);
      } else {
        discount = promo.value;
      }
      promoMessage = 'Promo ' + promo.code + ' aktif: ' + promo.description;
    }
  } else if (normalizedCode) {
    promoMessage = 'Kode promo "' + normalizedCode + '" tidak ditemukan.';
  }

  // Hitung pajak restoran 10% dari (subtotal - potongan barang)
  const itemDiscount = appliedPromo === 'GRATISONGKIR' ? 0 : discount;
  const taxableBase = Math.max(0, subtotal - itemDiscount);
  const tax = Math.round(taxableBase * 0.1);

  const total = Math.max(0, subtotal + tax + deliveryFee - discount);

  return {
    subtotal: subtotal,
    discount: discount,
    tax: tax,
    deliveryFee: deliveryFee,
    total: total,
    appliedPromo: appliedPromo,
    promoMessage: promoMessage
  };
}

/**
 * Menormalkan struktur objek transaksi agar kompatibel dengan data lama di LocalStorage.
 * @param {Object} tx
 * @returns {Object}
 */
function normalizeTransaction(tx) {
  const copy = Object.assign({}, tx);
  if (!copy.paymentStatus) {
    if (copy.status === 'Dibatalkan') {
      copy.paymentStatus = 'Dibatalkan';
    } else if (copy.status === 'Selesai') {
      copy.paymentStatus = 'Lunas';
    } else if (String(copy.paymentMethod || '').indexOf('Tunai') === 0) {
      copy.paymentStatus = 'Bayar di Kasir / COD';
    } else {
      copy.paymentStatus = 'Lunas';
    }
  }
  if (!copy.paymentRef) {
    copy.paymentRef = 'PAY-' + (copy.orderCode || 'RA');
  }
  if (typeof copy.paidAt === 'undefined') {
    copy.paidAt = copy.paymentStatus === 'Lunas' ? (copy.createdAt || '') : '';
  }
  return copy;
}

/**
 * Mengambil seluruh riwayat transaksi dari LocalStorage (atau mengisi data demo awal).
 * @returns {Array<Object>}
 */
function getTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
      return DEFAULT_TRANSACTIONS.map(normalizeTransaction);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeTransaction) : DEFAULT_TRANSACTIONS.map(normalizeTransaction);
  } catch (err) {
    return DEFAULT_TRANSACTIONS.map(normalizeTransaction);
  }
}

/**
 * Menyimpan daftar transaksi ke LocalStorage.
 * @param {Array<Object>} transactions
 */
function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

/**
 * Menambahkan transaksi baru ke urutan paling atas riwayat.
 * @param {Object} transaction
 */
function addTransaction(transaction) {
  const list = getTransactions();
  list.unshift(normalizeTransaction(transaction));
  saveTransactions(list);
}

/**
 * Mengubah status pengerjaan pesanan berdasarkan orderCode.
 * @param {string} orderCode
 * @param {string} newStatus
 */
function updateTransactionStatus(orderCode, newStatus) {
  const list = getTransactions();
  for (let i = 0; i < list.length; i++) {
    if (list[i].orderCode === orderCode) {
      list[i].status = newStatus;
      if (newStatus === 'Dibatalkan' && (list[i].paymentStatus === 'Menunggu Pembayaran' || list[i].paymentStatus === 'Menunggu Verifikasi Admin')) {
        list[i].paymentStatus = 'Dibatalkan';
      }
      break;
    }
  }
  saveTransactions(list);
}

/**
 * Memperbarui status pembayaran sebuah transaksi (pengajuan dari pelanggan atau verifikasi Admin).
 * @param {string} orderCode
 * @param {string} paymentStatus
 * @param {string} [paymentRef]
 */
function updateTransactionPayment(orderCode, paymentStatus, paymentRef) {
  const list = getTransactions();
  for (let i = 0; i < list.length; i++) {
    if (list[i].orderCode === orderCode) {
      list[i].paymentStatus = paymentStatus;
      if (paymentRef) {
        list[i].paymentRef = paymentRef;
      }
      if (paymentStatus === 'Lunas') {
        list[i].paidAt = new Date().toISOString();
        if (list[i].status === 'Menunggu Bayar' || list[i].status === 'Menunggu Verifikasi') {
          list[i].status = 'Diproses';
        }
      } else if (paymentStatus === 'Menunggu Verifikasi Admin') {
        list[i].submittedPaidAt = new Date().toISOString();
        list[i].status = 'Menunggu Verifikasi';
      } else if (paymentStatus === 'Menunggu Pembayaran') {
        list[i].paidAt = '';
        if (list[i].status === 'Menunggu Verifikasi') {
          list[i].status = 'Menunggu Bayar';
        }
      } else if (paymentStatus === 'Dibatalkan') {
        list[i].status = 'Dibatalkan';
      }
      break;
    }
  }
  saveTransactions(list);
}

/**
 * Menghapus transaksi tertentu berdasarkan orderCode (khusus Admin).
 * @param {string} orderCode
 */
function deleteTransaction(orderCode) {
  const list = getTransactions().filter(function (tx) {
    return tx.orderCode !== orderCode;
  });
  saveTransactions(list);
}

/**
 * Mengembalikan data transaksi ke contoh awal (untuk keperluan demo/pengujian).
 */
function resetDemoTransactions() {
  saveTransactions(DEFAULT_TRANSACTIONS.map(normalizeTransaction));
}

/**
 * Menyimpan & mengambil daftar kode pesanan milik pelanggan di perangkat ini.
 */
function getCustomerOrderCodes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMER_ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

function addCustomerOrderCode(orderCode) {
  const codes = getCustomerOrderCodes();
  if (codes.indexOf(orderCode) === -1) {
    codes.unshift(orderCode);
    localStorage.setItem(STORAGE_KEYS.CUSTOMER_ORDERS, JSON.stringify(codes));
  }
}

/**
 * Mengelola override menu (ketersediaan stok & penyesuaian harga oleh Admin).
 */
function getMenuOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MENU_OVERRIDES);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
}

function getMenuCatalog() {
  const overrides = getMenuOverrides();
  return MENU_ITEMS.map(function (item) {
    const ov = overrides[item.id] || {};
    return Object.assign({}, item, {
      available: ov.available !== undefined ? ov.available : true,
      price: ov.price !== undefined ? Number(ov.price) : item.price
    });
  });
}

function saveMenuOverride(menuId, patch) {
  const overrides = getMenuOverrides();
  overrides[menuId] = Object.assign({}, overrides[menuId] || {}, patch);
  localStorage.setItem(STORAGE_KEYS.MENU_OVERRIDES, JSON.stringify(overrides));
}

function resetMenuOverrides() {
  localStorage.removeItem(STORAGE_KEYS.MENU_OVERRIDES);
}

/**
 * Manajemen sesi login Pengelola (Admin) menggunakan sessionStorage.
 */
function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function isAdminLoggedIn() {
  const session = getAdminSession();
  return !!(session && session.authenticated === true);
}

function loginAdmin(username, pin) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPin = String(pin || '').trim();
  if (cleanUser === ADMIN_CONFIG.username && cleanPin === ADMIN_CONFIG.pin) {
    const sessionData = {
      authenticated: true,
      username: ADMIN_CONFIG.username,
      displayName: ADMIN_CONFIG.displayName,
      loginAt: new Date().toISOString()
    };
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(sessionData));
    return true;
  }
  return false;
}

function logoutAdmin() {
  sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

/**
 * Membuat kode transaksi unik berformat RA-YYYYMMDD-XXXX.
 * @returns {string}
 */
function generateOrderCode() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return 'RA-' + y + m + d + '-' + rand;
}

/**
 * Membuat kode referensi Payment Gateway (QRIS / VA / E-Wallet / Tunai).
 * @param {string} paymentMethod
 * @returns {string}
 */
function generatePaymentRef(paymentMethod) {
  const rand = Math.floor(100000 + Math.random() * 900000);
  const method = String(paymentMethod || '');
  if (method.indexOf('QRIS') !== -1) return 'QRIS-RA-' + rand;
  if (method.indexOf('Transfer') !== -1) return 'VA-RA-' + rand;
  if (method.indexOf('E-Wallet') !== -1) return 'EWL-RA-' + rand;
  return 'CASH-RA-' + rand;
}
