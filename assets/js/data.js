/**
 * ============================================================================
 * Raja Ayam - Data Master Menu, Kode Promo, dan Contoh Transaksi
 * ============================================================================
 * Berisi array of objects (MENU_ITEMS, DEFAULT_TRANSACTIONS) dan object
 * konfigurasi PROMO_CODES yang digunakan oleh seluruh halaman website.
 */

const MENU_ITEMS = [
  {
    id: 'ra-01',
    name: 'Ayam Goreng Kremes Raja',
    category: 'Ayam Goreng',
    price: 22000,
    image: 'assets/img/ayam-goreng-kremes.png',
    badge: 'Best Seller',
    isBestSeller: true,
    hasSpiceOption: true,
    variants: [
      { label: 'Dada / Paha Atas', extraPrice: 0 },
      { label: 'Jumbo + Ekstra Kremes', extraPrice: 5000 }
    ],
    description: 'Ayam kampung muda ungkep rempah dengan taburan kremesan renyah gurih dan sambal terasi segar.'
  },
  {
    id: 'ra-02',
    name: 'Ayam Bakar Madu Spesial',
    category: 'Ayam Bakar',
    price: 24000,
    image: 'assets/img/ayam-bakar-madu.png',
    badge: 'Best Seller',
    isBestSeller: true,
    hasSpiceOption: true,
    variants: [
      { label: 'Dada / Paha Atas', extraPrice: 0 },
      { label: 'Paha Bawah + Sambal Kecap', extraPrice: 0 },
      { label: 'Ukuran Jumbo Bakar Madu', extraPrice: 6000 }
    ],
    description: 'Ayam bakar olesan madu murni dan kecap manis pilihan, aroma bakaran smokey dengan lalapan segar.'
  },
  {
    id: 'ra-03',
    name: 'Ayam Geprek Sambal Korek',
    category: 'Ayam Geprek',
    price: 21000,
    image: 'assets/img/ayam-geprek-sambal-korek.png',
    badge: 'Best Seller',
    isBestSeller: true,
    hasSpiceOption: true,
    variants: [
      { label: 'Geprek Original Crispy', extraPrice: 0 },
      { label: 'Geprek Topping Keju Mozzarella', extraPrice: 7000 }
    ],
    description: 'Ayam crispy tepung gurih digeprek di cobek bersama sambal bawang korek pedas nendang.'
  },
  {
    id: 'ra-04',
    name: 'Ayam Penyet Sambal Ijo',
    category: 'Ayam Goreng',
    price: 23000,
    image: 'assets/img/ayam-penyet.png',
    badge: 'Favorit',
    isBestSeller: false,
    hasSpiceOption: true,
    variants: [
      { label: 'Penyet Reguler', extraPrice: 0 },
      { label: 'Penyet + Tahu Tempe', extraPrice: 4000 }
    ],
    description: 'Ayam goreng empuk penyet cobek dengan sambal cabe ijo tumbuk kasar dan daun kemangi wangi.'
  },
  {
    id: 'ra-05',
    name: 'Ayam Bakar Taliwang Pedas',
    category: 'Ayam Bakar',
    price: 26000,
    image: 'assets/img/ayam-bakar-madu.png',
    badge: 'Pedas Khas',
    isBestSeller: false,
    hasSpiceOption: true,
    variants: [
      { label: '1 Potong Besar', extraPrice: 0 },
      { label: '1/2 Ekor Spesial', extraPrice: 14000 }
    ],
    description: 'Bumbu bakar khas Lombok dengan terasi bakar, cabai merah keriting, dan perasan jeruk limau.'
  },
  {
    id: 'ra-06',
    name: 'Ayam Geprek Sambal Matah',
    category: 'Ayam Geprek',
    price: 24000,
    image: 'assets/img/ayam-geprek-sambal-matah.png',
    badge: 'Segar',
    isBestSeller: false,
    hasSpiceOption: true,
    variants: [
      { label: 'Original Matah Bali', extraPrice: 0 },
      { label: 'Matah + Telur Ceplok', extraPrice: 5000 }
    ],
    description: 'Perpaduan ayam crispy dengan irisan bawang merah, serai, daun jeruk, dan cabai rawit segar.'
  },
  {
    id: 'ra-07',
    name: 'Paket Raja Komplit 1',
    category: 'Paket Hemat',
    price: 30000,
    image: 'assets/img/paket-ayam-komplit-raja-1.png',
    badge: 'Best Seller',
    isBestSeller: true,
    hasSpiceOption: true,
    variants: [
      { label: 'Ayam Goreng Kremes + Nasi + Es Teh', extraPrice: 0 },
      { label: 'Ayam Bakar Madu + Nasi + Es Teh', extraPrice: 2000 }
    ],
    description: 'Paket lengkap: 1 Ayam pilihan, Nasi Putih hangat, Tahu & Tempe goreng, Sambal, Lalapan, serta Es Teh Manis.'
  },
  {
    id: 'ra-08',
    name: 'Paket Mahasiswa Geprek',
    category: 'Paket Hemat',
    price: 25000,
    image: 'assets/img/paket-hemat-mahasiswa.png',
    badge: 'Hemat',
    isBestSeller: false,
    hasSpiceOption: true,
    variants: [
      { label: 'Geprek + Nasi + Es Teh Manis', extraPrice: 0 },
      { label: 'Geprek Double + Nasi + Es Teh', extraPrice: 12000 }
    ],
    description: 'Porsi kenyang ramah kantong mahasiswa: Ayam Geprek sambal korek, Nasi hangat, dan Es Teh Manis.'
  },
  {
    id: 'ra-09',
    name: 'Paket Keluarga Rame (4 Ekor)',
    category: 'Paket Hemat',
    price: 98000,
    image: 'assets/img/paket-keluarga-rame-4-ekor.png',
    badge: 'Keluarga',
    isBestSeller: false,
    hasSpiceOption: true,
    variants: [
      { label: '4 Ayam Goreng/Bakar + 4 Nasi + 4 Teh', extraPrice: 0 },
      { label: 'Mix 2 Goreng + 2 Bakar + 4 Nasi + 4 Teh', extraPrice: 4000 }
    ],
    description: 'Cocok untuk makan bersama teman atau keluarga: 4 potong ayam besar, 4 nasi putih, sambal sepuasnya, dan 4 Es Teh.'
  },
  {
    id: 'ra-10',
    name: 'Sate Kulit & Tahu Tempe Crispy',
    category: 'Minuman & Tambahan',
    price: 12000,
    image: 'assets/img/sate-kulit-&-tahu-tempe-crispy.png',
    badge: 'Pelengkap',
    isBestSeller: false,
    hasSpiceOption: false,
    variants: [
      { label: 'Porsi Reguler (2 Tusuk + Tahu Tempe)', extraPrice: 0 },
      { label: 'Porsi Jumbo (4 Tusuk + Tahu Tempe)', extraPrice: 8000 }
    ],
    description: 'Lauk pendamping renyah gurih berupa sate kulit ayam berbumbu kuning dan tahu-tempe goreng.'
  },
  {
    id: 'ra-11',
    name: 'Es Teh Manis Jumbo Raja',
    category: 'Minuman & Tambahan',
    price: 6000,
    image: 'assets/img/es-teh-manis-jumbo-raja.png',
    badge: 'Segar',
    isBestSeller: false,
    hasSpiceOption: false,
    variants: [
      { label: 'Es Teh Manis Dingin', extraPrice: 0 },
      { label: 'Es Lemon Tea Segar', extraPrice: 3000 }
    ],
    description: 'Teh melati seduh asli dengan gula tebu murni dan es batu kristal menyegarkan.'
  },
  {
    id: 'ra-12',
    name: 'Es Jeruk Peras Murni',
    category: 'Minuman & Tambahan',
    price: 9000,
    image: 'assets/img/es-jeruk-peras.png',
    badge: 'Vitamin C',
    isBestSeller: false,
    hasSpiceOption: false,
    variants: [
      { label: 'Dingin (Es)', extraPrice: 0 },
      { label: 'Hangat', extraPrice: 0 }
    ],
    description: 'Perasan jeruk manis pilihan 100% tanpa pemanis buatan untuk melepas dahaga setelah makan pedas.'
  }
];

