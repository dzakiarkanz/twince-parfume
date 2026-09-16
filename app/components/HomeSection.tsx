'use client';

import ThemeToggle from './ThemeToggle';
import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '../types/product';
import { useCart } from '../context/CartContext';

// --- DEFINISI TYPE DATA (PROPS INTERFACE) ---
type NavBarProps = {
  cartCount: number;
  onSearchClick: () => void;
  onLoginClick: () => void;
  onCartClick: () => void;
  onMobileMenuToggle?: () => void;
  onTrackingClick?: () => void;
};

type CollectionSectionProps = {
  products: Product[];
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView?: (product: Product) => void;
};

type QuizSectionProps = {
  answers: { step1: string; step2: string; step3: string };
  recommendedProduct: Product;
  onSelectOption: (step: 1 | 2 | 3, answer: string) => void;
  onRestartQuiz: () => void;
  onAddToCart: (productId: string) => void;
  onOrderWhatsApp: (product: Product) => void;
  onOpenQuiz: () => void;
};

type HeroSectionProps = {
  onOpenQuiz: () => void;
};

export function ToastContainer() {
  return <div id="toast-container" className="fixed top-5 right-5 z-50 flex max-w-sm w-full flex-col gap-3 pointer-events-none px-4" aria-live="polite" aria-atomic="true" />;
}

// 1. NAVBAR (Sekarang menggunakan Looping Menu & Animasi Garis Bawah Premium dari Tengah)
export function NavBar({ cartCount, onSearchClick, onLoginClick, onCartClick, onMobileMenuToggle, onTrackingClick }: NavBarProps) {
  // Array menu navigasi agar tidak perlu menulis kode link berulang-ulang
  const menuItems = [
    { name: 'Koleksi', href: '#koleksi' },
    { name: 'Filosofi', href: '#filosofi' },
    { name: 'Scent Finder', href: '#scent-finder' },
    { name: 'Tentang', href: '#tentang' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/85 dark:bg-neutral-950/85 border-b border-stone-200/80 dark:border-neutral-800/90 shadow-sm dark:shadow-none transition-all duration-300 ease-in-out">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <a href="#top" className="flex flex-col items-center transition-all duration-300 ease-in-out hover:opacity-85" aria-label="TWINCE home">
          <span className="font-serif text-2xl tracking-[0.25em] text-stone-900 dark:text-stone-100 font-bold transition-colors">TWINCE</span>
          <span className="text-[8px] tracking-[0.5em] text-amber-600 dark:text-amber-400/90 uppercase font-semibold">Extrait De Parfum</span>
        </a>

        {/* --- TOMBOL NAVIGASI DENGAN MOTIF GARIS BEKERJA DARI TENGAH --- */}
        <div className="hidden md:flex items-center space-x-10 text-xs tracking-[0.2em] uppercase font-semibold">
          {menuItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="nav-link text-stone-700 hover:text-amber-600 dark:text-stone-300 dark:hover:text-amber-300 relative py-1 focus:outline-none transition-all duration-300 after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-[1.5px] after:bottom-0 after:left-0 after:bg-amber-500 dark:after:bg-amber-400 after:origin-center after:transition-transform after:duration-300 hover:after:scale-x-100 hover:drop-shadow-[0_0_12px_rgba(251,191,36,0.5)] focus-visible:text-amber-600 dark:focus-visible:text-amber-300 focus-visible:after:scale-x-100"
            >
              {item.name}
            </a>
          ))}
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 text-stone-900 dark:text-stone-100">
          <button
            onClick={onTrackingClick}
            aria-label="Lacak status pesanan"
            title="Lacak Status Pesanan"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase border border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/5 hover:bg-amber-500/15 dark:hover:bg-amber-400/10 transition-colors"
            type="button"
          >
            <i className="fa-solid fa-truck-fast text-xs" />
            <span>Lacak Pesanan</span>
          </button>

          <button onClick={onLoginClick} id="login-btn" aria-label="Open login" className="nav-icon-btn nav-login-btn text-stone-700 hover:text-amber-600 dark:text-stone-200 dark:hover:text-amber-300" type="button">
            <i className="fa-solid fa-user-large text-[15px]" />
          </button>

          <button onClick={onSearchClick} id="search-btn" aria-label="Search perfumes" className="nav-icon-btn text-stone-700 hover:text-amber-600 dark:text-stone-200 dark:hover:text-amber-300" type="button">
            <i className="fa-solid fa-magnifying-glass text-lg" />
          </button>

          <button onClick={onCartClick} id="cart-btn" aria-label="Open cart" className="nav-icon-btn nav-cart-btn relative text-stone-700 hover:text-amber-600 dark:text-stone-200 dark:hover:text-amber-300" type="button">
            <i className="fa-solid fa-bag-shopping text-xl" />
            <span id="cart-badge" className={`absolute -top-2 -right-2 bg-amber-500 dark:bg-amber-400 text-white dark:text-neutral-950 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center transition-transform duration-300 ${cartCount > 0 ? 'scale-100' : 'scale-0'}`}>{cartCount}</span>
          </button>

          <ThemeToggle />

          <button
            onClick={onMobileMenuToggle}
            id="mobile-menu-btn"
            aria-label="Open navigation menu"
            className="md:hidden text-stone-700 hover:text-amber-600 dark:text-stone-200 dark:hover:text-amber-300 transition-all duration-300 ease-in-out hover:-translate-y-0.5 focus:outline-none"
            type="button"
          >
            <i className="fa-solid fa-bars-staggered text-xl" />
          </button>
        </div>
      </div>
    </nav>
  );
}

