'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';

type ProductDetailModalProps = {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart?: (product: Product) => void;
};

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onAddToCart
}: ProductDetailModalProps) {
  const { addToCart, setIsCartOpen } = useCart();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const currentStock = product.stockQuantity ?? product.stock ?? 10;
  const isAvailable = currentStock > 0;
  const displayImage = product.imageUrl || product.image || '';

  const handleAdd = () => {
    if (!product || !isAvailable) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setIsCartOpen(true);
    onAddToCart?.(product);
    onClose();
  };

  const handleWhatsAppOrder = () => {
    const total = product.price * quantity;
    const msg = [
      `Halo Concierge TWINCE, saya ingin memesan langsung:`,
      `Produk: ${product.name} (${product.concentration || 'Extrait de Parfum'})`,
      `Jumlah: ${quantity} botol (50ml)`,
      `Total: Rp ${total.toLocaleString('id-ID')}`,
      ``,
      `Mohon dibantu konfirmasi ketersediaan dan format pengiriman.`
    ].join('\n');
    window.open(`https://wa.me/6282123354047?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 backdrop-blur-md bg-black/60 transition-opacity duration-300 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-stone-900 dark:text-stone-100 shadow-2xl transition-all duration-300">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 dark:bg-neutral-900 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
        >
          <i className="fa-solid fa-xmark text-lg" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 p-6 sm:p-8 md:p-10">
          {/* Kolom Gambar & Visual Olfactive */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 shadow-md">
              <img
                src={displayImage}
                alt={product.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
              />
              <span className="absolute top-4 left-4 bg-white/90 dark:bg-neutral-950/85 backdrop-blur-md border border-stone-200 dark:border-neutral-700/60 px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-amber-600 dark:text-amber-400 shadow-sm">
                {product.scentType || 'Signature'}
              </span>
            </div>

            {/* Olfactive Pyramid Box */}
            <div className="rounded-2xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900/60 p-4 space-y-2.5">
              <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-600 dark:text-amber-400">
                Piramida Keharuman (Notes)
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 w-14 shrink-0">Top</span>
                  <span className="text-stone-800 dark:text-stone-200">{product.aromaPyramid?.top || product.topNotes || '-'}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 w-14 shrink-0">Heart</span>
                  <span className="text-stone-800 dark:text-stone-200">{product.aromaPyramid?.heart || product.heartNotes || '-'}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 w-14 shrink-0">Base</span>
                  <span className="text-stone-800 dark:text-stone-200">{product.aromaPyramid?.base || product.baseNotes || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Detail Informasi & Action */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-bold">
                  {product.concentration || 'Extrait de Parfum'} · 50ml / 1.7 FL. OZ.
                </span>
                <span className="flex items-center gap-1.5 text-xs text-amber-500 dark:text-amber-400 font-semibold">
                  <i className="fa-solid fa-star text-sm" />
                  <span>{product.rating || '4.9'} / 5.0</span>
                </span>
              </div>

              <h2 id="product-detail-title" className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-white font-medium">
                {product.name}
              </h2>

              <p className="font-serif text-2xl text-amber-600 dark:text-amber-400 font-semibold">
                Rp {product.price.toLocaleString('id-ID')}
              </p>

              <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed font-light">
                {product.desc || `${product.name} Extrait de Parfum merupakan karya seni olfactive eksklusif dari TWINCE, diformulasikan dengan konsentrasi konsentrat murni di atas 30% untuk daya sebar dan ketahanan yang luar biasa.`}
              </p>

              {/* Performance Badges */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900/60 p-3">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-1">
                    <i className="fa-regular fa-clock" />
                    <span>Ketahanan</span>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300">12+ Jam (Extrait)</p>
                </div>
                <div className="rounded-xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900/60 p-3">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-semibold mb-1">
                    <i className="fa-solid fa-wind" />
                    <span>Sillage / Proyeksi</span>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300">Moderate to Heavy</p>
                </div>
              </div>

              {/* Stock status */}
              <div className="flex items-center gap-2 text-xs">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                <span className="text-stone-600 dark:text-stone-400">
                  {isAvailable ? `Tersedia (${currentStock} unit di galeri TWINCE)` : 'Stok sedang habis'}
                </span>
              </div>
            </div>

            {/* Quantity Selector & Order Buttons */}
            <div className="space-y-4 pt-4 border-t border-stone-200 dark:border-neutral-800">
              <div className="flex items-center gap-4">
                <span className="text-xs uppercase tracking-wider font-semibold text-stone-600 dark:text-stone-400">Kuantitas:</span>
                <div className="flex items-center border border-stone-300 dark:border-neutral-700 rounded-full overflow-hidden bg-stone-50 dark:bg-neutral-900">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || !isAvailable}
                    className="px-3.5 py-1.5 text-stone-600 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 disabled:opacity-30 transition-colors"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-xs font-bold text-stone-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                    disabled={quantity >= currentStock || !isAvailable}
                    className="px-3.5 py-1.5 text-stone-600 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 disabled:opacity-30 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!isAvailable}
                  className="w-full py-3.5 px-6 rounded-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 font-bold uppercase tracking-[0.14em] text-xs transition-all duration-300 ease-in-out active:scale-[0.98] shadow-md disabled:cursor-not-allowed disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-bag-shopping" />
                  + Tambah ke Bag
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  disabled={!isAvailable}
                  className="w-full py-3.5 px-6 rounded-full border border-stone-300 dark:border-neutral-700 hover:border-amber-500 dark:hover:border-amber-400 text-stone-800 dark:text-stone-200 hover:text-amber-600 dark:hover:text-white bg-transparent text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-300 ease-in-out active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <i className="fa-brands fa-whatsapp text-emerald-500 text-base" />
                  Order via WhatsApp
                </button>
              </div>

              <div className="flex items-center justify-center gap-6 pt-2 text-[11px] text-stone-500 dark:text-stone-400">
                <span className="flex items-center gap-1.5"><i className="fa-solid fa-shield-check text-amber-600 dark:text-amber-400" /> 100% Original</span>
                <span className="flex items-center gap-1.5"><i className="fa-solid fa-rotate-left text-amber-600 dark:text-amber-400" /> Garansi Retur 7 Hari</span>
                <span className="flex items-center gap-1.5"><i className="fa-solid fa-truck text-amber-600 dark:text-amber-400" /> Pengiriman Seluruh Indonesia</span>
              </div>

              <div className="pt-2 text-center border-t border-stone-200/60 dark:border-neutral-800/60">
                <Link
                  href={`/koleksi/${product.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors py-1 group"
                >
                  <span>Buka Halaman Spesifikasi Lengkap & Review</span>
                  <i className="fa-solid fa-arrow-right text-[10px] transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

