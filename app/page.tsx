'use client';

import { useState, useEffect } from 'react';
import { 
  CollectionSection, 
  FloatingWhatsApp, 
  FooterSection, 
  HeroSection, 
  MobileMenu, 
  NavBar, 
  PhilosophySection, 
  BusinessAssuranceSection,
  QuizSection, 
  TestimonialsSection, 
  ToastContainer 
} from './components/HomeSection';
import CartDrawer from './components/CartDrawer';
import { useCart } from './context/CartContext';
import type { Product } from './types/product';
import { PRODUCTS } from './data/products';
import ScentFinderModal from './components/ScentFinderModal';
import AiSommelierModal from './components/AiSommelierModal';
import SearchModal from './components/SearchModal';
import ProductDetailModal from './components/ProductDetailModal';
import OrderTrackingModal from './components/OrderTrackingModal';

type AnalyticsEventName =
  | 'search_click'
  | 'login_click'
  | 'filter_products'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'generate_lead';

type Ga4Event = {
  name: string;
  params: Record<string, unknown>;
};

const GA4_EVENT_MAP: Record<AnalyticsEventName, (payload: Record<string, unknown>) => Ga4Event> = {
  search_click: () => ({
    name: 'search',
    params: {
      search_term: 'TWINCE perfume'
    }
  }),
  login_click: () => ({
    name: 'login',
    params: {
      method: 'member_button'
    }
  }),
  filter_products: (payload) => ({
    name: 'view_item_list',
    params: {
      item_list_name: String(payload.filter ?? 'Semua'),
      item_list_id: `collection_${String(payload.filter ?? 'semua').toLowerCase()}`,
      items: payload.items ?? []
    }
  }),
  add_to_cart: (payload) => ({
    name: 'add_to_cart',
    params: {
      currency: 'IDR',
      value: payload.price ?? 0,
      items: [
        {
          item_id: payload.productId,
          item_name: payload.productName,
          item_category: payload.scentType,
          price: payload.price,
          quantity: 1
        }
      ]
    }
  }),
  begin_checkout: (payload) => ({
    name: 'begin_checkout',
    params: {
      currency: 'IDR',
      value: payload.subtotal ?? 0,
      items: payload.items ?? []
    }
  }),
  generate_lead: (payload) => ({
    name: 'generate_lead',
    params: {
      method: String(payload.method ?? 'unknown'),
      currency: payload.currency ?? 'IDR',
      value: payload.value ?? 0,
      items: payload.items ?? []
    }
  })
};

const QUIZ_DEFAULT = { step1: '', step2: '', step3: '' };

type BackendProduct = {
  id: string | number;
  sku?: string;
  name: string;
  slug?: string;
  concentration?: string;
  price: number;
  stockQuantity?: number;
  stock?: number;
  topNotes?: string;
  heartNotes?: string;
  baseNotes?: string;
  category?: string;
  scentType?: string;
  imageUrl?: string;
  image?: string;
  desc?: string;
  description?: string;
  isActive?: boolean;
};

function mapBackendProduct(item: BackendProduct, fallbackList: Product[]): Product {
  const fallback = fallbackList.find(
    (p) => p.name.toLowerCase() === item.name.toLowerCase() || (item.slug && p.slug === item.slug)
  );

  let scentType = item.scentType || item.category || fallback?.scentType;
  if (!scentType) {
    const combined = `${item.name} ${item.topNotes || ''} ${item.heartNotes || ''} ${item.baseNotes || ''}`.toLowerCase();
    if (combined.includes('rose') || combined.includes('floral') || combined.includes('jasmine')) {
      scentType = 'Floral';
    } else if (
      combined.includes('citrus') ||
      combined.includes('bergamot') ||
      combined.includes('fresh') ||
      combined.includes('marine') ||
      combined.includes('sea salt') ||
      combined.includes('matcha')
    ) {
      scentType = 'Fresh';
    } else {
      scentType = 'Woody';
    }
  }

  const notes = [item.topNotes, item.heartNotes, item.baseNotes].filter(Boolean).join(', ') || fallback?.notes || '';
  
  // Prioritize curated bespoke TWINCE assets; reject legacy external placeholder URLs
  const isLegacyPlaceholder = (url?: string) => !url || url.includes('images.unsplash.com');
  let image = fallback?.imageUrl || fallback?.image || '';
  if (item.imageUrl && !isLegacyPlaceholder(item.imageUrl)) {
    image = item.imageUrl;
  } else if (item.image && !isLegacyPlaceholder(item.image)) {
    image = item.image;
  }

  return {
    ...fallback,
    ...item,
    id: String(item.id),
    sku: item.sku || fallback?.sku || `TW-${item.id}`,
    name: item.name,
    slug: item.slug || fallback?.slug || item.name.toLowerCase().replace(/\s+/g, '-'),
    concentration: item.concentration || fallback?.concentration || 'Extrait de Parfum',
    price: Number(item.price),
    stockQuantity: item.stockQuantity ?? item.stock ?? fallback?.stockQuantity ?? 10,
    stock: item.stockQuantity ?? item.stock ?? fallback?.stock ?? 10,
    imageUrl: image,
    image,
    scentType,
    notes,
    rating: fallback?.rating || 4.9,
    desc: item.desc || item.description || fallback?.desc || `${item.name} Extrait de Parfum karya seni wewangian mewah TWINCE.`,
    aromaPyramid: {
      top: item.topNotes || fallback?.aromaPyramid?.top || 'Top Notes',
      heart: item.heartNotes || fallback?.aromaPyramid?.heart || 'Heart Notes',
      base: item.baseNotes || fallback?.aromaPyramid?.base || 'Base Notes'
    }
  };
}

