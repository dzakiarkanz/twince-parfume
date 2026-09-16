'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';

type SearchModalProps = {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
};

const POPULAR_TAGS = ['Vanilla', 'Bergamot', 'Rose', 'Oud', 'Santal', 'Matcha', 'Fresh', 'Woody', 'Gourmand'];

export default function SearchModal({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  onAddToCart
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const inputRef = useRef<HTMLInputElement>(null);
  const { addToCart, setIsCartOpen } = useCart();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
      setActiveCategory('Semua');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      const matchCategory =
        activeCategory === 'Semua' ||
        (item.scentType || '').toLowerCase() === activeCategory.toLowerCase();

      if (!matchCategory) return false;
      if (!q) return true;

      const searchable = [
        item.name,
        item.scentType,
        item.notes,
        item.desc,
        item.topNotes,
        item.heartNotes,
        item.baseNotes,
        item.aromaPyramid?.top,
        item.aromaPyramid?.heart,
        item.aromaPyramid?.base
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(q);
    });
  }, [products, query, activeCategory]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-start justify-center pt-16 sm:pt-24 p-4 backdrop-blur-md bg-black/60 transition-opacity duration-300 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-3xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-stone-900 dark:text-stone-100 shadow-2xl transition-all duration-300 max-h-[85vh] flex flex-col">
        {/* Search Header */}
        <div className="p-6 sm:p-8 border-b border-stone-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <span id="search-modal-title" className="text-[11px] uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-bold">
              Pencarian Koleksi TWINCE
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian"
              className="text-stone-400 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors text-xl"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>

          <div className="relative flex items-center">
            <i className="fa-solid fa-magnifying-glass absolute left-4 text-stone-400 dark:text-neutral-500 text-lg pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama parfum, aroma (vanilla, oud, rose, bergamot...)"
              className="w-full pl-12 pr-12 py-3.5 rounded-full border border-stone-300 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-900/80 text-sm text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-4 text-stone-400 hover:text-stone-700 dark:hover:text-white"
                aria-label="Hapus kata kunci"
              >
                <i className="fa-solid fa-circle-xmark text-sm" />
              </button>
            )}
          </div>

          {/* Category Filters and Quick Tags */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-400 dark:text-neutral-500 mr-1">Kategori:</span>
            {['Semua', 'Woody', 'Fresh', 'Floral', 'Gourmand'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-amber-500 dark:bg-amber-400 text-neutral-950 font-bold shadow-sm'
                    : 'bg-stone-100 dark:bg-neutral-900 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-neutral-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quick keyword tags */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-stone-500 dark:text-neutral-400">
            <span className="font-semibold text-stone-400 dark:text-neutral-500">Populer:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(tag)}
                className="px-2.5 py-0.5 rounded-full border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-neutral-400 mb-2">
            <span>Ditemukan <strong>{filteredProducts.length}</strong> varian parfum</span>
            {query && <span>Filter kata kunci: &quot;{query}&quot;</span>}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <i className="fa-solid fa-magnifying-glass text-3xl text-stone-300 dark:text-neutral-700" />
              <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                Tidak ada varian parfum yang cocok dengan &quot;{query}&quot;
              </p>
              <p className="text-xs text-stone-500 dark:text-neutral-500 max-w-sm mx-auto">
                Coba gunakan kata kunci lain seperti &quot;woody&quot;, &quot;vanilla&quot;, &quot;citrus&quot;, atau &quot;rose&quot;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('Semua');
                }}
                className="mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredProducts.map((product) => {
                const img = product.imageUrl || product.image || '';
                const currentStock = product.stockQuantity ?? product.stock ?? 10;
                const isAvailable = currentStock > 0;

                return (
                  <div
                    key={product.id}
                    className="flex gap-4 p-4 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-stone-50/70 dark:bg-neutral-900/40 hover:border-amber-500/60 dark:hover:border-amber-400/40 transition-all duration-300 group"
                  >
                    <div
                      className="w-20 h-24 rounded-xl overflow-hidden bg-stone-200 dark:bg-neutral-800 shrink-0 cursor-pointer"
                      onClick={() => {
                        onSelectProduct?.(product);
                        onClose();
                      }}
                    >
                      <img
                        src={img}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400">
                            {product.scentType || 'Signature'}
                          </span>
                          <span className="text-[11px] text-amber-500 dark:text-amber-400 flex items-center gap-1">
                            <i className="fa-solid fa-star text-[9px]" />
                            {product.rating || '4.9'}
                          </span>
                        </div>
                        <h4
                          onClick={() => {
                            onSelectProduct?.(product);
                            onClose();
                          }}
                          className="font-serif text-base text-stone-900 dark:text-white font-medium truncate cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                        >
                          {product.name}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-neutral-400 line-clamp-1 italic">
                          {product.notes || [product.topNotes, product.heartNotes, product.baseNotes].filter(Boolean).join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200 dark:border-neutral-800/80">
                        <span className="font-serif text-sm font-semibold text-stone-900 dark:text-white">
                          Rp {product.price.toLocaleString('id-ID')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAvailable) return;
                            addToCart(product);
                            setIsCartOpen(true);
                            onAddToCart?.(product);
                            onClose();
                          }}
                          disabled={!isAvailable}
                          className="px-3 py-1.5 rounded-full bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-40"
                        >
                          {isAvailable ? '+ Bag' : 'Habis'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

