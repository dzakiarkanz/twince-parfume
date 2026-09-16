'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '../../types/product';
import { useCart } from '../../context/CartContext';
import CartDrawer from '../../components/CartDrawer';
import OrderTrackingModal from '../../components/OrderTrackingModal';
import ThemeToggle from '../../components/ThemeToggle';

type ProductDetailClientProps = {
  product: Product;
  relatedProducts: Product[];
};

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const { addToCart, setIsCartOpen, totalItems } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState('');

  const displayImage = product.imageUrl || product.image || '';
  const formattedPrice = `Rp ${product.price.toLocaleString('id-ID')}`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    showToast(`${quantity}x ${product.name} ditambahkan ke keranjang.`);
    setIsCartOpen(true);
  };

  const handleDirectBuy = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setIsCartOpen(true);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const splMetrics = [
    { title: 'Longevity (Daya Tahan)', value: '10 – 14 Jam', rating: '9.8 / 10', icon: 'fa-clock', note: 'Konsentrasi minyak wangi di atas 30%' },
    { title: 'Sillage (Jejak Aroma)', value: 'Radiasi Kuat & Halus', rating: '9.5 / 10', icon: 'fa-wind', note: 'Meninggalkan jejak elegan di ruangan' },
    { title: 'Projection (Pancaran)', value: '1.5 – 2.5 Meter', rating: '9.6 / 10', icon: 'fa-bullseye', note: 'Tercium nyata tanpa menyengat hidung' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-stone-900 dark:text-stone-100 transition-colors duration-300">
      {/* Sticky Header Nav */}
      <nav className="sticky top-0 z-40 backdrop-blur-md bg-white/90 dark:bg-neutral-950/90 border-b border-stone-200 dark:border-neutral-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex flex-col items-start transition-opacity hover:opacity-80">
            <span className="font-serif text-2xl tracking-[0.25em] text-stone-900 dark:text-stone-100 font-bold">TWINCE</span>
            <span className="text-[8px] tracking-[0.5em] text-amber-600 dark:text-amber-400 uppercase font-semibold">Extrait De Parfum</span>
          </Link>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <button
              type="button"
              onClick={() => setIsTrackingOpen(true)}
              className="text-xs uppercase tracking-wider font-semibold text-stone-600 hover:text-amber-600 dark:text-stone-400 dark:hover:text-amber-400 hidden sm:flex items-center gap-1.5 transition"
            >
              <i className="fa-solid fa-truck-fast text-amber-500" />
              Lacak Pesanan
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Buka keranjang"
              className="relative p-2.5 rounded-full border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-stone-700 dark:text-stone-200 hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 transition shadow-sm"
            >
              <i className="fa-solid fa-bag-shopping text-base" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-neutral-950 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-xs text-stone-500 dark:text-stone-400 mb-8 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-amber-600 dark:hover:text-amber-400 transition">Beranda</Link>
          <span className="text-stone-400">/</span>
          <Link href="/#koleksi" className="hover:text-amber-600 dark:hover:text-amber-400 transition">Koleksi Signature</Link>
          <span className="text-stone-400">/</span>
          <span className="text-stone-800 dark:text-stone-200 font-semibold">{product.name}</span>
        </nav>

        {/* Product Showcase Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Gallery Column (lg:col-span-6) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl group">
              <img
                src={displayImage}
                alt={product.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                loading="eager"
              />
              <div className="absolute top-5 left-5 flex gap-2">
                <span className="bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md border border-stone-200 dark:border-neutral-700 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-[0.2em] uppercase text-amber-600 dark:text-amber-400 shadow-md">
                  {product.scentType || 'Signature'}
                </span>
                <span className="bg-stone-900/80 dark:bg-black/80 backdrop-blur-md border border-stone-700 text-white px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider">
                  Extrait de Parfum
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 px-2">
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-gem text-amber-500" /> 100% Botol Kaca Kristal Tebal Asli
              </span>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-amber-400 transition"
              >
                <i className="fa-solid fa-share-nodes" />
                {copiedLink ? 'Tautan Tersalin!' : 'Bagikan Produk'}
              </button>
            </div>
          </div>

          {/* Product Description & Buying Controls (lg:col-span-6) */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.28em] text-amber-600 dark:text-amber-400 font-bold">
                  SKU: {product.sku || `TW-${product.id}`}
                </span>
                <div className="flex items-center text-amber-500 text-xs gap-1">
                  <i className="fa-solid fa-star" />
                  <span className="font-bold text-stone-900 dark:text-white ml-0.5">{product.rating || 4.9}</span>
                  <span className="text-stone-400 dark:text-stone-500">(Verified Buyer Reviews)</span>
                </div>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-stone-900 dark:text-white font-normal leading-tight">
                {product.name}
              </h1>

              <p className="font-serif text-2xl sm:text-3xl text-amber-600 dark:text-amber-400 font-bold">
                {formattedPrice}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Isi Bersih: 50ml / 1.7 fl.oz. · Termasuk boks luxury hardbox & amplop kurasi wewangian.
              </p>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light leading-relaxed">
              {product.desc}
            </p>

            {/* Olfactive Pyramid Breakdown */}
            <div className="space-y-4 pt-4 border-t border-stone-200 dark:border-neutral-800">
              <span className="text-xs uppercase tracking-[0.24em] font-bold text-stone-900 dark:text-stone-100 block">
                Piramida Aroma Eksklusif
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold block mb-1">
                    Top Notes
                  </span>
                  <p className="text-xs text-stone-800 dark:text-stone-200 font-medium">
                    {product.aromaPyramid?.top || 'Fresh Citrus, Spices'}
                  </p>
                  <span className="text-[10px] text-stone-400 block mt-1">Kesan pertama (0-30 mnt)</span>
                </div>
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold block mb-1">
                    Heart Notes
                  </span>
                  <p className="text-xs text-stone-800 dark:text-stone-200 font-medium">
                    {product.aromaPyramid?.heart || 'Florals, Woods'}
                  </p>
                  <span className="text-[10px] text-stone-400 block mt-1">Karakter utama (2-6 jam)</span>
                </div>
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm">
                  <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold block mb-1">
                    Base Notes
                  </span>
                  <p className="text-xs text-stone-800 dark:text-stone-200 font-medium">
                    {product.aromaPyramid?.base || 'Amber, Musk, Woods'}
                  </p>
                  <span className="text-[10px] text-stone-400 block mt-1">Daya tahan akhir (6-14 jam)</span>
                </div>
              </div>
            </div>

            {/* SPL Performance Meters */}
            <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-neutral-800">
              <span className="text-xs uppercase tracking-[0.24em] font-bold text-stone-900 dark:text-stone-100 block">
                Metrik Performa Parfum (SPL)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {splMetrics.map((m) => (
                  <div key={m.title} className="p-4 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-stone-100/60 dark:bg-neutral-900/40">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold text-stone-800 dark:text-stone-200">{m.title}</span>
                      <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400">{m.rating}</span>
                    </div>
                    <p className="text-xs font-bold text-stone-900 dark:text-white">{m.value}</p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-1">{m.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Buying & Cart Actions */}
            <div className="space-y-4 pt-6 border-t border-stone-200 dark:border-neutral-800">
              <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                {/* Quantity selector */}
                <div className="flex items-center border border-stone-300 dark:border-neutral-700 rounded-full bg-white dark:bg-neutral-900 px-4 py-2.5 justify-between sm:justify-start gap-4">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="text-stone-500 hover:text-amber-600 text-lg transition"
                    aria-label="Kurangi jumlah"
                  >
                    -
                  </button>
                  <span className="font-semibold text-sm min-w-8 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="text-stone-500 hover:text-amber-600 text-lg transition"
                    aria-label="Tambah jumlah"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 py-4 px-8 rounded-full border border-stone-800 dark:border-white/20 hover:border-amber-500 text-stone-900 dark:text-white hover:text-amber-600 font-bold uppercase tracking-[0.16em] text-xs transition shadow-sm flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-bag-shopping" />
                  Tambah ke Keranjang
                </button>
              </div>

              {/* Direct Instant Buy button */}
              <button
                type="button"
                onClick={handleDirectBuy}
                className="w-full py-4 px-8 rounded-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 text-neutral-950 font-bold uppercase tracking-[0.18em] text-xs transition shadow-lg shadow-amber-500/20 active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-bolt-lightning" />
                Beli Sekarang (Instan Checkout)
              </button>

              <a
                href={`https://wa.me/6282123354047?text=${encodeURIComponent(`Halo Concierge TWINCE, saya tertarik dengan parfum ${product.name} (50ml). Bisakah saya berkonsultasi mengenai karakternya?`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-6 rounded-full border border-emerald-500/40 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold uppercase tracking-[0.14em] text-xs transition flex items-center justify-center gap-2"
              >
                <i className="fa-brands fa-whatsapp text-sm" />
                Konsultasi via WhatsApp Concierge
              </a>
            </div>
          </div>
        </div>

        {/* Related Products Recommendations */}
        <section className="mt-24 pt-16 border-t border-stone-200 dark:border-neutral-800">
          <div className="space-y-2 mb-10 text-center sm:text-left">
            <span className="text-xs uppercase tracking-[0.24em] font-bold text-amber-600 dark:text-amber-400">
              Koleksi Pelengkap
            </span>
            <h2 className="font-serif text-3xl text-stone-900 dark:text-white font-light">
              Eksplorasi Varian Lainnya
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                href={`/koleksi/${rel.slug}`}
                className="group block rounded-3xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 dark:bg-neutral-800">
                  <img
                    src={rel.imageUrl || rel.image}
                    alt={rel.name}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 bg-white/90 dark:bg-neutral-950/85 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    {rel.scentType}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-serif text-lg font-medium text-stone-900 dark:text-white group-hover:text-amber-600 transition">
                    {rel.name}
                  </h3>
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                    Rp {rel.price.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed">
                    {rel.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Cart Drawer */}
      <CartDrawer onOpenTracking={(id) => { setTrackingOrderId(id); setIsTrackingOpen(true); }} />

      {/* Order Tracking Modal */}
      <OrderTrackingModal
        isOpen={isTrackingOpen}
        initialOrderId={trackingOrderId}
        onClose={() => setIsTrackingOpen(false)}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 dark:bg-white text-white dark:text-neutral-950 px-5 py-3 rounded-full text-xs font-semibold shadow-2xl animate-fade-in flex items-center gap-2">
          <i className="fa-solid fa-circle-check text-emerald-400 dark:text-emerald-600" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}