/**
 * Daftar kode promo yang berlaku di aplikasi Raja Ayam.
 */
const PROMO_CODES = {
  RAJA10: {
    code: 'RAJA10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    description: 'Diskon 10% untuk semua transaksi'
  },
  MAHASISWA: {
    code: 'MAHASISWA',
    type: 'fixed',
    value: 8000,
    minSubtotal: 40000,
    description: 'Potongan Rp 8.000 (min. belanja Rp 40.000)'
  },
  GRATISONGKIR: {
    code: 'GRATISONGKIR',
    type: 'delivery',
    value: 10000,
    minSubtotal: 0,
    description: 'Potongan ongkir Rp 10.000 khusus Delivery'
  }
};

/**
 * Konfigurasi akun pengelola (Admin) dan Payment Gateway RajaPay QRIS.
 */
const ADMIN_CONFIG = {
  username: 'admin',
  pin: 'rajaayam123',
  displayName: 'Pengelola Raja Ayam'
};

const PAYMENT_GATEWAY_CONFIG = {
  gatewayName: 'RajaPay Payment Gateway',
  merchantName: 'RAJA AYAM NUSANTARA',
  nmid: 'ID1020039481029',
  qrisImage: 'assets/img/qris-raja-ayam.png',
  vaPrefix: '8808',
  ewalletNumber: '0812-9000-2026',
  expiryMinutes: 15
};

