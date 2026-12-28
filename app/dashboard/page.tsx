'use client';

import Link from 'next/link';
import { useMemo, useState, useEffect } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import { API_BASE_URL } from '../lib/api';

type ProductSummary = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  sold: number;
  reorderPoint: number;
  price: number;
  scentType: string;
  orderStatus: 'Siap Kirim' | 'Perlu Restock' | 'Menunggu Konfirmasi';
};

import { PRODUCTS } from '../data/products';

const INITIAL_PRODUCTS: ProductSummary[] = PRODUCTS.map((p, idx) => ({
  id: String(p.id),
  name: p.name,
  sku: p.sku || `TW-0${idx + 1}`,
  stock: p.stockQuantity ?? p.stock ?? 25,
  sold: 10 + idx * 3,
  reorderPoint: 10,
  price: p.price,
  scentType: p.scentType || 'Signature',
  orderStatus: (p.stockQuantity ?? 25) <= 10 ? 'Perlu Restock' : 'Siap Kirim'
}));

const INITIAL_ORDERS = [
  { id: '#TW-2001', customer: 'Alya M.', item: 'Velvet Santal Extrait', qty: 1, status: 'Diproses' },
  { id: '#TW-2002', customer: 'Raka Pratama', item: 'Oud Nocturne', qty: 2, status: 'Siap Dikirim' },
  { id: '#TW-2003', customer: 'Nadia S.', item: 'Vanilla Bourbon Absolu', qty: 1, status: 'Menunggu Pembayaran' },
  { id: '#TW-2004', customer: 'Dion W.', item: 'Rose Imperiale', qty: 1, status: 'Selesai' }
];