export default function Page() {
  // --- REACT STATES (Menggantikan Manipulasi DOM Manual) ---
  const { totalItems, addToCart: addProductToCart, setIsCartOpen } = useCart();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState(QUIZ_DEFAULT);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [waNumber, setWaNumber] = useState('6282123354047');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | undefined>(undefined);

  const handleOpenDetail = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  useEffect(() => {
    let isMounted = true;
    async function loadDynamicProducts() {
      try {
        let response = await fetch('http://localhost:8080/api/products');
        if (!response.ok) {
          response = await fetch('http://localhost:8080/api/v1/products');
        }
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        const data = (await response.json()) as BackendProduct[];
        if (Array.isArray(data) && data.length > 0 && isMounted) {
          const mapped = data.map((item) => mapBackendProduct(item, PRODUCTS));
          setProducts(mapped);
        }
      } catch (error) {
        console.warn('Gagal memuat produk dari Spring Boot backend, fallback ke produk lokal:', error);
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false);
        }
      }
    }

    loadDynamicProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    // 1. Setup inisialisasi kelas animasi
    document.documentElement.classList.add('motion-ready');
    
    // 2. Ambil WA number dari dataset jika ada
    if (document.body.dataset.waNumber) {
      setWaNumber(document.body.dataset.waNumber);
    }

    // 3. Setup Reveal Intersection Observer
    const observer = new IntersectionObserver((entries, io) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('section, footer').forEach((element, index) => {
      const target = element as HTMLElement;
      target.classList.add('reveal-item');
      target.style.setProperty('--reveal-delay', `${index * 20}ms`);
    });

    // Observe every reveal target, including product cards that already have `reveal-item`.
    document.querySelectorAll('.reveal-item').forEach((element) => {
      observer.observe(element);
    });

    // 4. Navbar Scroll Effect
    const nav = document.querySelector('nav');
    let scrollRaf = 0;
    const handleScroll = () => {
      if (!nav) return;
      const shouldCompact = window.scrollY > 50;
      nav.classList.toggle('is-scrolled', shouldCompact);
    };

    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        handleScroll();
        scrollRaf = 0;
      });
    };

    handleScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) {
        window.cancelAnimationFrame(scrollRaf);
      }
      observer.disconnect();
    };
  }, []);

  // --- HELPER FUNCTIONS ---
  const buildWhatsAppUrl = (message: string) => {
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `flex items-center gap-3 p-4 bg-white/95 dark:bg-neutral-900/95 border ${type === 'success' ? 'border-amber-500/50 dark:border-amber-400/50' : 'border-red-500/40'} rounded-2xl shadow-xl dark:shadow-2xl text-stone-900 dark:text-stone-100 text-sm backdrop-blur-md transition-all duration-300 transform translate-y-5 opacity-0`;
    
    const icon = type === 'success'
      ? '<i class="fa-solid fa-circle-check text-amber-600 dark:text-amber-400"></i>'
      : '<i class="fa-solid fa-triangle-exclamation text-red-500 dark:text-red-400"></i>';

    toast.innerHTML = `
      <div class="flex-shrink-0 text-lg">${icon}</div>
      <div class="flex-1 font-light">${message}</div>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-5', 'opacity-0'));

    window.setTimeout(() => {
      toast.classList.add('opacity-0', 'scale-90');
      window.setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  const trackEvent = (eventName: AnalyticsEventName, payload: Record<string, unknown> = {}) => {
    try {
      window.dispatchEvent(new CustomEvent('twince:analytics', { detail: { eventName, payload, ts: Date.now() } }));
      const win = window as Window & { dataLayer?: Array<Record<string, unknown>> };
      if (win.dataLayer) {
        const mapped = GA4_EVENT_MAP[eventName](payload);
        win.dataLayer.push({ event: mapped.name, ...mapped.params });
      }
      if (typeof window.gtag === 'function') {
        const mapped = GA4_EVENT_MAP[eventName](payload);
        window.gtag('event', mapped.name, mapped.params);
      }
    } catch (error) {
      // noop
    }
  };

  // --- LOGIC HANDLERS ---
  const handleAddToCart = (product: Product) => {
    showToast(`Berhasil menambahkan <strong>${product.name}</strong> ke keranjang.`);
    trackEvent('add_to_cart', { productId: product.id, productName: product.name, scentType: product.scentType, price: product.price });
  };

  const handleQuizAddToCart = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    if (product) {
      addProductToCart(product);
      handleAddToCart(product);
    }
  };

  // --- QUIZ LOGIC ---
  const handleSelectOption = (step: 1 | 2 | 3, answer: string) => {
    setQuizAnswers((prev) => ({ ...prev, [`step${step}`]: answer }));
  };

  const getRecommendedProduct = (): Product => {
    if (quizAnswers.step2 === 'warm' || quizAnswers.step1 === 'romantic') return products[1] || products[0];
    if (quizAnswers.step1 === 'bold' || quizAnswers.step2 === 'elegant') return products[2] || products[0];
    if (quizAnswers.step3 === 'cold' && quizAnswers.step2 !== 'fresh') return products[3] || products[0];
    return products[0];
  };

  return (
    <>
      <ToastContainer />
      <NavBar
        cartCount={totalItems}
        onCartClick={() => setIsCartOpen(true)}
        onSearchClick={() => {
          setIsSearchOpen(true);
          trackEvent('search_click');
        }}
        onLoginClick={() => { trackEvent('login_click'); window.location.assign('/login'); }}
        onMobileMenuToggle={() => setIsMobileMenuOpen((prev) => !prev)}
        onTrackingClick={() => setIsTrackingOpen(true)}
      />
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onTrackingClick={() => setIsTrackingOpen(true)}
      />
      <HeroSection onOpenQuiz={() => setIsQuizOpen(true)} />
      <PhilosophySection />
      <BusinessAssuranceSection />
      
      {/* Kirim State dan fungsi Handler ke dalam komponen CollectionSection */}
      <CollectionSection 
        products={products} 
        activeFilter={activeFilter} 
        onFilterChange={(filter) => {
          setActiveFilter(filter);
          const filteredItems = products.filter((product) => filter === 'Semua' || product.scentType === filter).map((product) => ({
            item_id: product.id,
            item_name: product.name,
            item_category: product.scentType,
            price: product.price,
            quantity: 1
          }));
          trackEvent('filter_products', { filter, items: filteredItems });
        }} 
        onAddToCart={handleAddToCart}
        onQuickView={handleOpenDetail}
      />
      
      {/* Kirim State dan fungsi Handler ke dalam komponen QuizSection */}
      <QuizSection 
        answers={quizAnswers}
        recommendedProduct={getRecommendedProduct()}
        onSelectOption={handleSelectOption}
        onRestartQuiz={() => setQuizAnswers(QUIZ_DEFAULT)}
        onAddToCart={handleQuizAddToCart}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOrderWhatsApp={(prod: Product) => {
          const msg = [`Halo Kak, saya mau order parfum ${prod.name}.`, `Varian: ${prod.name} - Rp ${prod.price.toLocaleString('id-ID')}`, 'Rekomendasi dari Scent Finder di website TWINCE.'].join('\n');
          window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
        }}
      />
      
      <TestimonialsSection />

      <ScentFinderModal
        isOpen={isQuizOpen}
        products={products}
        onClose={() => setIsQuizOpen(false)}
        onAddToCart={(prod) => {
          addProductToCart(prod);
          handleAddToCart(prod);
        }}
      />

      <SearchModal
        isOpen={isSearchOpen}
        products={products}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(product) => handleOpenDetail(product)}
        onAddToCart={handleAddToCart}
      />

      <ProductDetailModal
        isOpen={isDetailOpen}
        product={selectedProduct}
        onClose={() => setIsDetailOpen(false)}
        onAddToCart={handleAddToCart}
      />
      
      <CartDrawer
        onOpenTracking={(orderId) => {
          setTrackingOrderId(orderId);
          setIsTrackingOpen(true);
        }}
      />

      <OrderTrackingModal
        isOpen={isTrackingOpen}
        initialOrderId={trackingOrderId}
        onClose={() => {
          setIsTrackingOpen(false);
          setTrackingOrderId(undefined);
        }}
      />
      
      <FooterSection />
      <AiSommelierModal onNotify={(message) => showToast(message)} />
      <FloatingWhatsApp waUrl={buildWhatsAppUrl('Halo, saya tertarik dengan parfum TWINCE. Bisa bantu info dan pemesanan?')} />
    </>
  );
}