/**
 * Data transaksi contoh awal agar halaman Riwayat Transaksi & Admin langsung informatif.
 */
const DEFAULT_TRANSACTIONS = [
  {
    orderCode: 'RA-20261211-1042',
    createdAt: '2026-12-11T12:15:00+07:00',
    customerName: 'Rizky Pratama',
    customerPhone: '081298765432',
    serviceType: 'dine-in',
    serviceDetail: 'Meja No. 05',
    paymentMethod: 'QRIS Raja Ayam',
    paymentStatus: 'Lunas',
    paymentRef: 'QRIS-RA-104291',
    paidAt: '2026-12-11T12:16:12+07:00',
    note: 'Sambal korek dipisah',
    promoCode: 'RAJA10',
    items: [
      {
        name: 'Paket Raja Komplit 1',
        variant: 'Ayam Goreng Kremes + Nasi + Es Teh',
        spice: 'Pedas Mantap (Level 4)',
        qty: 2,
        unitPrice: 30000
      }
    ],
    summary: {
      subtotal: 60000,
      discount: 6000,
      tax: 5400,
      deliveryFee: 0,
      total: 59400
    },
    status: 'Selesai'
  },
  {
    orderCode: 'RA-20261212-2018',
    createdAt: '2026-12-12T11:30:00+07:00',
    customerName: 'Nadia Putri',
    customerPhone: '085712349988',
    serviceType: 'delivery',
    serviceDetail: 'Jl. Kalodran Raya No. 18, Serang',
    paymentMethod: 'E-Wallet (GoPay / OVO / DANA)',
    paymentStatus: 'Lunas',
    paymentRef: 'EWL-RA-201844',
    paidAt: '2026-12-12T11:31:05+07:00',
    note: 'Titip di pos satpam',
    promoCode: 'GRATISONGKIR',
    items: [
      {
        name: 'Ayam Bakar Madu Spesial',
        variant: 'Ukuran Jumbo Bakar Madu',
        spice: 'Pedas Sedang (Level 2)',
        qty: 1,
        unitPrice: 30000
      },
      {
        name: 'Es Jeruk Peras Murni',
        variant: 'Dingin (Es)',
        spice: '-',
        qty: 1,
        unitPrice: 9000
      }
    ],
    summary: {
      subtotal: 39000,
      discount: 10000,
      tax: 3900,
      deliveryFee: 10000,
      total: 42900
    },
    status: 'Diproses'
  },
  {
    orderCode: 'RA-20261213-3055',
    createdAt: '2026-12-13T14:20:00+07:00',
    customerName: 'Budi Santoso',
    customerPhone: '081345678901',
    serviceType: 'take-away',
    serviceDetail: 'Ambil di Kasir',
    paymentMethod: 'QRIS Raja Ayam',
    paymentStatus: 'Menunggu Pembayaran',
    paymentRef: 'QRIS-RA-305510',
    paidAt: '',
    note: 'Ekstra kremesan',
    promoCode: '',
    items: [
      {
        name: 'Ayam Geprek Sambal Korek',
        variant: 'Geprek Topping Keju Mozzarella',
        spice: 'Ekstra Pedas Raja (Level 5)',
        qty: 2,
        unitPrice: 28000
      }
    ],
    summary: {
      subtotal: 56000,
      discount: 0,
      tax: 5600,
      deliveryFee: 0,
      total: 61600
    },
    status: 'Menunggu Bayar'
  }
];