export default function DashboardPage() {
  const [products, setProducts] = useState<ProductSummary[]>(INITIAL_PRODUCTS);
  const [selectedSku, setSelectedSku] = useState(INITIAL_PRODUCTS[0].sku);

  useEffect(() => {
    async function loadBackend() {
      try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setProducts(data.map((item: any, idx: number) => ({
              id: String(item.id),
              name: item.name,
              sku: item.sku || `TW-0${idx + 1}`,
              stock: item.stockQuantity ?? item.stock ?? 25,
              sold: 12 + idx * 4,
              reorderPoint: 10,
              price: item.price,
              scentType: item.category || item.scentType || 'Signature',
              orderStatus: (item.stockQuantity ?? 25) <= 10 ? 'Perlu Restock' : 'Siap Kirim'
            })));
          }
        }
      } catch (err) {
        // use initial fallback
      }
    }
    loadBackend();
  }, []);

  const activeProduct = useMemo(
    () => products.find((product) => product.sku === selectedSku) ?? products[0],
    [products, selectedSku]
  );

  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const totalSold = products.reduce((sum, product) => sum + product.sold, 0);
  const lowStockCount = products.filter((product) => product.stock <= product.reorderPoint).length;
  const pendingEstimate = products.reduce((sum, product) => sum + Math.max(0, product.sold - product.reorderPoint), 0);

  const adjustStock = (productId: string, delta: number) => {
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, stock: Math.max(0, product.stock + delta) } : product));
  };

  return (
    <main className="min-h-screen bg-stone-50 dark:bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.06),_transparent_50%),linear-gradient(180deg,_#09090b_0%,_#050505_100%)] text-stone-900 dark:text-stone-100 antialiased transition-colors duration-300">
      <section className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Link href="/" className="font-serif text-2xl tracking-[0.28em] font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
              TWINCE
            </Link>
            <p className="text-xs uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400 mt-2 font-semibold">Stok & Order Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-full border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/80 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-stone-800 dark:text-stone-200 hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 transition shadow-sm">
              Member Login
            </Link>
            <Link href="/" className="rounded-full bg-amber-500 dark:bg-amber-400 px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white dark:text-neutral-950 hover:bg-amber-600 dark:hover:bg-amber-300 transition shadow-md">
              Back to Store
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Total Stok', totalStock],
            ['Total Terjual', totalSold],
            ['Pending Estimate', pendingEstimate],
            ['Low Stock SKU', lowStockCount]
          ].map(([label, value]) => (
            <article key={label as string} className="rounded-2xl border border-stone-200 dark:border-neutral-800/80 bg-white dark:bg-neutral-900/60 p-6 shadow-sm dark:shadow-xl backdrop-blur-sm hover:border-amber-500/30 dark:hover:border-amber-400/30 transition-colors">
              <span className="text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400 block font-medium">{label as string}</span>
              <p className="mt-3 font-serif text-4xl text-amber-600 dark:text-amber-400 font-semibold">{String(value)}</p>
            </article>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1.35fr_0.95fr] gap-6">
          <section className="rounded-[2rem] border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/80 shadow-md dark:shadow-2xl p-6 md:p-8 backdrop-blur-md">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs uppercase tracking-[0.22em] font-bold text-amber-600 dark:text-amber-400 block">Katalog Koleksi TWINCE</span>
                <h2 className="font-serif text-3xl text-stone-900 dark:text-stone-100 font-light">Inventory & Stock Control</h2>
              </div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400 font-medium px-3 py-1 rounded-full border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-950">Active Catalog</span>
            </div>

            <div className="space-y-4">
              {products.map((product) => (
                <div key={product.id} className="rounded-2xl border border-stone-200 dark:border-neutral-800/80 p-5 bg-stone-50/80 dark:bg-neutral-950/70 hover:border-amber-500/30 dark:hover:border-amber-400/30 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <button onClick={() => setSelectedSku(product.sku)} className="text-left">
                      <div className="flex items-center gap-3">
                        <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100 font-medium">{product.name}</h3>
                        <span className="text-[10px] uppercase tracking-[0.14em] text-amber-600 dark:text-amber-400 font-mono font-semibold">{product.sku}</span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-2">{product.scentType} · Rp {product.price.toLocaleString('id-ID')}</p>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Status order: <span className="font-semibold text-stone-800 dark:text-stone-200">{product.orderStatus}</span></p>
                    </button>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">Stok</div>
                        <div className="font-serif text-2xl text-amber-600 dark:text-amber-400 font-bold">{product.stock}</div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => adjustStock(product.id, 1)} className="rounded-full border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-stone-800 dark:text-stone-200 hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 transition shadow-sm">+ Restock</button>
                        <button onClick={() => adjustStock(product.id, -1)} className="rounded-full border border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-stone-800 dark:text-stone-200 hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 transition shadow-sm">- Out</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-stone-200 dark:bg-neutral-800 overflow-hidden">
                    <div className={`h-full rounded-full ${product.stock <= product.reorderPoint ? 'bg-amber-500 dark:bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (product.stock / 15) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/80 shadow-md dark:shadow-2xl p-6 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400 font-semibold">Quick Action</p>
              <h2 className="font-serif text-2xl font-light mt-2 text-stone-900 dark:text-stone-100">{activeProduct.name}</h2>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-3 leading-relaxed font-light">
                Gunakan panel ini untuk memonitor dan menyesuaikan inventaris stok produk extrait de parfum secara real-time.
              </p>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <button onClick={() => adjustStock(activeProduct.id, 1)} className="rounded-full bg-amber-500 dark:bg-amber-400 text-white dark:text-neutral-950 px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] hover:bg-amber-600 dark:hover:bg-amber-300 transition shadow-md">
                  + Stok
                </button>
                <button onClick={() => adjustStock(activeProduct.id, -1)} className="rounded-full border border-stone-300 dark:border-neutral-700 bg-stone-100 dark:bg-neutral-900 px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] text-stone-800 dark:text-stone-200 hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 transition">
                  - Stok
                </button>
              </div>
              <div className="mt-5 rounded-2xl bg-stone-50 dark:bg-neutral-950/90 border border-stone-200 dark:border-neutral-800 p-4 text-sm">
                <p className="text-[11px] uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 font-medium">Detail</p>
                <p className="mt-2 font-semibold text-stone-900 dark:text-stone-100">{activeProduct.scentType}</p>
                <p className="text-stone-500 dark:text-stone-400 mt-1">SKU {activeProduct.sku}</p>
                <p className="text-stone-500 dark:text-stone-400">Stok {activeProduct.stock}</p>
                <p className="text-stone-500 dark:text-stone-400">Terjual {activeProduct.sold}</p>
                <p className="text-stone-500 dark:text-stone-400">Pending {Math.max(0, activeProduct.sold - activeProduct.reorderPoint)}</p>
              </div>
            </section>

            <section className="rounded-[2rem] border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/80 shadow-md dark:shadow-2xl p-6 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400 font-semibold">Order Feed</p>
              <h2 className="font-serif text-2xl font-light mt-2 text-stone-900 dark:text-stone-100">Pesanan terbaru</h2>
              <div className="space-y-3 mt-5">
                {INITIAL_ORDERS.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-stone-200 dark:border-neutral-800/80 bg-stone-50/80 dark:bg-neutral-950/70 p-4 hover:border-stone-300 dark:hover:border-neutral-700 transition">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100">{order.customer}</p>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{order.item} x{order.qty}</p>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.18em] rounded-full border border-stone-300 dark:border-neutral-700 bg-stone-100 dark:bg-neutral-900 text-stone-700 dark:text-stone-300 px-3 py-1 font-medium">{order.status}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
