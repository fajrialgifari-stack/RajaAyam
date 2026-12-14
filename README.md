# Raja Ayam — Aplikasi Pemesanan Makanan Restoran Ayam

Project Ujian Akhir Semester (UAS) Mata Kuliah **Pemrograman Web 1**  
Program Studi Sistem Informasi S-1, Universitas Pamulang (Kampus Serang)

## Identitas Mahasiswa
- **Nama:** M. Fajri Algifari
- **NIM:** 241091700348
- **Nomor Absen:** 10
- **Tema Proyek:** Digital Food Ordering
- **Studi Kasus:** Restoran Ayam (**Raja Ayam**)

---

## Struktur Halaman & Fitur Utama

Website terdiri dari **5 halaman HTML5 semantik** yang memisahkan **Mode Pelanggan** dan **Portal Pengelola (Admin)**:

1. **Beranda (`index.html`)** — Mode Pelanggan
   - Hero section informasi restoran Raja Ayam.
   - Panel kode promo interaktif menggunakan jQuery (`.slideToggle()`).
   - Daftar menu terlaris (Best Seller) dengan tombol **Pesan Cepat**.
   - FAQ Accordion interaktif menggunakan jQuery.

2. **Menu & Paket (`menu.html`)** — Mode Pelanggan
   - Katalog 12 menu (Ayam Goreng, Ayam Bakar, Ayam Geprek, Paket Hemat, Minuman & Tambahan) yang tersinkronisasi dengan stok/harga dari Admin.
   - Filter kategori, pencarian kata kunci real-time, dan pengurutan harga/nama.
   - Modal kustomisasi varian potongan, level kepedasan sambal (Level 0–5), jumlah porsi, dan catatan (jQuery `.fadeIn()` / `.fadeOut()`).
   - Panel keranjang pesanan real-time dengan penerapan kode promo (`RAJA10`, `MAHASISWA`, `GRATISONGKIR`) serta perhitungan otomatis **Subtotal, Diskon, Pajak Restoran 10%, Ongkos Kirim, dan Total Bayar**.

3. **Pemesanan & Payment Gateway (`checkout.html`)** — Mode Pelanggan
   - Formulir data pemesan dengan **validasi form client-side** (nama lengkap, nomor HP/WhatsApp format Indonesia, nomor meja untuk *Dine-In*, alamat lengkap untuk *Delivery*, dan metode pembayaran).
   - **RajaPay Payment Gateway**: jendela pembayaran interaktif dengan **QRIS Raja Ayam** (`assets/img/qris-raja-ayam.png`), Virtual Account Transfer Bank, E-Wallet, hitung mundur batas waktu bayar 15 menit, unduh gambar QRIS, serta verifikasi pembayaran otomatis/simpan tertunda.
   - Pencatatan transaksi ke riwayat beserta tampilan **Struk Digital** yang dapat dicetak (`window.print()`).

4. **Pesanan Saya (`riwayat.html`)** — Mode Pelanggan
   - Menampilkan riwayat pesanan milik pelanggan serta pelacakan status pembayaran & pengerjaan pesanan berdasarkan **Kode Transaksi** atau **Nomor HP**.
   - Tombol **Bayar Sekarang** untuk menyelesaikan pembayaran QRIS yang tertunda melalui Payment Gateway dan tombol **Lihat Struk**.

5. **Portal Pengelola / Admin (`admin.html`)** — Mode Pengelola
   - Dilindungi layar login pengelola (`Username: admin`, `Password: rajaayam123`) dengan penyimpanan sesi di `sessionStorage`.
   - Statistik pengelola (Total Transaksi Masuk, Menunggu Verifikasi Bayar, Pesanan Diproses/Siap, Total Omzet Lunas).
   - Manajemen pembelian & riwayat pemesanan: filter status pesanan & status pembayaran, verifikasi pelunasan pembayaran (`Konfirmasi Lunas`), ubah status pengerjaan pesanan, cetak struk, hapus transaksi, reset data demo, serta **Export CSV**.
   - Manajemen ketersediaan stok (`Tersedia` / `Stok Habis`) & perubahan harga menu secara real-time, serta preview kanal **QRIS & Payment Gateway**.

---

## Implementasi Teknis Sesuai Ketentuan UAS
- **HTML5 & Semantic HTML:** Menggunakan tag `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<figure>`, `<figcaption>`, `<fieldset>`, `<legend>`, dan `<footer>`.
- **CSS3 Responsif:** Menggunakan CSS Variables, Flexbox, CSS Grid, Media Queries (desktop, tablet, mobile), serta `@media print` untuk cetak struk.
- **JavaScript:**
  - `Object` & `Array of Objects`: `MENU_ITEMS`, `PROMO_CODES`, item keranjang, objek transaksi (`assets/js/data.js`).
  - `Function`: `formatRupiah()`, `calculateOrderSummary()`, `validateCheckoutForm()`, `buildReceiptHtml()`, dll.
  - `Selection`: `if / else if / else` (validasi form, aturan promo) dan `switch` (ongkos kirim layanan, sorting menu, badge status, routing halaman).
  - `Looping`: `for`, `forEach()`, `filter()`, dan `reduce()` untuk render katalog, keranjang, dan agregasi omzet.
  - `DOM & EventListener`: manipulasi elemen DOM dan penanganan event `click`, `input`, `change`, `submit`, dan `DOMContentLoaded`.
  - `LocalStorage`: menyimpan keranjang, promo aktif, tipe layanan, dan riwayat transaksi (`assets/js/storage.js`).
- **jQuery (v3.7.1):** Digunakan pada toggle navigasi mobile, toggle panel kode promo, FAQ accordion, animasi filter katalog, modal kustomisasi menu, modal detail struk, dan notifikasi toast.

---

## Cara Menjalankan & Publish ke GitHub Pages
1. Buka file `index.html` langsung di browser, atau jalankan menggunakan *Live Server* di VS Code.
2. Untuk mempublikasikan ke **GitHub Pages**:
   - Push seluruh file repository ini ke GitHub.
   - Buka **Settings &rarr; Pages** pada repository GitHub.
   - Pada bagian *Build and deployment*, pilih Source **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