type MobileMenuProps = {
  isOpen?: boolean;
  onClose?: () => void;
  onTrackingClick?: () => void;
};

export function MobileMenu({ isOpen = false, onClose, onTrackingClick }: MobileMenuProps) {
  if (!isOpen) return null;

  return (
    <div
      id="mobile-menu"
      className="fixed inset-0 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-l border-stone-200 dark:border-neutral-800 z-50 flex flex-col justify-between p-8 md:hidden text-stone-900 dark:text-stone-100"
      aria-hidden={!isOpen}
    >
      <div className="flex justify-between items-center">
        <span className="font-serif text-xl tracking-[0.2em] text-stone-900 dark:text-stone-100 font-bold">TWINCE</span>
        <button
          onClick={onClose}
          id="close-mobile-menu"
          aria-label="Close navigation menu"
          className="text-stone-700 hover:text-amber-600 dark:text-stone-200 dark:hover:text-amber-400 text-2xl transition-all duration-300 ease-in-out"
          type="button"
        >
          <i className="fa-solid fa-xmark" />
        </button>
      </div>
      <div className="flex flex-col space-y-6 text-lg tracking-[0.15em] uppercase font-serif py-8">
        <a
          href="#koleksi"
          onClick={onClose}
          className="mobile-link text-stone-800 dark:text-stone-200 transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-300 hover:translate-x-2"
        >
          Koleksi
        </a>
        <a
          href="#filosofi"
          onClick={onClose}
          className="mobile-link text-stone-800 dark:text-stone-200 transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-300 hover:translate-x-2"
        >
          Filosofi
        </a>
        <a
          href="#scent-finder"
          onClick={onClose}
          className="mobile-link text-stone-800 dark:text-stone-200 transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-300 hover:translate-x-2"
        >
          Scent Finder
        </a>
        <a
          href="#kebijakan"
          onClick={onClose}
          className="mobile-link text-stone-800 dark:text-stone-200 transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-300 hover:translate-x-2"
        >
          Tentang Kami
        </a>
        <button
          type="button"
          onClick={() => {
            onClose?.();
            onTrackingClick?.();
          }}
          className="mobile-link text-left text-amber-600 dark:text-amber-400 flex items-center gap-3 transition-all duration-300 ease-in-out hover:translate-x-2"
        >
          <i className="fa-solid fa-truck-fast text-sm" />
          <span>Lacak Pesanan</span>
        </button>
      </div>
      <div className="border-t border-stone-200 dark:border-neutral-800 pt-6 flex flex-col space-y-4">
        <button
          onClick={() => {
            onClose?.();
            window.location.assign('/login');
          }}
          className="w-full py-4 bg-amber-500 dark:bg-amber-400 text-neutral-950 font-bold tracking-[0.2em] text-xs uppercase rounded-full transition-all duration-300 shadow-md"
          type="button"
        >
          Member Area
        </button>
        <div className="text-center text-xs tracking-wider text-stone-400">
          &copy; 2026 TWINCE Perfumes. All rights reserved.
        </div>
      </div>
    </div>
  );
}

export function HeroSection({ onOpenQuiz }: HeroSectionProps) {
  return (
    <section id="top" className="relative min-h-[100svh] w-full overflow-hidden flex items-center justify-center pt-20 bg-stone-100 dark:bg-neutral-950 transition-colors duration-500">
      {/* Background Image fills full width edge-to-edge */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <picture>
          <source srcSet="/images/hero/hero-perfume.webp" type="image/webp" />
          <img
            src="/images/hero/hero-perfume.jpg"
            className="hero-image-motion w-full h-full object-cover object-center scale-105 transform-gpu transition-all duration-700 opacity-75 dark:opacity-75 filter brightness-[1.01] contrast-[1.06] dark:brightness-[0.72] dark:contrast-[1.15]"
            alt="Botol parfum artisanal mewah TWINCE Extrait De Parfum"
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-b from-stone-100/55 via-stone-50/25 to-stone-100/85 dark:from-neutral-950/65 dark:via-neutral-950/30 dark:to-neutral-950/85 pointer-events-none transition-colors duration-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.35)_0%,_rgba(250,250,249,0.1)_60%,_transparent_100%)] dark:bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.35)_0%,_rgba(10,10,10,0.1)_60%,_transparent_100%)] pointer-events-none" />
      </div>

      <div className="ambient-blob absolute top-1/4 left-10 w-96 h-96 bg-amber-400/20 dark:bg-amber-500/20 rounded-full blur-[120px] pointer-events-none transform-gpu transition-colors duration-500" />
      <div className="ambient-blob blob-right absolute bottom-1/4 right-10 w-[450px] h-[450px] bg-amber-500/15 dark:bg-amber-600/15 rounded-full blur-[150px] pointer-events-none transform-gpu transition-colors duration-500" />

      {/* Content strictly centered */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center py-12">
        <p className="text-xs uppercase tracking-[0.4em] text-amber-700 dark:text-amber-400 font-bold mb-6 animate-fade-in-up">
          Karya Seni Aroma yang Abadi
        </p>
        <h1 className="font-serif text-5xl md:text-8xl text-stone-900 dark:text-white font-bold leading-tight tracking-wide mb-8 drop-shadow-sm dark:drop-shadow-2xl transition-colors duration-300">
          Definisikan <br className="hidden md:inline" />
          <span className="hero-accent italic font-light">Kharismamu</span>
        </h1>
        <p className="text-sm md:text-lg text-stone-700 dark:text-stone-300 font-normal dark:font-light leading-relaxed max-w-2xl mx-auto mb-12 tracking-wide transition-colors duration-300">
          Dibuat dengan ekstraksi bahan nabati premium dan diproduksi secara eksklusif. Setiap semprotan TWINCE bercerita tentang keanggunan, ambisi, dan kemewahan sejati.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="#koleksi"
            className="group relative px-8 py-4 bg-stone-900 hover:bg-stone-800 text-white dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-neutral-950 border border-stone-800 dark:border-amber-300 font-semibold tracking-[0.15em] text-xs uppercase rounded-full transition-all duration-300 ease-in-out active:scale-[0.98] overflow-hidden shadow-lg shadow-stone-900/15 dark:shadow-amber-500/20 w-full sm:w-auto"
          >
            <span className="relative z-10 flex items-center justify-center gap-2 text-white dark:text-neutral-950 font-bold">
              Jelajahi Koleksi <i className="fa-solid fa-arrow-right transition-transform duration-300 ease-in-out group-hover:translate-x-1 text-amber-400 dark:text-neutral-950" />
            </span>
          </a>
          <button
            onClick={onOpenQuiz}
            type="button"
            className="px-8 py-4 border border-stone-300 dark:border-white/30 hover:border-amber-500 dark:hover:border-amber-400/80 text-stone-800 dark:text-stone-200 hover:text-amber-700 dark:hover:text-amber-300 font-semibold tracking-[0.15em] text-xs uppercase rounded-full transition-all duration-300 bg-white/80 dark:bg-black/40 hover:bg-white dark:hover:bg-black/60 backdrop-blur-sm w-full sm:w-auto shadow-sm dark:shadow-none"
          >
            Cari Scent Anda <i className="fa-solid fa-wand-magic-sparkles ml-1 text-amber-600 dark:text-amber-400" />
          </button>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2 text-stone-500 dark:text-stone-400 transition-colors">
        <span className="text-[9px] uppercase tracking-[0.3em]">Scroll</span>
        <div className="w-[2px] h-10 bg-stone-300 dark:bg-white/30 rounded-full relative overflow-hidden">
          <div className="hero-scroll-accent absolute top-0 left-0 w-full h-1/2 bg-amber-500 dark:bg-amber-400 rounded-full animate-[bounce_2s_infinite]" />
        </div>
      </div>
    </section>
  );
}

