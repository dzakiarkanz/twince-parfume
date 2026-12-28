'use client';

import { useCart } from '../context/CartContext';
import { useState } from 'react';
import type { TrackedOrder } from './OrderTrackingModal';
import { API_BASE_URL } from '../lib/api';

const WA_NUMBER = '6282123354047';

type CartDrawerProps = {
  onOpenTracking?: (orderId: string) => void;
};

export default function CartDrawer({ onOpenTracking }: CartDrawerProps) {
  const { cartItems, isCartOpen, totalPrice, totalItems, setIsCartOpen, updateQuantity, removeFromCart, clearCart } = useCart();
  const [view, setView] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [checkoutMethod, setCheckoutMethod] = useState<'instant' | 'whatsapp'>('instant');
  const [paymentOption, setPaymentOption] = useState<'qris' | 'bca' | 'mandiri'>('qris');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [lastOrderId, setLastOrderId] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Shipping Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    cityPostal: '',
    notes: ''
  });

  const formatPrice = (price: number) => `Rp ${price.toLocaleString('id-ID')}`;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProceedToShipping = () => {
    if (!cartItems.length) return;
    setCheckoutError('');
    setView('checkout');
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartItems.length) return;

    if (!formData.name.trim()) {
      setCheckoutError('Silakan masukkan nama lengkap Anda.');
      return;
    }
    if (!formData.phone.trim()) {
      setCheckoutError('Silakan masukkan nomor WhatsApp Anda.');
      return;
    }
    if (!formData.address.trim()) {
      setCheckoutError('Silakan masukkan alamat lengkap pengiriman.');
      return;
    }
    if (!formData.cityPostal.trim()) {
      setCheckoutError('Silakan masukkan kota dan kode pos pengiriman.');
      return;
    }

    setCheckoutError('');
    setIsCheckingOut(true);

    const customerEmail = formData.email.trim() || 'guest@twince.id';
    const shippingAddress = `${formData.address.trim()}, ${formData.cityPostal.trim()}`;
    const paymentMethod = checkoutMethod === 'instant' ? (paymentOption === 'qris' ? 'QRIS Instant' : paymentOption === 'bca' ? 'BCA Virtual Account' : 'Mandiri Virtual Account') : 'WhatsApp Concierge';
    // Backend belum punya kolom nama dan WhatsApp, jadi disimpan di catatan pesanan (maks 255 karakter)
    const notes = [`Nama: ${formData.name.trim()}`, `WA: ${formData.phone.trim()}`, `Bayar: ${paymentMethod}`, formData.notes.trim()]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 255);

    try {
      let catalog: { id: string | number; slug?: string; name: string }[] | null = null;
      try {
        const catalogResponse = await fetch(`${API_BASE_URL}/products`);
        if (catalogResponse.ok) catalog = await catalogResponse.json();
      } catch {
        // server toko mati, ditangani di bawah
      }

      let resolvedOrderId: string;
      if (catalog) {
        // Cocokkan lewat slug/nama supaya ID di database yang dipakai, bukan ID data lokal
        const items = cartItems.map(({ product, quantity }) => {
          const match = catalog!.find((p) => (product.slug && p.slug === product.slug) || p.name.toLowerCase() === product.name.toLowerCase());
          if (!match) throw new Error(`${product.name} sudah tidak tersedia. Hapus dari keranjang lalu coba lagi.`);
          return { productId: Number(match.id), quantity };
        });
        const orderResponse = await fetch(`${API_BASE_URL}/orders/checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items, customerEmail, shippingAddress, notes })
        });
        if (!orderResponse.ok) {
          const problem = (await orderResponse.json().catch(() => ({}))) as { message?: string };
          throw new Error(problem.message || `Pesanan gagal dicatat (kode ${orderResponse.status}).`);
        }
        resolvedOrderId = String(((await orderResponse.json()) as { id: number }).id);
      } else if (checkoutMethod === 'whatsapp') {
        resolvedOrderId = `WA-${Date.now().toString().slice(-6)}`;
      } else {
        throw new Error('Server toko sedang tidak bisa dihubungi, pesanan belum tercatat. Coba lagi, atau pilih WhatsApp Concierge.');
      }

      const formattedOrderId = `ORD-${resolvedOrderId}`;
      setLastOrderId(resolvedOrderId);

      // Save order to localStorage for tracking
      const newTrackedOrder: TrackedOrder = {
        orderId: formattedOrderId,
        customerName: formData.name.trim(),
        items: cartItems.map(({ product, quantity }) => ({
          name: product.name,
          quantity,
          price: product.price
        })),
        totalPrice,
        paymentMethod,
        status: 'PENDING',
        trackingNumber: 'Belum ada nomor resi',
        courier: 'Menunggu verifikasi pembayaran',
        createdAt: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
        shippingAddress
      };

      try {
        const existing = localStorage.getItem('twince_recent_orders');
        const list = existing ? (JSON.parse(existing) as TrackedOrder[]) : [];
        list.unshift(newTrackedOrder);
        localStorage.setItem('twince_recent_orders', JSON.stringify(list.slice(0, 10)));
      } catch (e) {
        console.warn('Gagal menyimpan recent order:', e);
      }

      // If WhatsApp Concierge chosen, open WhatsApp
      if (checkoutMethod === 'whatsapp') {
        const lines = cartItems.map(({ product, quantity }) => (
          `• ${product.name} x${quantity} = ${formatPrice(product.price * quantity)}`
        ));

        const messageParts = [
          '✨ Halo Concierge TWINCE, saya telah membuat pesanan:',
          `Order ID: ${formattedOrderId}`,
          '',
          '📦 Rincian Produk:',
          ...lines,
          '',
          `Total Tagihan: ${formatPrice(totalPrice)}`,
          '',
          '📍 Format Pengiriman:',
          `Nama: ${formData.name.trim()}`,
          `No. WhatsApp: ${formData.phone.trim()}`,
          `Email: ${customerEmail}`,
          `Alamat: ${formData.address.trim()}`,
          `Kota & Kode Pos: ${formData.cityPostal.trim()}`
        ];

        if (formData.notes.trim()) {
          messageParts.push(`Catatan: ${formData.notes.trim()}`);
        }

        messageParts.push('', 'Mohon instruksi pembayaran dan estimasi pengiriman. Terima kasih!');
        window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(messageParts.join('\n'))}`, '_blank', 'noopener,noreferrer');
      }

      clearCart();
      setView('success');
    } catch (error) {
      console.error('[CartDrawer Checkout Exception]:', error);
      setCheckoutError(error instanceof Error ? error.message : 'Pesanan gagal dicatat. Silakan coba lagi.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      setView('cart');
      setCheckoutError('');
    }, 300);
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isCartOpen ? 'block opacity-100 pointer-events-auto' : 'hidden opacity-0 pointer-events-none'
      }`}
      style={{ zIndex: 9999 }}
      aria-hidden={!isCartOpen}
    >
      <button
        type="button"
        aria-label="Tutup keranjang"
        onClick={handleClose}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isCartOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        className={`absolute inset-y-0 right-0 z-10 flex w-full max-w-md flex-col border-l border-stone-200 dark:border-neutral-800 bg-white dark:bg-[#0a0a0a] text-stone-900 dark:text-neutral-300 shadow-2xl transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Keranjang belanja"
      >
        <header className="flex items-center justify-between border-b border-stone-200 dark:border-neutral-800 px-6 py-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber-600 dark:text-amber-400 font-semibold">TWINCE</p>
            <h2 className="mt-1 font-serif text-2xl text-stone-900 dark:text-white">
              {view === 'cart' ? 'Keranjang Belanja' : view === 'checkout' ? 'Detail Pengiriman' : 'Pesanan Berhasil'}
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-neutral-500">
              {view === 'cart' ? `${totalItems} item dipilih` : view === 'checkout' ? 'Pilih metode checkout & pengiriman' : 'Bukti pemesanan resmi TWINCE'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup keranjang"
            className="text-2xl text-stone-400 dark:text-neutral-400 transition-colors hover:text-amber-600 dark:hover:text-amber-400"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </header>

        {/* View 1: Cart Items List */}
        {view === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cartItems.length === 0 ? (
                <div className="flex h-full min-h-64 flex-col items-center justify-center gap-5 text-center">
                  <i className="fa-solid fa-bag-shopping text-3xl text-stone-400 dark:text-neutral-600" />
                  <p className="text-sm text-stone-600 dark:text-neutral-400">Keranjang Anda masih kosong</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      document.getElementById('koleksi')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="border border-stone-300 dark:border-white/20 px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-stone-800 dark:text-neutral-200 rounded-full transition hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400"
                  >
                    Jelajahi Koleksi
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {cartItems.map(({ product, quantity }) => (
                    <article key={product.id} className="flex gap-4 border-b border-stone-200 dark:border-neutral-800/80 pb-5">
                      <img
                        src={product.imageUrl || product.image}
                        alt={product.name}
                        className="max-w-full h-24 w-20 shrink-0 object-cover rounded-xl shadow-sm border border-stone-200 dark:border-neutral-800"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-lg text-stone-900 dark:text-white font-medium">{product.name}</h3>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-stone-500 dark:text-neutral-500">
                          {product.concentration || 'Extrait de Parfum'} · 50ml
                        </p>
                        <p className="mt-2 text-sm font-semibold text-amber-600 dark:text-amber-400">{formatPrice(product.price)}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-stone-300 dark:border-neutral-700 rounded-full overflow-hidden text-sm bg-stone-50 dark:bg-neutral-900">
                            <button
                              type="button"
                              aria-label={`Kurangi ${product.name}`}
                              onClick={() => updateQuantity(product.id, -1)}
                              className="px-3 py-1 text-stone-600 dark:text-neutral-400 transition hover:text-amber-600 dark:hover:text-amber-400"
                            >
                              -
                            </button>
                            <span className="min-w-8 text-center font-medium text-stone-800 dark:text-neutral-200 text-xs">{quantity}</span>
                            <button
                              type="button"
                              aria-label={`Tambah ${product.name}`}
                              onClick={() => updateQuantity(product.id, 1)}
                              className="px-3 py-1 text-stone-600 dark:text-neutral-400 transition hover:text-amber-600 dark:hover:text-amber-400"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="text-[10px] uppercase tracking-[0.16em] text-stone-400 hover:text-rose-500 transition-colors"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <footer className="space-y-4 border-t border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-[#0e0e11] px-6 py-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone-600 dark:text-neutral-400">Subtotal Produk</span>
                  <strong className="font-serif text-2xl text-stone-900 dark:text-white font-medium">{formatPrice(totalPrice)}</strong>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-neutral-500 leading-tight">
                  Pengiriman diasuransikan dengan garansi keaslian 100% dari lab artisan TWINCE.
                </p>
                <button
                  type="button"
                  onClick={handleProceedToShipping}
                  className="w-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 font-bold uppercase tracking-[0.18em] text-xs py-4 rounded-full transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  Lanjut ke Checkout <i className="fa-solid fa-arrow-right text-xs" />
                </button>
              </footer>
            )}
          </>
        )}

        {/* View 2: Hybrid Checkout Form */}
        {view === 'checkout' && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <button
                type="button"
                onClick={() => { setView('cart'); setCheckoutError(''); }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-neutral-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                <i className="fa-solid fa-arrow-left text-[11px]" />
                Kembali ke Keranjang
              </button>

              {/* Method Selector Tabs */}
              <div className="bg-stone-100 dark:bg-neutral-900 p-1 rounded-2xl flex gap-1 border border-stone-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setCheckoutMethod('instant')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    checkoutMethod === 'instant'
                      ? 'bg-white dark:bg-neutral-800 text-stone-900 dark:text-white shadow-sm border border-stone-200 dark:border-neutral-700'
                      : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <i className="fa-solid fa-bolt-lightning text-amber-500 text-xs" />
                  Bayar Instan (QRIS/VA)
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutMethod('whatsapp')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    checkoutMethod === 'whatsapp'
                      ? 'bg-white dark:bg-neutral-800 text-stone-900 dark:text-white shadow-sm border border-stone-200 dark:border-neutral-700'
                      : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <i className="fa-brands fa-whatsapp text-emerald-500 text-sm" />
                  WhatsApp Concierge
                </button>
              </div>

              {/* Order Amount Summary */}
              <div className="rounded-xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900/60 p-3.5 flex items-center justify-between text-xs">
                <span className="text-stone-600 dark:text-neutral-400">Total Tagihan ({totalItems} Item)</span>
                <span className="font-serif text-base font-bold text-amber-600 dark:text-amber-400">{formatPrice(totalPrice)}</span>
              </div>

              {/* Instant Payment Sub-options */}
              {checkoutMethod === 'instant' && (
                <div className="space-y-2">
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400">
                    Pilih Kanal Pembayaran
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentOption('qris')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                        paymentOption === 'qris'
                          ? 'border-amber-500 bg-amber-500/10 dark:border-amber-400 dark:bg-amber-400/10'
                          : 'border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'
                      }`}
                    >
                      <i className="fa-solid fa-qrcode text-base text-stone-800 dark:text-white" />
                      <span className="text-[10px] font-bold">QRIS Instant</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentOption('bca')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                        paymentOption === 'bca'
                          ? 'border-amber-500 bg-amber-500/10 dark:border-amber-400 dark:bg-amber-400/10'
                          : 'border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'
                      }`}
                    >
                      <i className="fa-solid fa-building-columns text-base text-stone-800 dark:text-white" />
                      <span className="text-[10px] font-bold">BCA VA</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentOption('mandiri')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                        paymentOption === 'mandiri'
                          ? 'border-amber-500 bg-amber-500/10 dark:border-amber-400 dark:bg-amber-400/10'
                          : 'border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'
                      }`}
                    >
                      <i className="fa-solid fa-money-bill-transfer text-base text-stone-800 dark:text-white" />
                      <span className="text-[10px] font-bold">Mandiri VA</span>
                    </button>
                  </div>
                </div>
              )}

              {checkoutError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-300">
                  {checkoutError}
                </div>
              )}

              {/* Shipping Form Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Nama Lengkap <span className="text-amber-600 dark:text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    maxLength={60}
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Contoh: Alexandra Devian"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900 text-xs text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    No. WhatsApp Aktif <span className="text-amber-600 dark:text-amber-400">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    maxLength={20}
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900 text-xs text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Alamat Lengkap Pengiriman <span className="text-amber-600 dark:text-amber-400">*</span>
                  </label>
                  <textarea
                    name="address"
                    maxLength={170}
                    required
                    rows={2}
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Nama jalan, nomor rumah/gedung, RT/RW, kelurahan, kecamatan"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900 text-xs text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Kota & Kode Pos <span className="text-amber-600 dark:text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="cityPostal"
                    maxLength={80}
                    required
                    value={formData.cityPostal}
                    onChange={handleInputChange}
                    placeholder="Contoh: Jakarta Selatan, 12950"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900 text-xs text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors"
                  />
                </div>
              </div>
            </div>

            <footer className="space-y-3 border-t border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-[#0e0e11] px-6 py-5">
              <button
                type="submit"
                disabled={isCheckingOut}
                className="w-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 font-bold uppercase tracking-[0.16em] text-xs py-4 rounded-full transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isCheckingOut ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin text-xs" />
                    Memproses Pesanan...
                  </>
                ) : checkoutMethod === 'instant' ? (
                  <>
                    <i className="fa-solid fa-lock text-xs" />
                    Konfirmasi Pembayaran Instan ({formatPrice(totalPrice)})
                  </>
                ) : (
                  <>
                    <i className="fa-brands fa-whatsapp text-sm" />
                    Order via WhatsApp Concierge
                  </>
                )}
              </button>
            </footer>
          </form>
        )}

        {/* View 3: Order Success View / Payment Voucher */}
        {view === 'success' && (
          <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-xl mx-auto shadow-md">
                <i className="fa-solid fa-check" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-bold block">
                Pesanan Terdaftar Resmi
              </span>
              <h3 className="font-serif text-2xl text-stone-900 dark:text-white font-medium">
                {checkoutMethod === 'instant' ? 'Instruksi Pembayaran' : 'Pesanan Telah Diteruskan'}
              </h3>
              <p className="text-xs text-stone-600 dark:text-neutral-400">
                Nomor Pesanan: <strong className="font-mono text-stone-900 dark:text-white">ORD-{lastOrderId}</strong>
              </p>
            </div>

            {/* Instant Payment Details Voucher */}
            {checkoutMethod === 'instant' && (
              <div className="bg-stone-50 dark:bg-neutral-900/90 rounded-2xl p-5 border border-stone-200 dark:border-neutral-800 space-y-4 text-xs">
                <p role="note" className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-center font-semibold text-red-700 dark:text-red-300">
                  Pembayaran ini masih simulasi. QRIS dan nomor VA di bawah hanya contoh, jangan ditransfer.
                </p>
                {paymentOption === 'qris' ? (
                  <div className="text-center space-y-3">
                    <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200 block">
                      Scan QRIS Menggunakan M-Banking / e-Wallet
                    </span>
                    {/* Simulated SVG QRIS barcode */}
                    <div className="bg-white p-4 rounded-xl border border-stone-200 dark:border-neutral-700 inline-block shadow-sm">
                      <svg className="w-40 h-40 mx-auto" viewBox="0 0 100 100" fill="none">
                        <rect width="100" height="100" fill="white" />
                        <rect x="10" y="10" width="25" height="25" fill="#18181b" />
                        <rect x="15" y="15" width="15" height="15" fill="white" />
                        <rect x="18" y="18" width="9" height="9" fill="#18181b" />
                        <rect x="65" y="10" width="25" height="25" fill="#18181b" />
                        <rect x="70" y="15" width="15" height="15" fill="white" />
                        <rect x="73" y="18" width="9" height="9" fill="#18181b" />
                        <rect x="10" y="65" width="25" height="25" fill="#18181b" />
                        <rect x="15" y="70" width="15" height="15" fill="white" />
                        <rect x="18" y="73" width="9" height="9" fill="#18181b" />
                        <rect x="42" y="15" width="16" height="6" fill="#18181b" />
                        <rect x="42" y="27" width="8" height="8" fill="#18181b" />
                        <rect x="40" y="40" width="20" height="20" fill="#d97706" rx="3" />
                        <text x="50" y="53" fill="white" fontSize="7" fontWeight="bold" textAnchor="middle">TWINCE</text>
                        <rect x="68" y="42" width="6" height="14" fill="#18181b" />
                        <rect x="78" y="48" width="12" height="6" fill="#18181b" />
                        <rect x="42" y="68" width="8" height="18" fill="#18181b" />
                        <rect x="55" y="75" width="20" height="6" fill="#18181b" />
                        <rect x="65" y="68" width="20" height="5" fill="#18181b" />
                      </svg>
                      <span className="text-[9px] text-stone-400 font-mono block mt-1">NMID: ID1020261984029</span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                      Mendukung BCA, Mandiri, BRI, BNI, GoPay, OVO, ShopeePay, Dana.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200 block">
                      Transfer ke {paymentOption === 'bca' ? 'BCA Virtual Account' : 'Mandiri Virtual Account'}
                    </span>
                    <div className="p-3 bg-white dark:bg-neutral-950 rounded-xl border border-stone-200 dark:border-neutral-700 flex justify-between items-center">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-stone-400 block">Nomor Virtual Account</span>
                        <span className="font-mono text-base font-bold text-amber-600 dark:text-amber-400">
                          {paymentOption === 'bca' ? '8801928492019283' : '8920194820194821'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(paymentOption === 'bca' ? '8801928492019283' : '8920194820194821', 'va')}
                        className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-neutral-800 hover:bg-amber-500 hover:text-black transition text-xs font-semibold"
                      >
                        {copiedField === 'va' ? 'Tersalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-3 bg-white dark:bg-neutral-950 rounded-xl border border-stone-200 dark:border-neutral-700 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-stone-400 block">Total Pembayaran Tepat</span>
                    <span className="font-serif text-sm font-bold text-stone-900 dark:text-white">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(String(totalPrice), 'nominal')}
                    className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-neutral-800 hover:bg-amber-500 hover:text-black transition text-xs font-semibold"
                  >
                    {copiedField === 'nominal' ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenTracking?.(`ORD-${lastOrderId}`);
                }}
                className="w-full py-3.5 rounded-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 text-neutral-950 font-bold uppercase tracking-[0.16em] text-xs transition shadow-md flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-truck-fast" /> Lacak Status Pesanan Ini
              </button>

              <a
                href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo TWINCE, saya telah membuat pesanan ORD-${lastOrderId}. Mohon konfirmasi pembayaran & proses pengiriman.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-full border border-stone-300 dark:border-neutral-700 hover:border-emerald-500 text-stone-700 dark:text-stone-300 hover:text-emerald-600 font-semibold uppercase tracking-[0.14em] text-xs transition flex items-center justify-center gap-2"
              >
                <i className="fa-brands fa-whatsapp text-emerald-500" /> Konfirmasi ke Concierge WhatsApp
              </a>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
