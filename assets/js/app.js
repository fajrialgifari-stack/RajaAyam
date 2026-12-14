/**
 * ============================================================================
 * Raja Ayam - Logika Utama Aplikasi (DOM, EventListener, & jQuery)
 * ============================================================================
 * Mengelola seluruh interaksi pada 4 halaman HTML:
 * 1. Beranda (index.html)
 * 2. Menu & Paket (menu.html)
 * 3. Pemesanan & Validasi Form (checkout.html)
 * 4. Riwayat Transaksi (riwayat.html)
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
   * Utilitas Umum (Keamanan XSS, Toast jQuery, Navigasi, Badge Keranjang)
   * -------------------------------------------------------------------------- */

  /**
   * Mencegah HTML injection saat merender input pengguna ke DOM.
   */
  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Format tanggal ISO menjadi tampilan tanggal & jam lokal Indonesia.
   */
  function formatDateTime(isoString) {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';
  }

  /**
   * Menampilkan notifikasi toast menggunakan efek jQuery fadeIn/delay/fadeOut.
   */
  function showToast(message) {
    const $toast = $('#toastBanner');
    $toast.text(message).stop(true, true).fadeIn(200).delay(2300).fadeOut(300);
  }

  /**
   * Memperbarui angka jumlah item pada tombol keranjang di header (DOM).
   */
  function updateNavCartBadge() {
    const badge = document.getElementById('navCartBadge');
    if (!badge) return;
    const cart = getCart();
    const totalQty = cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    badge.textContent = totalQty;
  }

  /**
   * Menambah item ke keranjang (atau menambah qty jika item+varian+pedas sama).
   */
  function addItemToCart(menuItem, variantLabel, extraPrice, spiceLevel, qty, note) {
    const cart = getCart();
    const unitPrice = menuItem.price + (extraPrice || 0);
    const key = menuItem.id + '|' + variantLabel + '|' + spiceLevel;

    let found = false;
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].key === key) {
        cart[i].qty += qty;
        if (note) {
          cart[i].note = note;
        }
        found = true;
        break;
      }
    }

    if (!found) {
      cart.push({
        key: key,
        id: menuItem.id,
        name: menuItem.name,
        variant: variantLabel,
        spice: spiceLevel,
        unitPrice: unitPrice,
        qty: qty,
        note: note || ''
      });
    }

    saveCart(cart);
    updateNavCartBadge();
    showToast(menuItem.name + ' (' + qty + 'x) ditambahkan ke keranjang!');
  }

  /**
   * Menginisialisasi komponen jQuery global (Navbar Mobile Toggle).
   */
  function initGlobalInteractions() {
    updateNavCartBadge();

    // Fitur jQuery 1: Toggle menu navigasi mobile dengan animasi slideToggle
    $('#navToggle').on('click', function () {
      const $navLinks = $('#navLinks');
      $navLinks.slideToggle(220, function () {
        const isVisible = $navLinks.is(':visible');
        $('#navToggle').attr('aria-expanded', isVisible ? 'true' : 'false');
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 1. Halaman Beranda (index.html)
   * -------------------------------------------------------------------------- */
  function initHomePage() {
    // Fitur jQuery 2: Accordion Banner Promo & FAQ
    $('#togglePromoBtn').on('click', function () {
      $('#promoPanelBody').slideToggle(250);
    });

    $('#faqAccordion .faq-question').on('click', function () {
      const $answer = $(this).next('.faq-answer');
      const $icon = $(this).find('span').last();
      $answer.slideToggle(220);
      $icon.text($icon.text() === '+' ? '-' : '+');
    });

    // Render Menu Best Seller menggunakan looping filter & forEach
    const grid = document.getElementById('bestSellerGrid');
    if (!grid) return;

    const catalog = getMenuCatalog();
    const bestSellers = catalog.filter(function (item) {
      return item.isBestSeller;
    });

    let html = '';
    bestSellers.forEach(function (item) {
      const defaultVariant = item.variants[0];
      const defaultSpice = item.hasSpiceOption ? 'Pedas Sedang (Level 2)' : '-';
      const isSoldOut = item.available === false;
      html += `
        <article class="menu-card ${isSoldOut ? 'menu-card-soldout' : ''}">
          <div class="menu-thumb">
            <img src="${item.image}" alt="${escapeHtml(item.name)}">
            <span class="menu-badge ${isSoldOut ? 'soldout' : 'bestseller'}">${isSoldOut ? 'Stok Habis' : escapeHtml(item.badge)}</span>
          </div>
          <div class="menu-body">
            <span class="menu-category">${escapeHtml(item.category)}</span>
            <h3 class="menu-title">${escapeHtml(item.name)}</h3>
            <p class="menu-desc">${escapeHtml(item.description)}</p>
            <div class="menu-footer">
              <strong class="menu-price">${formatRupiah(item.price)}</strong>
              <button type="button" class="btn btn-primary btn-sm quick-add-btn"
                data-id="${item.id}"
                data-variant="${escapeHtml(defaultVariant.label)}"
                data-spice="${escapeHtml(defaultSpice)}"
                ${isSoldOut ? 'disabled' : ''}>
                ${isSoldOut ? 'Habis' : '+ Pesan Cepat'}
              </button>
            </div>
          </div>
        </article>
      `;
    });

    grid.innerHTML = html;

    // EventListener untuk tombol Pesan Cepat di Beranda
    const quickButtons = grid.querySelectorAll('.quick-add-btn');
    quickButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const menuItem = getMenuCatalog().find(function (m) { return m.id === id; });
        if (menuItem && menuItem.available !== false) {
          addItemToCart(
            menuItem,
            btn.getAttribute('data-variant'),
            0,
            btn.getAttribute('data-spice'),
            1,
            ''
          );
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Halaman Menu & Paket (menu.html)
   * -------------------------------------------------------------------------- */
  function initMenuPage() {
    let selectedCategory = 'Semua';
    let searchKeyword = '';
    let sortMode = 'default';

    const catalogGrid = document.getElementById('menuCatalogGrid');
    const resultCountEl = document.getElementById('menuResultCount');
    const searchInput = document.getElementById('menuSearchInput');
    const sortSelect = document.getElementById('menuSortSelect');
    const serviceSelect = document.getElementById('quickServiceType');

    if (serviceSelect) {
      serviceSelect.value = getSavedServiceType();
    }

    const promoInput = document.getElementById('promoCodeInput');
    if (promoInput) {
      promoInput.value = getActivePromoCode();
    }

    /**
     * Merender daftar menu berdasarkan kategori, kata kunci pencarian, dan urutan harga.
     */
    function renderCatalog() {
      const catalog = getMenuCatalog();
      // Filtering (Looping + Selection)
      let filtered = catalog.filter(function (item) {
        const matchCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
        const keyword = searchKeyword.trim().toLowerCase();
        const matchSearch =
          !keyword ||
          item.name.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword) ||
          item.category.toLowerCase().includes(keyword);
        return matchCategory && matchSearch;
      });

      // Sorting (Selection: switch)
      filtered = filtered.slice();
      switch (sortMode) {
        case 'price-asc':
          filtered.sort(function (a, b) { return a.price - b.price; });
          break;
        case 'price-desc':
          filtered.sort(function (a, b) { return b.price - a.price; });
          break;
        case 'name-asc':
          filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
          break;
        default:
          break;
      }

      resultCountEl.textContent = 'Menampilkan ' + filtered.length + ' menu';

      if (filtered.length === 0) {
        catalogGrid.innerHTML = `
          <div class="card-box empty-state" style="grid-column: 1 / -1;">
            <p><strong>Menu tidak ditemukan.</strong></p>
            <p>Coba ubah kata kunci pencarian atau pilih kategori "Semua".</p>
          </div>
        `;
        return;
      }

      let cardsHtml = '';
      filtered.forEach(function (item) {
        const isSoldOut = item.available === false;
        const badgeClass = isSoldOut ? 'menu-badge soldout' : (item.isBestSeller ? 'menu-badge bestseller' : 'menu-badge');
        const badgeText = isSoldOut ? 'Stok Habis' : item.badge;
        cardsHtml += `
          <article class="menu-card ${isSoldOut ? 'menu-card-soldout' : ''}">
            <div class="menu-thumb">
              <img src="${item.image}" alt="${escapeHtml(item.name)}">
              <span class="${badgeClass}">${escapeHtml(badgeText)}</span>
            </div>
            <div class="menu-body">
              <span class="menu-category">${escapeHtml(item.category)}</span>
              <h3 class="menu-title">${escapeHtml(item.name)}</h3>
              <p class="menu-desc">${escapeHtml(item.description)}</p>
              <div class="menu-footer">
                <strong class="menu-price">${formatRupiah(item.price)}</strong>
                <button type="button" class="btn btn-primary btn-sm open-customize-btn" data-id="${item.id}" ${isSoldOut ? 'disabled' : ''}>
                  ${isSoldOut ? 'Habis' : 'Pilih &amp; Pesan'}
                </button>
              </div>
            </div>
          </article>
        `;
      });

      catalogGrid.innerHTML = cardsHtml;

      // Animasi halus jQuery saat daftar menu di-refresh
      $('#menuCatalogGrid .menu-card').hide().fadeIn(180);

      // Pasang EventListener untuk membuka modal kustomisasi menu
      const customizeBtns = catalogGrid.querySelectorAll('.open-customize-btn');
      customizeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          openCustomizeModal(btn.getAttribute('data-id'));
        });
      });
    }

    /**
     * Membuka modal kustomisasi pilihan varian/paket & level pedas (jQuery fadeIn).
     */
    function openCustomizeModal(menuId) {
      const item = getMenuCatalog().find(function (m) { return m.id === menuId; });
      if (!item || item.available === false) return;

      document.getElementById('modalMenuId').value = item.id;
      document.getElementById('modalMenuCategory').textContent = item.category;
      document.getElementById('modalMenuTitle').textContent = item.name;
      document.getElementById('modalMenuDesc').textContent = item.description;
      document.getElementById('modalQtyInput').value = 1;
      document.getElementById('modalNoteInput').value = '';

      const variantSelect = document.getElementById('modalVariantSelect');
      let variantOptions = '';
      item.variants.forEach(function (v, idx) {
        const extraLabel = v.extraPrice > 0 ? ' (+' + formatRupiah(v.extraPrice) + ')' : '';
        variantOptions += `<option value="${idx}">${escapeHtml(v.label)}${extraLabel}</option>`;
      });
      variantSelect.innerHTML = variantOptions;

      const spiceGroup = document.getElementById('spiceLevelGroup');
      spiceGroup.style.display = item.hasSpiceOption ? 'block' : 'none';

      updateModalPricePreview();
      $('#customizeModal').fadeIn(200);
    }

    function updateModalPricePreview() {
      const id = document.getElementById('modalMenuId').value;
      const item = getMenuCatalog().find(function (m) { return m.id === id; });
      if (!item) return;
      const variantIdx = parseInt(document.getElementById('modalVariantSelect').value, 10) || 0;
      const qty = Math.max(1, parseInt(document.getElementById('modalQtyInput').value, 10) || 1);
      const extraPrice = item.variants[variantIdx] ? item.variants[variantIdx].extraPrice : 0;
      const total = (item.price + extraPrice) * qty;
      document.getElementById('modalEstimatedPrice').textContent = formatRupiah(total);
    }

    /**
     * Merender isi panel keranjang dan rincian perhitungan total pembayaran.
     */
    function renderCartPanel() {
      const cart = getCart();
      const listEl = document.getElementById('cartItemsList');
      const countLabel = document.getElementById('cartItemCountLabel');
      const serviceType = serviceSelect ? serviceSelect.value : getSavedServiceType();
      const promoCode = getActivePromoCode();

      const totalItems = cart.reduce(function (acc, item) { return acc + item.qty; }, 0);
      countLabel.textContent = totalItems + ' item dipilih';

      if (cart.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <p>Keranjang masih kosong.</p>
            <p style="font-size: 0.84rem;">Pilih menu ayam atau paket di sebelah kiri.</p>
          </div>
        `;
      } else {
        let itemsHtml = '';
        cart.forEach(function (item, index) {
          const lineTotal = item.unitPrice * item.qty;
          const spiceInfo = item.spice && item.spice !== '-' ? ' &bull; ' + escapeHtml(item.spice) : '';
          const noteInfo = item.note ? '<div class="cart-item-meta">Catatan: ' + escapeHtml(item.note) + '</div>' : '';

          itemsHtml += `
            <div class="cart-item">
              <div>
                <div class="cart-item-title">${escapeHtml(item.name)}</div>
                <div class="cart-item-meta">${escapeHtml(item.variant)}${spiceInfo}</div>
                ${noteInfo}
                <div class="cart-qty-control">
                  <button type="button" class="qty-btn cart-dec" data-index="${index}" aria-label="Kurangi jumlah">-</button>
                  <strong style="min-width: 20px; text-align: center;">${item.qty}</strong>
                  <button type="button" class="qty-btn cart-inc" data-index="${index}" aria-label="Tambah jumlah">+</button>
                  <button type="button" class="cart-remove-btn cart-del" data-index="${index}" style="margin-left: 6px;">Hapus</button>
                </div>
              </div>
              <div style="text-align: right; font-weight: 700; font-size: 0.9rem;">
                ${formatRupiah(lineTotal)}
              </div>
            </div>
          `;
        });
        listEl.innerHTML = itemsHtml;

        // EventListener tombol tambah, kurang, hapus pada keranjang
        listEl.querySelectorAll('.cart-inc').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const idx = parseInt(btn.getAttribute('data-index'), 10);
            const updated = getCart();
            updated[idx].qty += 1;
            saveCart(updated);
            updateNavCartBadge();
            renderCartPanel();
          });
        });

        listEl.querySelectorAll('.cart-dec').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const idx = parseInt(btn.getAttribute('data-index'), 10);
            const updated = getCart();
            if (updated[idx].qty > 1) {
              updated[idx].qty -= 1;
            } else {
              updated.splice(idx, 1);
            }
            saveCart(updated);
            updateNavCartBadge();
            renderCartPanel();
          });
        });

        listEl.querySelectorAll('.cart-del').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const idx = parseInt(btn.getAttribute('data-index'), 10);
            const updated = getCart();
            updated.splice(idx, 1);
            saveCart(updated);
            updateNavCartBadge();
            renderCartPanel();
          });
        });
      }

      // Hitung rincian pembayaran
      const summary = calculateOrderSummary(cart, serviceType, promoCode);
      document.getElementById('summarySubtotal').textContent = formatRupiah(summary.subtotal);
      document.getElementById('summaryDiscount').textContent = '- ' + formatRupiah(summary.discount);
      document.getElementById('summaryTax').textContent = formatRupiah(summary.tax);
      document.getElementById('summaryDelivery').textContent = formatRupiah(summary.deliveryFee);
      document.getElementById('summaryTotal').textContent = formatRupiah(summary.total);

      const promoStatusEl = document.getElementById('promoStatusMsg');
      promoStatusEl.textContent = summary.promoMessage;
      promoStatusEl.style.color = summary.appliedPromo ? 'var(--color-success)' : 'var(--color-danger)';
    }

    // EventListener Tab Kategori
    document.querySelectorAll('#categoryTabs .filter-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#categoryTabs .filter-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');
        selectedCategory = tab.getAttribute('data-category');
        renderCatalog();
      });
    });

    // EventListener Pencarian & Urutkan
    searchInput.addEventListener('input', function () {
      searchKeyword = searchInput.value;
      renderCatalog();
    });

    sortSelect.addEventListener('change', function () {
      sortMode = sortSelect.value;
      renderCatalog();
    });

    // EventListener Layanan & Kosongkan Keranjang
    serviceSelect.addEventListener('change', function () {
      setSavedServiceType(serviceSelect.value);
      renderCartPanel();
    });

    document.getElementById('clearCartBtn').addEventListener('click', function () {
      clearCartStorage();
      document.getElementById('promoCodeInput').value = '';
      updateNavCartBadge();
      renderCartPanel();
      showToast('Keranjang pesanan dikosongkan.');
    });

    // EventListener Form Kode Promo
    document.getElementById('promoApplyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const code = document.getElementById('promoCodeInput').value.trim().toUpperCase();
      setActivePromoCode(code);
      renderCartPanel();
    });

    // EventListener Modal Kustomisasi
    document.getElementById('modalVariantSelect').addEventListener('change', updateModalPricePreview);
    document.getElementById('modalQtyInput').addEventListener('input', updateModalPricePreview);

    $('#closeCustomizeModal').on('click', function () {
      $('#customizeModal').fadeOut(180);
    });

    $('#customizeModal').on('click', function (e) {
      if (e.target === this) {
        $(this).fadeOut(180);
      }
    });

    document.getElementById('customizeForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const id = document.getElementById('modalMenuId').value;
      const item = getMenuCatalog().find(function (m) { return m.id === id; });
      if (!item || item.available === false) return;

      const variantIdx = parseInt(document.getElementById('modalVariantSelect').value, 10) || 0;
      const variantObj = item.variants[variantIdx] || item.variants[0];
      const spice = item.hasSpiceOption ? document.getElementById('modalSpiceSelect').value : '-';
      const qty = Math.max(1, parseInt(document.getElementById('modalQtyInput').value, 10) || 1);
      const note = document.getElementById('modalNoteInput').value.trim();

      addItemToCart(item, variantObj.label, variantObj.extraPrice, spice, qty, note);
      $('#customizeModal').fadeOut(180);
      renderCartPanel();
    });

    document.getElementById('goToCheckoutBtn').addEventListener('click', function (e) {
      if (getCart().length === 0) {
        e.preventDefault();
        showToast('Keranjang masih kosong! Pilih minimal 1 menu dulu.');
      }
    });

    renderCatalog();
    renderCartPanel();
  }

  /* --------------------------------------------------------------------------
   * Utilitas Badge, Struk Digital & RajaPay Payment Gateway Modal
   * -------------------------------------------------------------------------- */
  function getStatusBadgeClass(status) {
    switch (status) {
      case 'Menunggu Bayar':
        return 'status-pill status-dibatalkan';
      case 'Menunggu Verifikasi':
        return 'status-pill status-diproses';
      case 'Diproses':
        return 'status-pill status-diproses';
      case 'Siap':
        return 'status-pill status-siap';
      case 'Selesai':
        return 'status-pill status-selesai';
      case 'Dibatalkan':
        return 'status-pill status-dibatalkan';
      default:
        return 'status-pill';
    }
  }

  function getPaymentBadgeClass(paymentStatus) {
    switch (paymentStatus) {
      case 'Lunas':
        return 'pay-pill pay-lunas';
      case 'Menunggu Verifikasi Admin':
        return 'pay-pill pay-verify';
      case 'Menunggu Pembayaran':
        return 'pay-pill pay-pending';
      case 'Bayar di Kasir / COD':
        return 'pay-pill pay-cash';
      case 'Dibatalkan':
        return 'pay-pill pay-cancel';
      default:
        return 'pay-pill';
    }
  }

  function buildReceiptHtml(tx) {
    let itemsRows = '';
    tx.items.forEach(function (item) {
      itemsRows += `
        <div style="display:flex; justify-content:space-between; gap:10px; margin-bottom:6px; font-size:0.9rem;">
          <div>
            <strong>${escapeHtml(item.name)}</strong> (${item.qty}x)<br>
            <span style="font-size:0.8rem; color:var(--color-text-muted);">${escapeHtml(item.variant)}${item.spice !== '-' ? ' • ' + escapeHtml(item.spice) : ''}</span>
          </div>
          <strong>${formatRupiah(item.unitPrice * item.qty)}</strong>
        </div>
      `;
    });

    return `
      <div class="receipt-header">
        <h2 style="font-family:var(--font-display); color:var(--color-primary); margin-bottom:2px;">RAJA AYAM NUSANTARA</h2>
        <p style="font-size:0.82rem; color:var(--color-text-muted);">Jl. Raya Serang - Jakarta KM 5, Kalodran, Kota Serang</p>
        <p style="font-size:0.84rem; margin-top:6px;"><strong>Kode Transaksi: ${escapeHtml(tx.orderCode)}</strong></p>
        <p style="font-size:0.8rem; color:var(--color-text-muted);">${formatDateTime(tx.createdAt)}</p>
      </div>

      <div style="font-size:0.88rem; margin-bottom:12px; padding-bottom:10px; border-bottom:1px dashed var(--color-border);">
        <div>Pemesan: <strong>${escapeHtml(tx.customerName)}</strong> (${escapeHtml(tx.customerPhone)})</div>
        <div>Layanan: <strong>${escapeHtml(tx.serviceType.toUpperCase())}</strong> &mdash; ${escapeHtml(tx.serviceDetail)}</div>
        <div>Metode Bayar: <strong>${escapeHtml(tx.paymentMethod)}</strong></div>
        <div>Status Bayar: <span class="${getPaymentBadgeClass(tx.paymentStatus)}">${escapeHtml(tx.paymentStatus)}</span> <span style="font-size:0.78rem; color:var(--color-text-muted);">(${escapeHtml(tx.paymentRef || '-')})</span></div>
        ${tx.note ? '<div>Catatan: ' + escapeHtml(tx.note) + '</div>' : ''}
      </div>

      <div style="margin-bottom:12px; padding-bottom:10px; border-bottom:1px dashed var(--color-border);">
        ${itemsRows}
      </div>

      <div class="summary-rows" style="border:none; padding:0; margin:0;">
        <div class="summary-row"><span>Subtotal</span><span>${formatRupiah(tx.summary.subtotal)}</span></div>
        <div class="summary-row"><span>Diskon ${tx.promoCode ? '(' + escapeHtml(tx.promoCode) + ')' : ''}</span><span>- ${formatRupiah(tx.summary.discount)}</span></div>
        <div class="summary-row"><span>Pajak Restoran (10%)</span><span>${formatRupiah(tx.summary.tax)}</span></div>
        <div class="summary-row"><span>Ongkos Kirim</span><span>${formatRupiah(tx.summary.deliveryFee)}</span></div>
        <div class="summary-row total"><span>TOTAL BAYAR</span><span>${formatRupiah(tx.summary.total)}</span></div>
      </div>

      <p style="text-align:center; font-size:0.82rem; color:var(--color-text-muted); margin-top:14px;">
        Terima kasih telah memesan di Raja Ayam! Status pesanan: <strong>${escapeHtml(tx.status)}</strong>.
      </p>
    `;
  }

  let gatewayCountdownInterval = null;

  function stopGatewayTimer() {
    if (gatewayCountdownInterval) {
      clearInterval(gatewayCountdownInterval);
      gatewayCountdownInterval = null;
    }
  }

  /**
   * Membuka RajaPay Payment Gateway Modal (QRIS / Virtual Account / E-Wallet).
   */
  function openPaymentGatewayModal(tx, callbacks) {
    const modalEl = document.getElementById('paymentGatewayModal');
    const contentEl = document.getElementById('paymentGatewayContent');
    if (!modalEl || !contentEl) return;

    stopGatewayTimer();

    const cleanPhone = String(tx.customerPhone || '081234567890').replace(/\D/g, '');
    const vaNumber = PAYMENT_GATEWAY_CONFIG.vaPrefix + cleanPhone.slice(-10);
    const isQris = tx.paymentMethod.indexOf('QRIS') !== -1;
    const isBank = tx.paymentMethod.indexOf('Transfer') !== -1;

    let channelHtml = '';
    if (isQris) {
      channelHtml = `
        <div class="qris-card-frame">
          <div class="qris-card-header">
            <strong>QRIS</strong>
            <span>Scan &amp; Bayar Instan</span>
          </div>
          <div class="qris-merchant-info">
            <strong>${escapeHtml(PAYMENT_GATEWAY_CONFIG.merchantName)}</strong>
            <span>NMID: ${escapeHtml(PAYMENT_GATEWAY_CONFIG.nmid)}</span>
          </div>
          <div class="qris-image-wrap">
            <img src="${PAYMENT_GATEWAY_CONFIG.qrisImage}" alt="Kode QRIS Pembayaran Raja Ayam">
          </div>
          <div class="qris-wallets">
            <span class="qris-wallet-tag">GoPay</span>
            <span class="qris-wallet-tag">OVO</span>
            <span class="qris-wallet-tag">DANA</span>
            <span class="qris-wallet-tag">ShopeePay</span>
            <span class="qris-wallet-tag">Mobile Banking</span>
          </div>
          <p class="qris-scan-note">Buka aplikasi e-wallet atau mobile banking Anda, pindai kode QRIS di atas sesuai nominal tagihan.</p>
          <div style="margin-top: 10px;">
            <a href="${PAYMENT_GATEWAY_CONFIG.qrisImage}" download="QRIS-Raja-Ayam-${escapeHtml(tx.orderCode)}.png" class="btn btn-secondary btn-sm">
              Unduh Gambar QRIS
            </a>
          </div>
        </div>
      `;
    } else if (isBank) {
      channelHtml = `
        <div class="pg-va-box">
          <strong style="font-size: 0.92rem; color: var(--color-dark);">Virtual Account Transfer Bank</strong>
          <p style="font-size: 0.8rem; color: var(--color-text-muted); margin-top: 4px;">
            Transfer tepat sesuai total tagihan ke nomor Virtual Account (BCA / BRI / Mandiri):
          </p>
          <div class="pg-va-number">
            <code id="pgVaCode">${escapeHtml(vaNumber)}</code>
            <button type="button" class="btn btn-secondary btn-sm" id="pgCopyVaBtn">Salin VA</button>
          </div>
          <p style="font-size: 0.78rem; color: var(--color-text-muted);">
            Atas Nama: <strong>${escapeHtml(PAYMENT_GATEWAY_CONFIG.merchantName)}</strong> &bull; Ref: ${escapeHtml(tx.paymentRef)}
          </p>
        </div>
      `;
    } else {
      channelHtml = `
        <div class="pg-va-box">
          <strong style="font-size: 0.92rem; color: var(--color-dark);">Pembayaran E-Wallet (GoPay / OVO / DANA)</strong>
          <p style="font-size: 0.8rem; color: var(--color-text-muted); margin-top: 4px;">
            Kirim pembayaran ke akun merchant resmi Raja Ayam berikut, lalu klik konfirmasi pembayaran:
          </p>
          <div class="pg-va-number">
            <code id="pgVaCode">${escapeHtml(PAYMENT_GATEWAY_CONFIG.ewalletNumber)}</code>
            <button type="button" class="btn btn-secondary btn-sm" id="pgCopyVaBtn">Salin Nomor</button>
          </div>
          <p style="font-size: 0.78rem; color: var(--color-text-muted);">
            Merchant: <strong>${escapeHtml(PAYMENT_GATEWAY_CONFIG.merchantName)}</strong> &bull; Ref: ${escapeHtml(tx.paymentRef)}
          </p>
        </div>
      `;
    }

    contentEl.innerHTML = `
      <div class="pg-header">
        <div class="pg-brand">
          <strong>${escapeHtml(PAYMENT_GATEWAY_CONFIG.gatewayName)}</strong>
          <span>Order: ${escapeHtml(tx.orderCode)} &bull; ${escapeHtml(tx.paymentMethod)}</span>
        </div>
        <div class="pg-timer-pill" id="pgTimerBadge">15:00</div>
      </div>

      <div class="pg-amount-box">
        <div>
          <span>Total Tagihan Pembayaran</span>
          <small style="font-size: 0.76rem; color: #e9d9cb;">Pemesan: ${escapeHtml(tx.customerName)}</small>
        </div>
        <strong>${formatRupiah(tx.summary.total)}</strong>
      </div>

      ${channelHtml}

      <div class="pg-status-row">
        <span>Status Gateway:</span>
        <span class="pay-pill pay-pending" id="pgLiveStatus">Menunggu Pembayaran</span>
      </div>

      <p style="font-size: 0.78rem; color: var(--color-text-muted); margin-bottom: 12px; text-align: center;">
        Setelah membayar dan menekan tombol di bawah, pembayaran akan <strong>diverifikasi oleh Admin</strong> sebelum pesanan diproses.
      </p>

      <div class="pg-actions">
        <button type="button" class="btn btn-primary btn-block" id="pgConfirmPaidBtn">
          Saya Sudah Bayar (Kirim ke Admin untuk Verifikasi)
        </button>
        <button type="button" class="btn btn-secondary btn-block btn-sm" id="pgPayLaterBtn">
          Bayar Nanti (Simpan ke Pesanan Saya)
        </button>
      </div>
    `;

    // Timer countdown 15 menit
    let remainingSeconds = PAYMENT_GATEWAY_CONFIG.expiryMinutes * 60;
    const timerEl = document.getElementById('pgTimerBadge');
    gatewayCountdownInterval = setInterval(function () {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        stopGatewayTimer();
        if (timerEl) timerEl.textContent = 'Kedaluwarsa';
        return;
      }
      const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
      const secs = String(remainingSeconds % 60).padStart(2, '0');
      if (timerEl) timerEl.textContent = mins + ':' + secs;
    }, 1000);

    const copyBtn = document.getElementById('pgCopyVaBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const codeText = document.getElementById('pgVaCode').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(codeText);
        }
        showToast('Nomor ' + codeText + ' disalin ke clipboard!');
      });
    }

    const confirmBtn = document.getElementById('pgConfirmPaidBtn');
    const payLaterBtn = document.getElementById('pgPayLaterBtn');

    confirmBtn.addEventListener('click', function () {
      confirmBtn.disabled = true;
      payLaterBtn.disabled = true;
      confirmBtn.textContent = 'Mengirim Konfirmasi ke Admin...';
      const liveStatus = document.getElementById('pgLiveStatus');
      if (liveStatus) {
        liveStatus.textContent = 'Mengajukan Verifikasi...';
      }

      setTimeout(function () {
        stopGatewayTimer();
        updateTransactionPayment(tx.orderCode, 'Menunggu Verifikasi Admin', tx.paymentRef);
        const updatedTx = getTransactions().find(function (t) { return t.orderCode === tx.orderCode; }) || tx;
        if (liveStatus) {
          liveStatus.className = 'pay-pill pay-verify';
          liveStatus.textContent = 'Menunggu Verifikasi Admin';
        }
        $('#paymentGatewayModal').fadeOut(180, function () {
          if (callbacks && typeof callbacks.onSubmittedForVerification === 'function') {
            callbacks.onSubmittedForVerification(updatedTx);
          } else if (callbacks && typeof callbacks.onPaid === 'function') {
            callbacks.onPaid(updatedTx);
          }
        });
      }, 500);
    });

    function handlePayLater() {
      stopGatewayTimer();
      $('#paymentGatewayModal').fadeOut(180, function () {
        if (callbacks && typeof callbacks.onPayLater === 'function') {
          callbacks.onPayLater(tx);
        }
      });
    }

    payLaterBtn.addEventListener('click', handlePayLater);

    $('#closeGatewayModal').off('click.pg').on('click.pg', handlePayLater);
    $('#paymentGatewayModal').off('click.pg').on('click.pg', function (e) {
      if (e.target === this) {
        handlePayLater();
      }
    });

    $('#paymentGatewayModal').fadeIn(200);
  }

  /* --------------------------------------------------------------------------
   * 3. Halaman Pemesanan & Validasi Form (checkout.html)
   * -------------------------------------------------------------------------- */
  function initCheckoutPage() {
    const form = document.getElementById('checkoutForm');
    const promoInput = document.getElementById('checkoutPromoInput');
    const serviceRadios = document.querySelectorAll('input[name="serviceType"]');
    const tableGroup = document.getElementById('tableNumberGroup');
    const addressGroup = document.getElementById('deliveryAddressGroup');

    // Sinkronkan tipe layanan & kode promo dari halaman sebelumnya
    const savedService = getSavedServiceType();
    serviceRadios.forEach(function (radio) {
      if (radio.value === savedService) {
        radio.checked = true;
      }
    });
    promoInput.value = getActivePromoCode();

    function getSelectedServiceType() {
      const checked = document.querySelector('input[name="serviceType"]:checked');
      return checked ? checked.value : 'dine-in';
    }

    function toggleServiceFields() {
      const type = getSelectedServiceType();
      setSavedServiceType(type);

      if (type === 'dine-in') {
        tableGroup.style.display = 'block';
        addressGroup.style.display = 'none';
      } else if (type === 'delivery') {
        tableGroup.style.display = 'none';
        addressGroup.style.display = 'block';
      } else {
        tableGroup.style.display = 'none';
        addressGroup.style.display = 'none';
      }
      renderCheckoutSummary();
    }

    function renderCheckoutSummary() {
      const cart = getCart();
      const listEl = document.getElementById('checkoutCartList');
      const serviceType = getSelectedServiceType();
      const promoCode = getActivePromoCode();

      if (cart.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <p><strong>Keranjang Anda masih kosong.</strong></p>
            <a href="menu.html" class="btn btn-primary btn-sm" style="margin-top:10px;">Pilih Menu Sekarang</a>
          </div>
        `;
      } else {
        let html = '';
        cart.forEach(function (item) {
          html += `
            <div class="cart-item">
              <div>
                <div class="cart-item-title">${escapeHtml(item.name)} (${item.qty}x)</div>
                <div class="cart-item-meta">${escapeHtml(item.variant)}${item.spice !== '-' ? ' • ' + escapeHtml(item.spice) : ''}</div>
              </div>
              <strong style="font-size:0.9rem;">${formatRupiah(item.unitPrice * item.qty)}</strong>
            </div>
          `;
        });
        listEl.innerHTML = html;
      }

      const summary = calculateOrderSummary(cart, serviceType, promoCode);
      document.getElementById('coSubtotal').textContent = formatRupiah(summary.subtotal);
      document.getElementById('coDiscount').textContent = '- ' + formatRupiah(summary.discount);
      document.getElementById('coTax').textContent = formatRupiah(summary.tax);
      document.getElementById('coDelivery').textContent = formatRupiah(summary.deliveryFee);
      document.getElementById('coTotal').textContent = formatRupiah(summary.total);

      const promoMsgEl = document.getElementById('checkoutPromoMsg');
      promoMsgEl.textContent = summary.promoMessage;
      promoMsgEl.style.color = summary.appliedPromo ? 'var(--color-success)' : 'var(--color-danger)';
    }

    // Helper validasi field form
    function setFieldError(inputId, errorId, message) {
      const inputEl = document.getElementById(inputId);
      const errorEl = document.getElementById(errorId);
      if (message) {
        inputEl.classList.add('is-invalid');
        errorEl.textContent = message;
        errorEl.classList.add('visible');
      } else {
        inputEl.classList.remove('is-invalid');
        errorEl.textContent = '';
        errorEl.classList.remove('visible');
      }
    }

    /**
     * Validasi seluruh input form pemesanan sebelum transaksi disimpan.
     * @returns {boolean}
     */
    function validateCheckoutForm() {
      let isValid = true;
      let firstInvalidEl = null;

      const nameVal = document.getElementById('customerName').value.trim();
      const phoneVal = document.getElementById('customerPhone').value.trim();
      const serviceType = getSelectedServiceType();
      const tableVal = document.getElementById('tableNumber').value.trim();
      const addressVal = document.getElementById('deliveryAddress').value.trim();
      const paymentVal = document.getElementById('paymentMethod').value;

      // 1. Validasi Nama Pemesan
      if (nameVal.length < 3 || !/^[a-zA-Z\s'.-]+$/.test(nameVal)) {
        setFieldError('customerName', 'errorName', 'Nama pemesan wajib diisi minimal 3 huruf (tanpa angka/simbol aneh).');
        isValid = false;
        firstInvalidEl = firstInvalidEl || document.getElementById('customerName');
      } else {
        setFieldError('customerName', 'errorName', '');
      }

      // 2. Validasi No HP / WhatsApp Indonesia
      const cleanPhone = phoneVal.replace(/[\s-]/g, '');
      if (!/^(08|\+628|628)[0-9]{8,12}$/.test(cleanPhone)) {
        setFieldError('customerPhone', 'errorPhone', 'Masukkan nomor HP/WA aktif yang valid (contoh: 081234567890).');
        isValid = false;
        firstInvalidEl = firstInvalidEl || document.getElementById('customerPhone');
      } else {
        setFieldError('customerPhone', 'errorPhone', '');
      }

      // 3. Validasi Bersyarat berdasarkan Tipe Layanan (Selection)
      if (serviceType === 'dine-in') {
        const tableNum = parseInt(tableVal, 10);
        if (!tableVal || isNaN(tableNum) || tableNum < 1 || tableNum > 50) {
          setFieldError('tableNumber', 'errorTable', 'Nomor meja wajib diisi antara 1 sampai 50.');
          isValid = false;
          firstInvalidEl = firstInvalidEl || document.getElementById('tableNumber');
        } else {
          setFieldError('tableNumber', 'errorTable', '');
        }
        setFieldError('deliveryAddress', 'errorAddress', '');
      } else if (serviceType === 'delivery') {
        if (addressVal.length < 10) {
          setFieldError('deliveryAddress', 'errorAddress', 'Alamat pengiriman wajib diisi lengkap (minimal 10 karakter).');
          isValid = false;
          firstInvalidEl = firstInvalidEl || document.getElementById('deliveryAddress');
        } else {
          setFieldError('deliveryAddress', 'errorAddress', '');
        }
        setFieldError('tableNumber', 'errorTable', '');
      } else {
        setFieldError('tableNumber', 'errorTable', '');
        setFieldError('deliveryAddress', 'errorAddress', '');
      }

      // 4. Validasi Metode Pembayaran
      if (!paymentVal) {
        setFieldError('paymentMethod', 'errorPayment', 'Silakan pilih metode pembayaran terlebih dahulu.');
        isValid = false;
        firstInvalidEl = firstInvalidEl || document.getElementById('paymentMethod');
      } else {
        setFieldError('paymentMethod', 'errorPayment', '');
      }

      if (firstInvalidEl) {
        firstInvalidEl.focus();
      }
      return isValid;
    }

    serviceRadios.forEach(function (radio) {
      radio.addEventListener('change', toggleServiceFields);
    });

    const paymentMethodSelect = document.getElementById('paymentMethod');
    const paymentHintBox = document.getElementById('paymentMethodHint');
    const reopenGatewayBtn = document.getElementById('reopenGatewayBtn');
    let latestOrderCode = '';

    function updatePaymentHint() {
      if (!paymentMethodSelect || !paymentHintBox) return;
      const val = paymentMethodSelect.value;
      if (!val) {
        paymentHintBox.style.display = 'none';
        return;
      }
      paymentHintBox.style.display = 'block';
      if (val.indexOf('QRIS') !== -1) {
        paymentHintBox.innerHTML = '<strong>RajaPay QRIS Gateway:</strong> Kode QRIS akan langsung ditampilkan setelah Anda klik tombol lanjut pembayaran.';
      } else if (val.indexOf('Transfer') !== -1) {
        paymentHintBox.innerHTML = '<strong>Virtual Account:</strong> Nomor VA otomatis (BCA/BRI/Mandiri) akan dibuat di Payment Gateway.';
      } else if (val.indexOf('E-Wallet') !== -1) {
        paymentHintBox.innerHTML = '<strong>E-Wallet Instan:</strong> Instruksi pembayaran GoPay/OVO/DANA akan muncul di Payment Gateway.';
      } else {
        paymentHintBox.innerHTML = '<strong>Pembayaran Tunai:</strong> Pesanan langsung diproses dan dibayar di kasir atau saat pengantaran (COD).';
      }
    }

    if (paymentMethodSelect) {
      paymentMethodSelect.addEventListener('change', updatePaymentHint);
    }

    document.getElementById('checkoutPromoForm').addEventListener('submit', function (e) {
      e.preventDefault();
      setActivePromoCode(promoInput.value.trim().toUpperCase());
      renderCheckoutSummary();
    });

    // Real-time validasi ringan saat user mengetik ulang
    ['customerName', 'customerPhone', 'tableNumber', 'deliveryAddress', 'paymentMethod'].forEach(function (fieldId) {
      const el = document.getElementById(fieldId);
      if (el) {
        el.addEventListener('input', function () {
          el.classList.remove('is-invalid');
        });
      }
    });

    function showCheckoutReceipt(tx) {
      latestOrderCode = tx.orderCode;
      document.getElementById('printableReceipt').innerHTML = buildReceiptHtml(tx);
      if (reopenGatewayBtn) {
        reopenGatewayBtn.style.display = tx.paymentStatus === 'Menunggu Pembayaran' ? 'inline-flex' : 'none';
      }
      $('#checkoutSection').fadeOut(180, function () {
        $('#receiptSuccessSection').fadeIn(240);
      });
    }

    if (reopenGatewayBtn) {
      reopenGatewayBtn.addEventListener('click', function () {
        const tx = getTransactions().find(function (t) { return t.orderCode === latestOrderCode; });
        if (!tx) return;
        openPaymentGatewayModal(tx, {
          onSubmittedForVerification: function (updatedTx) {
            showCheckoutReceipt(updatedTx);
            showToast('Konfirmasi bayar ' + updatedTx.orderCode + ' dikirim! Menunggu verifikasi Admin.');
          },
          onPayLater: function () {
            showToast('Pembayaran masih menunggu. Anda dapat membayar kapan saja di Pesanan Saya.');
          }
        });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const cart = getCart();
      if (cart.length === 0) {
        showToast('Keranjang masih kosong! Silakan pilih menu terlebih dahulu.');
        return;
      }

      if (!validateCheckoutForm()) {
        showToast('Mohon periksa kembali data formulir yang bertanda merah.');
        return;
      }

      const serviceType = getSelectedServiceType();
      let serviceDetail = 'Ambil di Kasir';
      if (serviceType === 'dine-in') {
        serviceDetail = 'Meja No. ' + document.getElementById('tableNumber').value.trim();
      } else if (serviceType === 'delivery') {
        serviceDetail = document.getElementById('deliveryAddress').value.trim();
      }

      const paymentMethod = document.getElementById('paymentMethod').value;
      const isCash = paymentMethod.indexOf('Tunai') === 0;
      const summary = calculateOrderSummary(cart, serviceType, getActivePromoCode());
      const orderCode = generateOrderCode();

      const newTransaction = {
        orderCode: orderCode,
        createdAt: new Date().toISOString(),
        customerName: document.getElementById('customerName').value.trim(),
        customerPhone: document.getElementById('customerPhone').value.trim(),
        serviceType: serviceType,
        serviceDetail: serviceDetail,
        paymentMethod: paymentMethod,
        paymentStatus: isCash ? 'Bayar di Kasir / COD' : 'Menunggu Pembayaran',
        paymentRef: generatePaymentRef(paymentMethod),
        paidAt: '',
        note: document.getElementById('orderNote').value.trim(),
        promoCode: summary.appliedPromo,
        items: cart,
        summary: {
          subtotal: summary.subtotal,
          discount: summary.discount,
          tax: summary.tax,
          deliveryFee: summary.deliveryFee,
          total: summary.total
        },
        status: isCash ? 'Diproses' : 'Menunggu Bayar'
      };

      // Simpan transaksi ke LocalStorage, catat ke daftar pesanan pelanggan, & kosongkan keranjang
      addTransaction(newTransaction);
      addCustomerOrderCode(newTransaction.orderCode);
      clearCartStorage();
      updateNavCartBadge();

      if (isCash) {
        showCheckoutReceipt(newTransaction);
        showToast('Pesanan ' + newTransaction.orderCode + ' berhasil dicatat!');
      } else {
        openPaymentGatewayModal(newTransaction, {
          onSubmittedForVerification: function (updatedTx) {
            showCheckoutReceipt(updatedTx);
            showToast('Konfirmasi bayar ' + updatedTx.orderCode + ' terkirim! Menunggu verifikasi Admin.');
          },
          onPayLater: function (pendingTx) {
            showCheckoutReceipt(pendingTx);
            showToast('Pesanan disimpan. Selesaikan pembayaran QRIS kapan saja.');
          }
        });
      }
    });

    document.getElementById('printReceiptBtn').addEventListener('click', function () {
      window.print();
    });

    toggleServiceFields();
  }

  /* --------------------------------------------------------------------------
   * 4. Halaman Pesanan Saya - Pelanggan (riwayat.html)
   * -------------------------------------------------------------------------- */
  function initRiwayatPage() {
    let statusFilter = 'Semua';
    let searchKeyword = '';

    const listEl = document.getElementById('customerOrdersList');
    const searchInput = document.getElementById('custTrackInput');

    function getCustomerVisibleOrders(allTx, keyword) {
      const myCodes = getCustomerOrderCodes();
      const trimmed = keyword.trim().toLowerCase();

      if (trimmed) {
        // Pelanggan dapat melacak pesanan dengan kode transaksi atau no HP
        return allTx.filter(function (tx) {
          return (
            tx.orderCode.toLowerCase().indexOf(trimmed) !== -1 ||
            tx.customerPhone.toLowerCase().indexOf(trimmed) !== -1
          );
        });
      }

      return allTx.filter(function (tx) {
        return myCodes.indexOf(tx.orderCode) !== -1;
      });
    }

    function renderCustomerOrders() {
      const allTx = getTransactions();
      const myOrdersOnly = getCustomerVisibleOrders(allTx, '');
      const visibleOrders = getCustomerVisibleOrders(allTx, searchKeyword);

      const unpaidCount = myOrdersOnly.filter(function (tx) {
        return tx.paymentStatus === 'Menunggu Pembayaran' || tx.paymentStatus === 'Menunggu Verifikasi Admin';
      }).length;
      const activeCount = myOrdersOnly.filter(function (tx) {
        return tx.status === 'Diproses' || tx.status === 'Siap';
      }).length;

      document.getElementById('custKpiTotal').textContent = myOrdersOnly.length;
      document.getElementById('custKpiUnpaid').textContent = unpaidCount;
      document.getElementById('custKpiActive').textContent = activeCount;

      const filtered = visibleOrders.filter(function (tx) {
        return statusFilter === 'Semua' || tx.status === statusFilter;
      });

      if (filtered.length === 0) {
        const emptyHint = searchKeyword.trim()
          ? 'Kode transaksi atau nomor HP "' + escapeHtml(searchKeyword) + '" tidak ditemukan.'
          : 'Anda belum membuat pesanan dari perangkat ini. Silakan pesan menu terlebih dahulu atau masukkan kode transaksi (contoh: <strong>RA-20261213-3055</strong>) di kotak pencarian untuk melacak.';
        listEl.innerHTML = `
          <div class="card-box empty-state">
            <p><strong>Belum ada pesanan ditampilkan.</strong></p>
            <p style="font-size: 0.9rem; margin: 8px 0 14px;">${emptyHint}</p>
            <a href="menu.html" class="btn btn-primary btn-sm">Mulai Pesan Menu</a>
          </div>
        `;
        return;
      }

      let html = '';
      filtered.forEach(function (tx) {
        const itemsPreview = tx.items.map(function (i) {
          return escapeHtml(i.name) + ' (' + i.qty + 'x)';
        }).join(', ');
        const canPayNow = tx.paymentStatus === 'Menunggu Pembayaran' && tx.status !== 'Dibatalkan';
        const isAwaitingAdminVerify = tx.paymentStatus === 'Menunggu Verifikasi Admin';

        html += `
          <article class="customer-order-card">
            <div class="customer-order-head">
              <div>
                <strong style="font-size: 1.02rem; color: var(--color-dark);">${escapeHtml(tx.orderCode)}</strong>
                <span style="display: block; font-size: 0.8rem; color: var(--color-text-muted);">${formatDateTime(tx.createdAt)} &bull; ${escapeHtml(tx.serviceType.toUpperCase())} (${escapeHtml(tx.serviceDetail)})</span>
              </div>
              <div class="customer-order-badges">
                <span class="${getPaymentBadgeClass(tx.paymentStatus)}">${escapeHtml(tx.paymentStatus)}</span>
                <span class="${getStatusBadgeClass(tx.status)}">${escapeHtml(tx.status)}</span>
              </div>
            </div>
            <div class="customer-order-body">
              <div>
                <p style="font-size: 0.92rem; font-weight: 600; color: var(--color-dark); margin-bottom: 4px;">${itemsPreview}</p>
                <p style="font-size: 0.84rem; color: var(--color-text-muted);">
                  Metode: <strong>${escapeHtml(tx.paymentMethod)}</strong> &bull; Pemesan: ${escapeHtml(tx.customerName)}
                </p>
                ${isAwaitingAdminVerify ? '<p style="font-size: 0.8rem; color: var(--color-info); font-weight: 600; margin-top: 4px;">Konfirmasi pembayaran telah diterima. Menunggu verifikasi oleh Pengelola (Admin).</p>' : ''}
              </div>
              <div style="text-align: right;">
                <div style="font-size: 1.12rem; font-weight: 800; color: var(--color-primary); margin-bottom: 10px;">
                  ${formatRupiah(tx.summary.total)}
                </div>
                <div class="customer-order-actions">
                  ${canPayNow ? `<button type="button" class="btn btn-accent btn-sm cust-pay-now-btn" data-code="${escapeHtml(tx.orderCode)}">Bayar Sekarang</button>` : ''}
                  <button type="button" class="btn btn-secondary btn-sm view-receipt-btn" data-code="${escapeHtml(tx.orderCode)}">Lihat Struk</button>
                </div>
              </div>
            </div>
          </article>
        `;
      });

      listEl.innerHTML = html;

      listEl.querySelectorAll('.cust-pay-now-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          const foundTx = getTransactions().find(function (t) { return t.orderCode === code; });
          if (!foundTx) return;
          openPaymentGatewayModal(foundTx, {
            onSubmittedForVerification: function (updatedTx) {
              renderCustomerOrders();
              showToast('Konfirmasi pembayaran ' + updatedTx.orderCode + ' dikirim! Menunggu verifikasi Admin.');
            },
            onPayLater: function () {
              renderCustomerOrders();
            }
          });
        });
      });

      listEl.querySelectorAll('.view-receipt-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          const foundTx = getTransactions().find(function (t) { return t.orderCode === code; });
          if (foundTx) {
            document.getElementById('modalReceiptContent').innerHTML = buildReceiptHtml(foundTx);
            $('#receiptModal').fadeIn(200);
          }
        });
      });
    }

    document.querySelectorAll('#custStatusFilterTabs .filter-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#custStatusFilterTabs .filter-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');
        statusFilter = tab.getAttribute('data-status');
        renderCustomerOrders();
      });
    });

    searchInput.addEventListener('input', function () {
      searchKeyword = searchInput.value;
      renderCustomerOrders();
    });

    $('#closeReceiptModal, #modalCloseOkBtn').on('click', function () {
      $('#receiptModal').fadeOut(180);
    });

    $('#receiptModal').on('click', function (e) {
      if (e.target === this) {
        $(this).fadeOut(180);
      }
    });

    document.getElementById('modalPrintBtn').addEventListener('click', function () {
      window.print();
    });

    renderCustomerOrders();
  }

  /* --------------------------------------------------------------------------
   * 5. Portal Pengelola / Admin (admin.html)
   * -------------------------------------------------------------------------- */
  function initAdminPage() {
    const loginSection = document.getElementById('adminLoginSection');
    const dashboardSection = document.getElementById('adminDashboardSection');
    const logoutBtn = document.getElementById('adminLogoutBtn');
    const loginForm = document.getElementById('adminLoginForm');
    const loginErrorEl = document.getElementById('adminLoginError');

    let statusFilter = 'Semua';
    let paymentFilter = 'Semua';
    let searchKeyword = '';

    function syncAuthView() {
      if (isAdminLoggedIn()) {
        const session = getAdminSession();
        document.getElementById('adminDisplayName').textContent = (session && session.displayName) || ADMIN_CONFIG.displayName;
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        logoutBtn.style.display = 'inline-flex';
        renderAdminOrdersTable();
        renderAdminMenusTable();
      } else {
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
        logoutBtn.style.display = 'none';
      }
    }

    document.getElementById('fillDemoAdminBtn').addEventListener('click', function () {
      document.getElementById('adminUsername').value = ADMIN_CONFIG.username;
      document.getElementById('adminPin').value = ADMIN_CONFIG.pin;
      loginErrorEl.classList.remove('visible');
      loginErrorEl.textContent = '';
    });

    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const user = document.getElementById('adminUsername').value;
      const pin = document.getElementById('adminPin').value;

      if (loginAdmin(user, pin)) {
        loginErrorEl.classList.remove('visible');
        loginErrorEl.textContent = '';
        syncAuthView();
        showToast('Selamat datang di Portal Pengelola Raja Ayam!');
      } else {
        loginErrorEl.textContent = 'Username atau Password salah. Gunakan akun demo: admin / rajaayam123.';
        loginErrorEl.classList.add('visible');
      }
    });

    logoutBtn.addEventListener('click', function () {
      logoutAdmin();
      document.getElementById('adminPin').value = '';
      syncAuthView();
      showToast('Anda telah keluar dari mode Pengelola.');
    });

    // Tab Workspace Admin
    document.querySelectorAll('[data-admin-tab]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        document.querySelectorAll('[data-admin-tab]').forEach(function (b) {
          b.classList.remove('active');
        });
        tabBtn.classList.add('active');
        const target = tabBtn.getAttribute('data-admin-tab');
        document.getElementById('adminTabOrders').style.display = target === 'orders' ? 'block' : 'none';
        document.getElementById('adminTabMenus').style.display = target === 'menus' ? 'block' : 'none';
        document.getElementById('adminTabGateway').style.display = target === 'gateway' ? 'block' : 'none';
      });
    });

    function renderAdminKpis(transactions) {
      let pendingPayCount = 0;
      let activeCount = 0;
      let paidRevenue = 0;

      transactions.forEach(function (tx) {
        if (tx.paymentStatus === 'Menunggu Pembayaran' || tx.paymentStatus === 'Menunggu Verifikasi Admin') {
          pendingPayCount += 1;
        }
        if (tx.status === 'Diproses' || tx.status === 'Siap') {
          activeCount += 1;
        }
        if (tx.status !== 'Dibatalkan' && tx.paymentStatus === 'Lunas') {
          paidRevenue += tx.summary.total;
        }
      });

      document.getElementById('kpiTotalTx').textContent = transactions.length;
      document.getElementById('kpiPendingPayTx').textContent = pendingPayCount;
      document.getElementById('kpiActiveTx').textContent = activeCount;
      document.getElementById('kpiRevenue').textContent = formatRupiah(paidRevenue);
    }

    function getFilteredAdminTransactions() {
      const allTx = getTransactions();
      const keyword = searchKeyword.trim().toLowerCase();
      return allTx.filter(function (tx) {
        const matchStatus = statusFilter === 'Semua' || tx.status === statusFilter;
        const matchPay = paymentFilter === 'Semua' || tx.paymentStatus === paymentFilter;
        const matchSearch =
          !keyword ||
          tx.orderCode.toLowerCase().includes(keyword) ||
          tx.customerName.toLowerCase().includes(keyword) ||
          tx.customerPhone.toLowerCase().includes(keyword);
        return matchStatus && matchPay && matchSearch;
      });
    }

    function renderAdminOrdersTable() {
      const tableBody = document.getElementById('txTableBody');
      if (!tableBody) return;

      const allTx = getTransactions();
      renderAdminKpis(allTx);

      const filtered = getFilteredAdminTransactions();
      if (filtered.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="8" class="empty-state">Tidak ada transaksi yang cocok dengan filter saat ini.</td>
          </tr>
        `;
        return;
      }

      let rowsHtml = '';
      filtered.forEach(function (tx) {
        const totalQty = tx.items.reduce(function (s, i) { return s + i.qty; }, 0);
        const canConfirmPay = tx.paymentStatus !== 'Lunas' && tx.status !== 'Dibatalkan';
        const needsVerify = tx.paymentStatus === 'Menunggu Verifikasi Admin';
        const confirmBtnLabel = needsVerify ? '&#10003; Verifikasi &amp; Lunas' : '&#10003; Konfirmasi Lunas';
        rowsHtml += `
          <tr class="${needsVerify ? 'row-needs-verify' : ''}">
            <td>
              <strong>${escapeHtml(tx.orderCode)}</strong><br>
              <span style="font-size:0.78rem; color:var(--color-text-muted);">${totalQty} porsi</span>
            </td>
            <td style="font-size:0.82rem;">${formatDateTime(tx.createdAt)}</td>
            <td>
              <strong>${escapeHtml(tx.customerName)}</strong><br>
              <span style="font-size:0.8rem; color:var(--color-text-muted);">${escapeHtml(tx.customerPhone)}</span>
            </td>
            <td style="font-size:0.82rem;">
              <strong>${escapeHtml(tx.serviceType.toUpperCase())}</strong><br>
              <span style="color:var(--color-text-muted);">${escapeHtml(tx.serviceDetail)}</span>
            </td>
            <td style="font-size:0.82rem;">
              <div style="margin-bottom:4px;"><strong>${escapeHtml(tx.paymentMethod)}</strong></div>
              <span class="${getPaymentBadgeClass(tx.paymentStatus)}">${escapeHtml(tx.paymentStatus)}</span>
            </td>
            <td><strong>${formatRupiah(tx.summary.total)}</strong></td>
            <td><span class="${getStatusBadgeClass(tx.status)}">${escapeHtml(tx.status)}</span></td>
            <td>
              <div style="display:flex; flex-direction:column; gap:6px; min-width: 155px;">
                ${canConfirmPay ? `<button type="button" class="btn btn-success-sm confirm-pay-btn" data-code="${escapeHtml(tx.orderCode)}">${confirmBtnLabel}</button>` : ''}
                ${needsVerify ? `<button type="button" class="btn btn-danger-sm reject-pay-btn" data-code="${escapeHtml(tx.orderCode)}">Tolak (Belum Masuk)</button>` : ''}
                <select class="input-control status-select" data-code="${escapeHtml(tx.orderCode)}" style="padding:5px 8px; font-size:0.8rem;">
                  <option value="Menunggu Bayar" ${tx.status === 'Menunggu Bayar' ? 'selected' : ''}>Menunggu Bayar</option>
                  <option value="Menunggu Verifikasi" ${tx.status === 'Menunggu Verifikasi' ? 'selected' : ''}>Menunggu Verifikasi</option>
                  <option value="Diproses" ${tx.status === 'Diproses' ? 'selected' : ''}>Diproses</option>
                  <option value="Siap" ${tx.status === 'Siap' ? 'selected' : ''}>Siap</option>
                  <option value="Selesai" ${tx.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
                  <option value="Dibatalkan" ${tx.status === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
                </select>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm view-receipt-btn" data-code="${escapeHtml(tx.orderCode)}" style="flex:1;">Struk</button>
                  <button type="button" class="btn btn-danger-sm delete-tx-btn" data-code="${escapeHtml(tx.orderCode)}">Hapus</button>
                </div>
              </div>
            </td>
          </tr>
        `;
      });

      tableBody.innerHTML = rowsHtml;

      tableBody.querySelectorAll('.confirm-pay-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          updateTransactionPayment(code, 'Lunas');
          renderAdminOrdersTable();
          showToast('Pembayaran ' + code + ' diverifikasi Admin sebagai LUNAS.');
        });
      });

      tableBody.querySelectorAll('.reject-pay-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          updateTransactionPayment(code, 'Menunggu Pembayaran');
          renderAdminOrdersTable();
          showToast('Pembayaran ' + code + ' dikembalikan ke status Menunggu Pembayaran.');
        });
      });

      tableBody.querySelectorAll('.status-select').forEach(function (select) {
        select.addEventListener('change', function () {
          const code = select.getAttribute('data-code');
          const status = select.value;
          updateTransactionStatus(code, status);
          renderAdminOrdersTable();
          showToast('Status pesanan ' + code + ' diubah menjadi ' + status + '.');
        });
      });

      tableBody.querySelectorAll('.view-receipt-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          const foundTx = getTransactions().find(function (t) { return t.orderCode === code; });
          if (foundTx) {
            document.getElementById('modalReceiptContent').innerHTML = buildReceiptHtml(foundTx);
            $('#receiptModal').fadeIn(200);
          }
        });
      });

      tableBody.querySelectorAll('.delete-tx-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const code = btn.getAttribute('data-code');
          deleteTransaction(code);
          renderAdminOrdersTable();
          showToast('Transaksi ' + code + ' dihapus dari riwayat.');
        });
      });
    }

    function renderAdminMenusTable() {
      const menuBody = document.getElementById('adminMenuTableBody');
      if (!menuBody) return;
      const catalog = getMenuCatalog();

      let html = '';
      catalog.forEach(function (item) {
        const isAvailable = item.available !== false;
        html += `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td>${escapeHtml(item.category)}</td>
            <td>
              <div style="display:flex; align-items:center; gap:6px;">
                <input type="number" class="input-control admin-price-input" data-id="${item.id}" value="${item.price}" min="1000" step="500" style="width: 120px; padding: 6px 8px;">
                <button type="button" class="btn btn-secondary btn-sm save-price-btn" data-id="${item.id}">Simpan</button>
              </div>
            </td>
            <td>
              <span class="status-pill ${isAvailable ? 'status-selesai' : 'status-dibatalkan'}">
                ${isAvailable ? 'Tersedia' : 'Stok Habis'}
              </span>
            </td>
            <td>
              <button type="button" class="btn ${isAvailable ? 'btn-danger-sm' : 'btn-success-sm'} toggle-stock-btn" data-id="${item.id}" data-next="${isAvailable ? 'false' : 'true'}">
                ${isAvailable ? 'Tandai Habis' : 'Aktifkan Menu'}
              </button>
            </td>
          </tr>
        `;
      });

      menuBody.innerHTML = html;

      menuBody.querySelectorAll('.toggle-stock-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-id');
          const nextAvailable = btn.getAttribute('data-next') === 'true';
          saveMenuOverride(id, { available: nextAvailable });
          renderAdminMenusTable();
          showToast('Status ketersediaan menu diperbarui.');
        });
      });

      menuBody.querySelectorAll('.save-price-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-id');
          const input = menuBody.querySelector('.admin-price-input[data-id="' + id + '"]');
          const newPrice = Math.max(1000, parseInt(input.value, 10) || 1000);
          saveMenuOverride(id, { price: newPrice });
          renderAdminMenusTable();
          showToast('Harga menu diperbarui menjadi ' + formatRupiah(newPrice) + '.');
        });
      });
    }

    document.querySelectorAll('#statusFilterTabs .filter-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#statusFilterTabs .filter-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');
        statusFilter = tab.getAttribute('data-status');
        renderAdminOrdersTable();
      });
    });

    document.getElementById('adminPaymentFilter').addEventListener('change', function (e) {
      paymentFilter = e.target.value;
      renderAdminOrdersTable();
    });

    document.getElementById('txSearchInput').addEventListener('input', function (e) {
      searchKeyword = e.target.value;
      renderAdminOrdersTable();
    });

    document.getElementById('resetDemoTxBtn').addEventListener('click', function () {
      resetDemoTransactions();
      renderAdminOrdersTable();
      showToast('Data riwayat demo berhasil dipulihkan.');
    });

    document.getElementById('exportCsvBtn').addEventListener('click', function () {
      const rows = getFilteredAdminTransactions();
      if (rows.length === 0) {
        showToast('Tidak ada data transaksi untuk diekspor.');
        return;
      }
      const csvLines = ['Kode Transaksi,Waktu,Pelanggan,No HP,Layanan,Metode Pembayaran,Status Pembayaran,Status Pesanan,Total'];
      rows.forEach(function (tx) {
        const line = [
          tx.orderCode,
          tx.createdAt,
          '"' + String(tx.customerName).replace(/"/g, '""') + '"',
          tx.customerPhone,
          tx.serviceType,
          '"' + String(tx.paymentMethod).replace(/"/g, '""') + '"',
          tx.paymentStatus,
          tx.status,
          tx.summary.total
        ].join(',');
        csvLines.push(line);
      });
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'riwayat-transaksi-raja-ayam.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Laporan CSV berhasil diunduh!');
    });

    document.getElementById('resetMenuOverridesBtn').addEventListener('click', function () {
      resetMenuOverrides();
      renderAdminMenusTable();
      showToast('Harga dan stok menu dikembalikan ke default.');
    });

    $('#closeReceiptModal, #modalCloseOkBtn').on('click', function () {
      $('#receiptModal').fadeOut(180);
    });

    $('#receiptModal').on('click', function (e) {
      if (e.target === this) {
        $(this).fadeOut(180);
      }
    });

    document.getElementById('modalPrintBtn').addEventListener('click', function () {
      window.print();
    });

    syncAuthView();
  }

  /* --------------------------------------------------------------------------
   * Inisialisasi Aplikasi Berdasarkan Halaman Aktif
   * -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initGlobalInteractions();

    const currentPage = document.body.getAttribute('data-page');
    switch (currentPage) {
      case 'home':
        initHomePage();
        break;
      case 'menu':
        initMenuPage();
        break;
      case 'checkout':
        initCheckoutPage();
        break;
      case 'riwayat':
        initRiwayatPage();
        break;
      case 'admin':
        initAdminPage();
        break;
      default:
        break;
    }
  });
})();