export function PhilosophySection() {
  return (
    <section id="filosofi" className="bg-stone-100/70 dark:bg-neutral-900/60 border-t border-b border-stone-200 dark:border-neutral-800/80 relative overflow-hidden text-stone-800 dark:text-stone-200 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16 md:py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Kolom Galeri Gambar (lg:col-span-6) */}
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl dark:shadow-2xl border border-stone-200 dark:border-neutral-800 aspect-[4/3] group">
              <img
                src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=1200"
                alt="Ekstraksi bahan organik murni parfum TWINCE"
                className="w-full h-full max-w-full h-auto object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-5 left-6 bg-white/90 dark:bg-neutral-950/85 backdrop-blur-md border border-stone-200 dark:border-neutral-700/60 px-4 py-1.5 rounded-full text-[10px] sm:text-xs tracking-[0.2em] font-semibold text-amber-700 dark:text-amber-300 uppercase shadow-lg">
                BAHAN ORGANIK MURNI
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-md dark:shadow-xl border border-stone-200 dark:border-neutral-800 relative group">
                <img
                  src="https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&q=80&w=600"
                  alt="Detail kemasan botol parfum TWINCE"
                  className="w-full h-full max-w-full h-auto object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="aspect-square rounded-3xl overflow-hidden shadow-md dark:shadow-xl border border-stone-200 dark:border-neutral-800 relative group">
                <img
                  src="https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=600"
                  alt="Esensi bahan alami TWINCE"
                  className="w-full h-full max-w-full h-auto object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>

          {/* Kolom Teks Filosofi (lg:col-span-6) */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6 sm:space-y-8">
            <div>
              <span className="text-[11px] sm:text-xs font-bold tracking-[0.25em] text-amber-600 dark:text-amber-400 uppercase mb-3 sm:mb-4 block">
                Seni Formulasi
              </span>
              <h2 className="text-[clamp(2rem,3.5vw,3.25rem)] font-serif leading-[1.15] text-stone-900 dark:text-stone-100 tracking-tight">
                Keajaiban Ekstraksi yang Presisi
              </h2>
            </div>
            <div className="text-[clamp(0.925rem,1.1vw,1.0625rem)] text-stone-600 dark:text-stone-300 font-light leading-relaxed space-y-4 sm:space-y-5">
              <p>
                Di TWINCE, kami percaya bahwa parfum adalah bentuk seni tidak kasat mata yang paling kuat dalam menyampaikan kepribadian seseorang. Kami bekerja sama dengan petani lokal dari Grasse, Perancis, hingga perkebunan rempah nusantara untuk mengekstrak konsentrat murni terbaik.
              </p>
              <p>
                Setiap botol melambangkan dedikasi ratusan jam pengerjaan, disaring dengan presisi kimia modern yang menjaga kemurnian dan daya tahan keharuman hingga 12 jam pemakaian.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-stone-200 dark:border-neutral-800">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-neutral-800/90 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-stone-200 dark:border-neutral-700 flex-shrink-0 shadow-md">
                  <i className="fa-solid fa-leaf text-sm" />
                </div>
                <div>
                  <h4 className="font-serif text-stone-900 dark:text-stone-100 text-base mb-1">Cruelty Free & Vegan</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-light leading-normal">
                    Tanpa pengujian hewan dengan bahan botanical organik pilihan.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-neutral-800/90 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-stone-200 dark:border-neutral-700 flex-shrink-0 shadow-md">
                  <i className="fa-solid fa-droplet text-sm" />
                </div>
                <div>
                  <h4 className="font-serif text-stone-900 dark:text-stone-100 text-base mb-1">Extrait De Parfum</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-light leading-normal">
                    Konsentrasi minyak wangi 30%+ untuk keharuman maksimal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// 2. COLLECTION LINE (Sekarang menggambar produk murni menggunakan looping map React)
export function CollectionSection({ products, activeFilter, onFilterChange, onAddToCart, onQuickView }: CollectionSectionProps) {
  const filteredProducts = activeFilter === 'Semua'
    ? products
    : products.filter((p) => (p.scentType || '').toLowerCase() === activeFilter.toLowerCase());

  return (
    <section id="koleksi" className="relative bg-white dark:bg-neutral-950 py-20 text-stone-800 dark:text-neutral-300 md:py-24 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
          <div className="space-y-3">
            <span className="block text-xs font-bold uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400">Signature Line</span>
            <h2 className="font-serif text-3xl font-light text-stone-900 dark:text-white md:text-5xl">Koleksi Signature Kami</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 dark:border-white/10 pb-3 text-xs tracking-[0.14em] md:gap-4 md:pb-2">
            {['Semua', 'Woody', 'Fresh', 'Floral', 'Gourmand'].map((filter) => (
              <button
                key={filter}
                onClick={() => onFilterChange(filter)}
                aria-pressed={activeFilter === filter}
                className={`filter-btn -mb-[10px] pb-2 uppercase transition-all duration-300 ease-in-out ${activeFilter === filter ? 'font-semibold text-amber-600 dark:text-amber-400' : 'text-stone-500 hover:text-stone-900 dark:text-neutral-400 dark:hover:text-white'}`}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div id="product-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
          {filteredProducts.map((product, index) => (
            <div key={`${activeFilter}-${product.id}`} style={{ animationDelay: `${index * 55}ms` }}>
              <ProductCard product={product} onAddToCart={onAddToCart} onQuickView={onQuickView} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BusinessAssuranceSection() {
  const assurances = [
    { title: '100% Original', copy: 'Setiap batch memiliki nomor SKU dan quality check sebelum dikirim.', icon: 'fa-shield-heart' },
    { title: 'Same-Day Response', copy: 'Admin WhatsApp aktif setiap hari 09:00 - 21:00 WIB untuk order dan konsultasi.', icon: 'fa-headset' },
    { title: 'Garansi Retur 7 Hari', copy: 'Jika botol bocor atau rusak saat tiba, kami kirim pengganti tanpa biaya tambahan.', icon: 'fa-rotate-left' },
    { title: 'Pengiriman Nasional', copy: 'Didukung kurir reguler dan instant untuk area tertentu dengan update resi real-time.', icon: 'fa-truck-fast' }
  ];

  return (
    <section id="kebijakan" className="py-20 md:py-24 bg-stone-50 dark:bg-neutral-950 border-b border-stone-200 dark:border-neutral-800/80 relative text-stone-800 dark:text-stone-200 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="space-y-3 text-center">
          <span className="text-xs uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400 font-bold block">Kepercayaan Pelanggan</span>
          <h2 className="font-serif text-3xl md:text-5xl text-stone-900 dark:text-stone-100 font-light">Belanja Nyaman Sejak Order Pertama</h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm md:text-base max-w-3xl mx-auto font-light">Semua fondasi penting untuk tahap rintis kami hadirkan: pengiriman jelas, retur transparan, support cepat, dan produk terverifikasi.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {assurances.map((item) => (
            <article key={item.title} className="bg-white dark:bg-neutral-900/60 border border-stone-200 dark:border-neutral-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-colors duration-300">
              <div className="w-10 h-10 rounded-full border border-amber-500/30 bg-amber-500/10 dark:border-amber-400/30 dark:bg-amber-400/10 flex items-center justify-center mb-4 text-amber-600 dark:text-amber-400">
                <i className={`fa-solid ${item.icon} text-sm`} />
              </div>
              <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100 mb-2 font-medium">{item.title}</h3>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed font-light">{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// 3. PERSONAL SCENT QUIZ
export function QuizSection({ answers, recommendedProduct, onSelectOption, onRestartQuiz, onAddToCart, onOrderWhatsApp, onOpenQuiz }: QuizSectionProps) {
  const currentStep = !answers.step1 ? 'intro' : !answers.step2 ? 1 : !answers.step3 ? 2 : 3;

  const scentToneMap: Record<string, string> = {
    floral: '#D4A5A5',
    leaf: '#8FA89B',
    fresh: '#A2B9B1',
    sweet: '#E0A96D',
    woody: '#9C8470'
  };

  const recommendationTone = scentToneMap[(recommendedProduct.scentType || 'fresh').toLowerCase()] || '#E0A96D';

  return (
    <section id="scent-finder" className="py-28 md:py-32 bg-white dark:bg-neutral-950 border-b border-stone-200 dark:border-neutral-800/80 relative text-stone-800 dark:text-stone-200 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="space-y-4 mb-12">
          <span className="text-xs uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400 font-bold block">Personal Scent Quiz</span>
          <h2 className="font-serif text-3xl md:text-5xl text-stone-900 dark:text-stone-100 font-light">Temukan Scent Identitasmu</h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm max-w-xl mx-auto font-light">Jawab 3 pertanyaan sederhana dan algoritma pencocokan aroma kami akan merekomendasikan varian TWINCE yang sesuai dengan karaktermu.</p>
        </div>

        <div className="bg-stone-50 dark:bg-neutral-900/80 backdrop-blur-md border border-stone-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 md:p-12 shadow-sm dark:shadow-2xl relative overflow-hidden min-h-[350px] flex flex-col justify-center">
          
          {currentStep === 'intro' && (
            <div id="quiz-intro" className="space-y-8">
              <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-neutral-800/90 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-stone-200 dark:border-neutral-700 mx-auto text-2xl shadow-md"><i className="fa-solid fa-wand-magic-sparkles" /></div>
              <h3 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">Mulai Pencarian Aroma Unikmu</h3>
              <p className="text-stone-600 dark:text-stone-400 text-xs md:text-sm font-light max-w-md mx-auto">Kami akan menganalisis preferensi aktivitas, vibe, dan cuaca favorit Anda demi aroma yang benar-benar memikat.</p>
              <button onClick={onOpenQuiz} className="px-8 py-4 bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 font-bold tracking-[0.2em] text-xs uppercase rounded-full transition-all duration-300 ease-in-out active:scale-[0.98] shadow-lg shadow-amber-500/20" type="button">Mulai Kuis Sekarang</button>
            </div>
          )}

          {currentStep === 1 && (
            <div id="quiz-step-1" className="space-y-8">
              <span className="text-xs uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold block">Pertanyaan 1 dari 3</span>
              <h3 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">Di mana lokasi utama pemakaian parfum Anda?</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <button onClick={() => onSelectOption(1, 'formal')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-briefcase text-lg text-amber-600 dark:text-amber-400 block mb-2" />Ngampus, Kantor / Harian</button>
                <button onClick={() => onSelectOption(1, 'romantic')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-heart text-lg text-amber-600 dark:text-amber-400 block mb-2" />Kencan Malam / Intim</button>
                <button onClick={() => onSelectOption(1, 'bold')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-champagne-glasses text-lg text-amber-600 dark:text-amber-400 block mb-2" />Pesta / Acara Spesial</button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div id="quiz-step-2" className="space-y-8">
              <span className="text-xs uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold block">Pertanyaan 2 dari 3</span>
              <h3 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">Karakter / Vibe apa yang paling mendeskripsikan diri Anda?</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <button onClick={() => onSelectOption(2, 'fresh')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-wind text-lg text-amber-600 dark:text-amber-400 block mb-2" />Segar & Energetik</button>
                <button onClick={() => onSelectOption(2, 'warm')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-fire text-lg text-amber-600 dark:text-amber-400 block mb-2" />Hangat & Misterius</button>
                <button onClick={() => onSelectOption(2, 'elegant')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-crown text-lg text-amber-600 dark:text-amber-400 block mb-2" />Elegan & Klasik</button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div id="quiz-step-3" className="space-y-8">
              <span className="text-xs uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold block">Pertanyaan 3 dari 3</span>
              <h3 className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-medium">Suasana cuaca / Suhu lingkungan favorit Anda?</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <button onClick={() => onSelectOption(3, 'cold')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-snowflake text-lg text-amber-600 dark:text-amber-400 block mb-2" />Dingin & Hujan</button>
                <button onClick={() => onSelectOption(3, 'tropical')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-sun text-lg text-amber-600 dark:text-amber-400 block mb-2" />Panas & Tropis</button>
                <button onClick={() => onSelectOption(3, 'cool')} className="quiz-option p-4 border border-stone-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-400/60 bg-white dark:bg-neutral-950/70 hover:bg-stone-50 dark:hover:bg-neutral-950 rounded-2xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 active:scale-[0.98] text-stone-800 dark:text-stone-200 text-sm font-medium shadow-sm" type="button"><i className="fa-solid fa-cloud-moon text-lg text-amber-600 dark:text-amber-400 block mb-2" />Sejuk Sore / Teduh</button>
              </div>
            </div>
          )}

          {answers.step1 && answers.step2 && answers.step3 && (
            <div id="quiz-result" className="space-y-6">
              <span className="text-xs uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400 font-bold block">Rekomendasi Terbaik Anda</span>
              <div id="recommendation-card" className="flex flex-col md:flex-row items-center gap-8 text-left max-w-2xl mx-auto bg-white dark:bg-neutral-950 p-6 rounded-2xl border border-stone-200 dark:border-neutral-800 shadow-xl dark:shadow-2xl">
                <div className="w-full md:w-1/3 aspect-square rounded-xl overflow-hidden bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800">
                  <img src={recommendedProduct.image} alt={recommendedProduct.name} className="w-full h-full max-w-full h-auto object-cover" loading="lazy" decoding="async" />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <span style={{ ['--scent-tone' as any]: recommendationTone }} className="scent-chip inline-flex items-center border px-2.5 py-1 rounded-full text-[10px] tracking-[0.2em] uppercase font-bold text-neutral-950 bg-amber-400 border-amber-400">{recommendedProduct.scentType} Profile</span>
                    <h4 className="font-serif text-3xl text-stone-900 dark:text-stone-100 font-semibold mt-1">{recommendedProduct.name}</h4>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 font-light leading-relaxed">{recommendedProduct.desc}</p>
                  <div className="text-[11px] text-stone-600 dark:text-stone-400"><strong className="text-stone-900 dark:text-stone-200">Aroma:</strong> {recommendedProduct.notes}</div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-bold text-amber-600 dark:text-amber-400 text-lg">Rp {recommendedProduct.price.toLocaleString('id-ID')}</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => onAddToCart(recommendedProduct.id)} className="px-6 py-2 bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 font-bold rounded-full text-xs uppercase tracking-[0.14em] transition-all duration-300 ease-in-out active:scale-[0.98] shadow-md">
                        Tambah <i className="fa-solid fa-cart-shopping ml-1" />
                      </button>
                      <button onClick={() => onOrderWhatsApp(recommendedProduct)} id="result-wa-order-btn" className="px-4 py-2 bg-stone-100 dark:bg-transparent hover:bg-stone-200 dark:hover:bg-neutral-800 border border-stone-300 dark:border-neutral-700 text-stone-800 dark:text-stone-200 hover:text-stone-900 dark:hover:text-white rounded-full text-xs font-semibold tracking-[0.12em] transition-all duration-300 ease-in-out active:scale-[0.98]">
                        Order via WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button onClick={onRestartQuiz} className="px-6 py-3 border border-stone-300 dark:border-neutral-700 hover:border-amber-500 dark:hover:border-amber-400 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 text-xs uppercase tracking-[0.14em] rounded-full transition-all duration-300 ease-in-out active:scale-[0.98]" type="button">Ulangi Kuis</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Alexandra Devian',
      role: 'Fashion Entrepreneur, Jakarta',
      initials: 'AD',
      variant: 'Oud Nocturne',
      rating: 5,
      spl: 'Longevity: 14+ Jam · Sillage: Heavy',
      quote:
        'Saya mengenakan Oud Nocturne saat gala dinner di SCBD. Begitu banyak kolega yang menanyakan apa aroma yang saya kenakan. Sentuhan agarwood dan amber-nya memancarkan aura kemewahan yang sangat berkelas, percaya diri, dan tak terlupakan.',
    },
    {
      name: 'dr. Raditya Pranata',
      role: 'Dokter Spesialis & Connoisseur, Bandung',
      initials: 'RP',
      variant: 'Velvet Santal',
      rating: 5,
      spl: 'Longevity: 12 Jam · Sillage: Moderate-Intimate',
      quote:
        'Kombinasi Australian sandalwood dengan creamy iris di Velvet Santal sangat halus dan adiktif. Tidak menusuk hidung saat praktik, namun aromanya membungkus tubuh dengan kehangatan maskulin yang tenang hingga malam hari.',
    },
    {
      name: 'Sabrina Caroline',
      role: 'Creative Director, Bali',
      initials: 'SC',
      variant: 'Rose Impériale',
      rating: 5,
      spl: 'Longevity: 11 Jam · Sillage: Radiant',
      quote:
        'Rose Impériale membantah stigma mawar yang kuno. Ada nuansa spicy saffron dan base kayu modern yang membuatnya terasa seperti mawar kerajaan di Grasse. Botol flacon dan atomizer-nya menghasilkan mist paling halus yang pernah saya miliki.',
    },
    {
      name: 'Kevin Tanujaya',
      role: 'Tech Founder, Surabaya',
      initials: 'KT',
      variant: 'Citrus Bergamota',
      rating: 5,
      spl: 'Longevity: 9-10 Jam · Sillage: Crisp & Uplifting',
      quote:
        'Sangat langka menemukan parfum sitrus segar berlabel Extrait de Parfum yang tahan seharian di iklim panas tropis. Bergamot Italia dan vetiver-nya memberikan dorongan energi seketika dan selalu menuai pujian saat meeting.',
    },
  ];

  return (
    <section className="py-24 md:py-32 bg-stone-50/80 dark:bg-neutral-950 text-center relative border-b border-stone-200 dark:border-neutral-800/80 text-stone-800 dark:text-stone-200 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="space-y-3 mb-14 text-center">
          <span className="text-xs uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold block">Suara Pelanggan</span>
          <h2 className="font-serif text-3xl md:text-5xl text-stone-900 dark:text-stone-100 font-light">Kisah Keharuman Nyata</h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm max-w-xl mx-auto font-light">Ulasan terverifikasi dari para pecinta parfum mewah yang mempercayakan identitas aroma harian mereka pada TWINCE.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {testimonials.map((item) => (
            <article
              key={item.name}
              className="bg-white dark:bg-neutral-900/60 border border-stone-200 dark:border-neutral-800/80 rounded-3xl p-7 md:p-8 shadow-sm dark:shadow-xl hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-all duration-300 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-neutral-800/80 pb-4">
                  <div className="flex text-amber-500 dark:text-amber-400 text-xs gap-1" aria-label={`${item.rating} out of 5 stars`}>
                    {[...Array(item.rating)].map((_, i) => (
                      <i key={i} className="fa-solid fa-star" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                    <i className="fa-solid fa-circle-check text-xs" /> Terverifikasi · {item.variant}
                  </span>
                </div>

                <p className="font-serif text-base sm:text-lg text-stone-700 dark:text-stone-200 italic leading-relaxed font-light">
                  "{item.quote}"
                </p>
              </div>

              <div className="pt-2 border-t border-stone-100 dark:border-neutral-800/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-neutral-800 border border-amber-500/40 flex items-center justify-center font-serif text-sm font-bold text-amber-700 dark:text-amber-300">
                    {item.initials}
                  </div>
                  <div>
                    <h4 className="font-serif text-stone-900 dark:text-stone-100 text-sm font-semibold">{item.name}</h4>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 uppercase tracking-wider">{item.role}</p>
                  </div>
                </div>
                <span className="text-[10px] text-stone-500 dark:text-stone-400 font-medium tracking-tight bg-stone-100 dark:bg-neutral-800/80 px-2.5 py-1 rounded-md border border-stone-200/80 dark:border-neutral-700/60 hidden sm:inline-block">
                  {item.spl}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FooterSection() {
  return (
    <footer id="tentang" className="bg-white dark:bg-neutral-950 border-t border-stone-200 dark:border-neutral-800 pt-20 pb-12 text-stone-600 dark:text-stone-300 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 mb-16">
        <div className="space-y-6">
          <a href="#top" className="flex flex-col transition-all duration-300 ease-in-out hover:opacity-85" aria-label="TWINCE home">
            <span className="font-serif text-2xl tracking-[0.25em] text-stone-900 dark:text-stone-100 font-bold">TWINCE</span>
            <span className="text-[8px] tracking-[0.5em] text-amber-600 dark:text-amber-400 uppercase font-semibold">Extrait De Parfum</span>
          </a>
          <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-light">
            Menghidupkan kemewahan penciuman dengan bahan alami berkualitas terbaik dan dedikasi artisanal tinggi.
          </p>
          <div id="kontak" className="space-y-1 text-xs text-stone-500 dark:text-stone-400">
            <p className="font-semibold text-stone-900 dark:text-stone-200">Official Contact</p>
            <a href="https://wa.me/6282123354047?text=Halo%20TWINCE%2C%20saya%20ingin%20berkonsultasi%20tentang%20parfum." target="_blank" rel="noopener noreferrer" className="block transition-colors hover:text-amber-600 dark:hover:text-amber-400">WhatsApp: +62 821-2335-4047</a>
            <p>Email: hello@twince.id</p>
            <p>Operasional: 09:00 - 21:00 WIB</p>
          </div>
          <div className="flex space-x-4 text-stone-500 dark:text-stone-400">
            <a href="#" className="transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-400 hover:-translate-y-0.5" aria-label="Instagram"><i className="fa-brands fa-instagram text-lg" /></a>
            <a href="#" className="transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-400 hover:-translate-y-0.5" aria-label="Facebook"><i className="fa-brands fa-facebook text-lg" /></a>
            <a href="#" className="transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-400 hover:-translate-y-0.5" aria-label="TikTok"><i className="fa-brands fa-tiktok text-lg" /></a>
            <a href="#" className="transition-all duration-300 ease-in-out hover:text-amber-600 dark:hover:text-amber-400 hover:-translate-y-0.5" aria-label="YouTube"><i className="fa-brands fa-youtube text-lg" /></a>
          </div>
        </div>
        <div className="space-y-4">
          <h4 className="font-serif text-stone-900 dark:text-stone-100 text-sm tracking-[0.14em] font-semibold">Toko & Koleksi</h4>
          <ul className="space-y-2 text-xs text-stone-500 dark:text-stone-400">
            <li><a href="#koleksi" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Signature Collection</a></li>
            <li><a href="#scent-finder" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Scent Finder</a></li>
            <li><a href="#kebijakan" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Garansi & Retur</a></li>
            <li><a href="#kontak" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Konsultasi Aroma</a></li>
          </ul>
        </div>
        <div className="space-y-4">
          <h4 className="font-serif text-stone-900 dark:text-stone-100 text-sm tracking-[0.14em] font-semibold">Layanan Pelanggan</h4>
          <ul className="space-y-2 text-xs text-stone-500 dark:text-stone-400">
            <li><a href="#kontak" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Kontak Kami</a></li>
            <li><a href="#kebijakan" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Status Pengiriman</a></li>
            <li><a href="#kebijakan" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Kebijakan Pengembalian</a></li>
            <li><a href="#kebijakan" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Pertanyaan Umum (FAQ)</a></li>
            <li><a href="#filosofi" className="transition-colors hover:text-amber-600 dark:hover:text-amber-400">Kisah Brand</a></li>
          </ul>
        </div>
        <div className="space-y-4 newsletter-cta-wrap">
          <h4 className="font-serif text-stone-900 dark:text-stone-100 text-sm tracking-[0.14em] font-semibold">Bergabung dalam Klub</h4>
          <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-light">
            Dapatkan penawaran rilis pengumuman produk eksklusif dan undangan event TWINCE.
          </p>
          <form onSubmit={(event) => { event.preventDefault(); const input = event.currentTarget.querySelector('input') as HTMLInputElement | null; if (!input) return; const container = document.getElementById('toast-container'); if (!container) return; const toast = document.createElement('div'); toast.className = 'flex items-center gap-3 p-4 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-amber-400/40 rounded-2xl shadow-xl text-stone-900 dark:text-stone-100 text-sm transition-all duration-300 transform translate-y-5 opacity-0'; toast.innerHTML = `<div class="flex-shrink-0 text-lg"><i class="fa-solid fa-circle-check text-amber-500 dark:text-amber-400"></i></div><div class="flex-1 font-light">Terima kasih! <strong>${input.value}</strong> telah didaftarkan dalam keanggotaan eksklusif kami.</div>`; container.appendChild(toast); requestAnimationFrame(() => toast.classList.remove('translate-y-5', 'opacity-0')); window.setTimeout(() => { toast.classList.add('opacity-0', 'scale-90'); window.setTimeout(() => toast.remove(), 300); }, 3500); input.value = ''; }} className="relative">
            <input type="email" required placeholder="Masukkan email Anda" className="w-full bg-stone-50 dark:bg-neutral-900/90 border border-stone-300 dark:border-neutral-800 text-xs px-4 py-3 pr-16 rounded-full focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-neutral-500 transition-all duration-300 ease-in-out" />
            <button type="submit" className="absolute right-1 top-1 bottom-1 px-4 bg-amber-500 dark:bg-amber-400 hover:bg-amber-400 dark:hover:bg-amber-300 text-neutral-950 text-xs font-bold rounded-full transition-all duration-300 ease-in-out active:scale-[0.98]">Join</button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 border-t border-stone-200 dark:border-neutral-800/80 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
        <div>&copy; 2026 TWINCE Perfumes. Seluruh Hak Cipta Dilindungi. NIB: 1203240001</div>
        <div className="flex space-x-6">
          <a href="#kebijakan" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">Syarat & Ketentuan</a>
          <a href="#kebijakan" className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors">Kebijakan Privasi</a>
        </div>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp({ waUrl }: { waUrl: string }) {
  return <a id="floating-wa" className="floating-wa" href={waUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat via WhatsApp"><span className="floating-wa-label">Chat WhatsApp</span><span className="sr-only">Chat via WhatsApp</span><i className="fa-brands fa-whatsapp" aria-hidden="true" /></a>;
}

type ProductCardProps = {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView?: (product: Product) => void;
};

function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const { addToCart, setIsCartOpen } = useCart();
  const [showPyramid, setShowPyramid] = useState(false);
  const displayImage = product.imageUrl || product.image || '';
  const currentStock = product.stockQuantity ?? product.stock ?? 10;
  const isAvailable = currentStock > 0;
  const scentLabel = product.scentType || product.concentration || 'Signature';

  return (
    <article className="product-card filter-card-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 dark:border-white/5 bg-white dark:bg-neutral-950 text-stone-800 dark:text-neutral-300 shadow-sm dark:shadow-2xl transition-all duration-300 hover:border-amber-500/60 dark:hover:border-amber-400/40 hover:shadow-xl reveal-item is-visible">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone-100 dark:bg-neutral-900 cursor-pointer" onClick={() => onQuickView?.(product)}>
        <img
          src={displayImage}
          alt={product.name}
          className={`h-full w-full max-w-full h-auto object-cover transition duration-700 ${showPyramid ? 'scale-105 brightness-[0.65]' : 'group-hover:scale-105 brightness-[0.88] dark:brightness-[0.72]'}`}
          loading="lazy"
          decoding="async"
        />
        {!showPyramid && (
          <span className="absolute left-5 top-5 z-10 border border-amber-500/40 dark:border-amber-400/50 bg-white/90 dark:bg-neutral-950/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-700 dark:text-amber-400 backdrop-blur-sm shadow-sm rounded-full">
            {scentLabel}
          </span>
        )}

        {showPyramid && (
          <div className="absolute inset-0 z-10 flex flex-col justify-center bg-black/65 px-6 py-8 backdrop-blur-[2px]">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-300">The Olfactive Pyramid</p>
            <dl className="space-y-2.5">
              {[
                ['Top Notes', product.aromaPyramid?.top || product.topNotes || '-'],
                ['Heart Notes', product.aromaPyramid?.heart || product.heartNotes || '-'],
                ['Base Notes', product.aromaPyramid?.base || product.baseNotes || '-']
              ].map(([label, value]) => (
                <div key={label} className="border-b border-white/15 pb-2 last:border-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-neutral-300">{label}</dt>
                  <dd className="font-serif text-xs tracking-wide text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <Link
          href={`/koleksi/${product.slug}`}
          title="Buka Halaman Lengkap Produk"
          aria-label={`Lihat detail lengkap parfum ${product.name}`}
          className="absolute bottom-3 left-3 z-20 border border-stone-300 dark:border-white/30 bg-white/90 dark:bg-neutral-950/80 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-stone-800 dark:text-white backdrop-blur-sm transition-colors hover:border-amber-500 dark:hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 shadow-sm rounded-md flex items-center gap-1.5"
        >
          <i className="fa-regular fa-eye" />
          <span>Detail</span>
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowPyramid(!showPyramid);
          }}
          aria-expanded={showPyramid}
          className="absolute bottom-3 right-3 z-20 border border-stone-300 dark:border-white/30 bg-white/90 dark:bg-neutral-950/80 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-stone-800 dark:text-white backdrop-blur-sm transition-colors hover:border-amber-500 dark:hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 shadow-sm rounded-md"
        >
          {showPyramid ? 'Botol' : 'Notes'}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3>
            <Link
              href={`/koleksi/${product.slug}`}
              className="font-serif text-2xl tracking-[0.08em] text-stone-900 dark:text-white font-medium hover:text-amber-600 dark:hover:text-amber-400 transition-colors block"
            >
              {product.name}
            </Link>
          </h3>
          <span className="flex shrink-0 items-center gap-1 text-xs text-amber-500 dark:text-amber-400" aria-label={`Rating ${product.rating} dari 5`}>
            <i className="fa-solid fa-star" />
            <span>{product.rating}</span>
          </span>
        </div>
        <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-stone-500 dark:text-neutral-500">{product.concentration || 'Extrait de Parfum'} · 50ml / 1.7 FL. OZ.</p>
        <p className="mt-4 text-xs italic leading-relaxed text-stone-600 dark:text-neutral-400">{product.notes || [product.topNotes, product.heartNotes, product.baseNotes].filter(Boolean).join(', ')}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-neutral-300">{product.desc || `${product.name} Extrait de Parfum.`}</p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-stone-200 dark:border-white/5 pt-5">
          <span className="font-serif text-xl font-medium text-stone-900 dark:text-white">Rp {product.price.toLocaleString('id-ID')}</span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(product);
              setIsCartOpen(true);
              onAddToCart?.(product);
            }}
            disabled={!isAvailable}
            className="relative z-30 pointer-events-auto cursor-pointer border border-stone-300 dark:border-white/20 bg-stone-50 dark:bg-transparent px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-stone-800 dark:text-neutral-200 transition-all hover:border-amber-500 hover:bg-amber-400 hover:text-neutral-950 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-neutral-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 shadow-sm dark:shadow-none rounded-full"
          >
            {isAvailable ? '+ Add to Bag' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  );
}