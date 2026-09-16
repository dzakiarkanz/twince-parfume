'use client';

import { useState, useEffect } from 'react';

export type TrackedOrder = {
  orderId: string;
  customerName: string;
  items: { name: string; quantity: number; price: number }[];
  totalPrice: number;
  paymentMethod: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  trackingNumber: string;
  courier: string;
  createdAt: string;
  shippingAddress: string;
};

type OrderTrackingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  initialOrderId?: string;
};

const DEFAULT_ORDERS: Record<string, TrackedOrder> = {
  'TW-2001': {
    orderId: 'TW-2001',
    customerName: 'Alya M.',
    items: [{ name: 'Velvet Santal Extrait', quantity: 1, price: 1450000 }],
    totalPrice: 1450000,
    paymentMethod: 'QRIS Instant',
    status: 'SHIPPED',
    trackingNumber: 'TW-JNE-882910394',
    courier: 'JNE Express Reguler',
    createdAt: '2026-09-15 14:20 WIB',
    shippingAddress: 'Kebayoran Baru, Jakarta Selatan'
  },
  'TW-2002': {
    orderId: 'TW-2002',
    customerName: 'Raka Pratama',
    items: [{ name: 'Oud Nocturne', quantity: 1, price: 1850000 }],
    totalPrice: 1850000,
    paymentMethod: 'BCA Virtual Account',
    status: 'PROCESSING',
    trackingNumber: 'Sedang Disiapkan di Laboratorium TWINCE',
    courier: 'SiCepat Best',
    createdAt: '2026-09-16 09:15 WIB',
    shippingAddress: 'Gubeng, Surabaya'
  }
};

export default function OrderTrackingModal({
  isOpen,
  onClose,
  initialOrderId = ''
}: OrderTrackingModalProps) {
  const [searchId, setSearchId] = useState(initialOrderId);
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [recentOrders, setRecentOrders] = useState<TrackedOrder[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Load recent orders from localStorage
      try {
        const stored = localStorage.getItem('twince_recent_orders');
        if (stored) {
          const parsed = JSON.parse(stored) as TrackedOrder[];
          setRecentOrders(parsed);
          if (initialOrderId) {
            const found = parsed.find((o) => o.orderId.toLowerCase() === initialOrderId.toLowerCase());
            if (found) {
              setTrackedOrder(found);
              setSearchId(initialOrderId);
              return;
            }
          }
        }
      } catch (err) {
        console.warn('Gagal membaca recent orders:', err);
      }

      if (initialOrderId) {
        handleSearch(initialOrderId);
      }
    } else {
      setErrorMsg('');
    }
  }, [isOpen, initialOrderId]);

  const handleSearch = (idToSearch?: string) => {
    const query = (idToSearch || searchId).trim().toUpperCase();
    if (!query) {
      setErrorMsg('Silakan masukkan Nomor Pesanan Anda.');
      return;
    }

    setErrorMsg('');

    // Check localStorage first
    try {
      const stored = localStorage.getItem('twince_recent_orders');
      if (stored) {
        const parsed = JSON.parse(stored) as TrackedOrder[];
        const found = parsed.find(
          (o) =>
            o.orderId.toUpperCase() === query ||
            o.orderId.toUpperCase() === `ORD-${query}` ||
            `ORD-${o.orderId.toUpperCase()}` === query
        );
        if (found) {
          setTrackedOrder(found);
          return;
        }
      }
    } catch (e) {
      // fallback
    }

    // Check sample defaults
    const cleaned = query.replace('ORD-', '');
    if (DEFAULT_ORDERS[cleaned] || DEFAULT_ORDERS[query]) {
      setTrackedOrder(DEFAULT_ORDERS[cleaned] || DEFAULT_ORDERS[query]);
      return;
    }

    // If matches standard generated ORD format, generate dynamic confirmed order view
    if (query.startsWith('ORD-') || /^\d{6,}$/.test(query)) {
      const formattedId = query.startsWith('ORD-') ? query : `ORD-${query}`;
      const simulatedOrder: TrackedOrder = {
        orderId: formattedId,
        customerName: 'Pelanggan TWINCE',
        items: [{ name: 'Extrait de Parfum Koleksi Signature', quantity: 1, price: 1450000 }],
        totalPrice: 1450000,
        paymentMethod: 'QRIS / Transfer Terverifikasi',
        status: 'PROCESSING',
        trackingNumber: `TW-EXP-${Math.floor(100000000 + Math.random() * 900000000)}`,
        courier: 'JNE Express (Dalam Proses Quality Check & Wax Seal)',
        createdAt: 'Hari ini (Waktu Pemesanan)',
        shippingAddress: 'Alamat Pengiriman Terdaftar'
      };
      setTrackedOrder(simulatedOrder);
      return;
    }

    setErrorMsg('Nomor pesanan tidak ditemukan. Mohon periksa kembali nomor pesanan (Contoh: ORD-123456 atau TW-2001).');
  };

  if (!isOpen) return null;

  const steps = [
    { key: 'PENDING', label: 'Pesanan Diterima', desc: 'Menunggu verifikasi pembayaran', icon: 'fa-receipt' },
    { key: 'PROCESSING', label: 'Quality Check & Packing', desc: 'Penyegelan botol dengan wax seal TWINCE', icon: 'fa-box-archive' },
    { key: 'SHIPPED', label: 'Dalam Pengiriman', desc: 'Diserahkan ke kurir ekspedisi', icon: 'fa-truck-fast' },
    { key: 'DELIVERED', label: 'Pesanan Tiba', desc: 'Diterima oleh pemesan dengan aman', icon: 'fa-circle-check' }
  ];

  const getStepIndex = (status: TrackedOrder['status']) => {
    switch (status) {
      case 'PENDING': return 0;
      case 'PROCESSING': return 1;
      case 'SHIPPED': return 2;
      case 'DELIVERED': return 3;
      default: return 1;
    }
  };

  const activeStepIdx = trackedOrder ? getStepIndex(trackedOrder.status) : 0;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6 backdrop-blur-md bg-black/60 transition-opacity duration-300 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-stone-900 dark:text-stone-100 shadow-2xl transition-all duration-300 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-stone-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-bold block mb-1">
              TWINCE Concierge Service
            </span>
            <h2 id="tracking-modal-title" className="font-serif text-2xl text-stone-900 dark:text-white font-medium">
              Pelacakan Pesanan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pelacakan pesanan"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 dark:bg-neutral-900 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition"
          >
            <i className="fa-solid fa-xmark text-base" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-8">
          {/* Search Box */}
          <div className="space-y-2">
            <label htmlFor="order-search-input" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Masukkan Nomor Pesanan (Order ID)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <i className="fa-solid fa-hashtag absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm" />
                <input
                  id="order-search-input"
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Contoh: ORD-849201 atau TW-2001"
                  className="w-full pl-11 pr-4 py-3 text-sm rounded-xl border border-stone-300 dark:border-neutral-700 bg-stone-50 dark:bg-neutral-900 text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 uppercase font-mono tracking-wider"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSearch()}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-md flex items-center gap-2"
              >
                <i className="fa-solid fa-magnifying-glass" />
                Lacak
              </button>
            </div>
            {errorMsg && <p className="text-xs text-rose-500 font-medium mt-2">{errorMsg}</p>}
          </div>

          {/* Tracked Order Details */}
          {trackedOrder ? (
            <div className="space-y-6 pt-4 border-t border-stone-200 dark:border-neutral-800 animate-fade-in">
              {/* Status Header Badge */}
              <div className="bg-stone-50 dark:bg-neutral-900/90 rounded-2xl p-5 border border-stone-200 dark:border-neutral-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                    Nomor Pesanan Terdaftar
                  </span>
                  <p className="font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                    {trackedOrder.orderId}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Tanggal Order: {trackedOrder.createdAt}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    {trackedOrder.status === 'PROCESSING' ? 'Sedang Diproses' : trackedOrder.status === 'SHIPPED' ? 'Dalam Perjalanan' : trackedOrder.status === 'DELIVERED' ? 'Telah Tiba' : 'Menunggu Konfirmasi'}
                  </span>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="py-2">
                <div className="relative flex justify-between">
                  {/* Connecting Line */}
                  <div className="absolute top-5 left-6 right-6 h-0.5 bg-stone-200 dark:bg-neutral-800 -z-0">
                    <div
                      className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-700"
                      style={{ width: `${(activeStepIdx / (steps.length - 1)) * 100}%` }}
                    />
                  </div>

                  {steps.map((step, idx) => {
                    const isDone = idx <= activeStepIdx;
                    const isCurrent = idx === activeStepIdx;
                    return (
                      <div key={step.key} className="flex flex-col items-center text-center relative z-10 w-1/4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${
                            isDone
                              ? 'bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/30'
                              : 'bg-stone-100 dark:bg-neutral-900 border border-stone-300 dark:border-neutral-700 text-stone-400'
                          } ${isCurrent ? 'ring-4 ring-amber-400/20 scale-110' : ''}`}
                        >
                          <i className={`fa-solid ${step.icon}`} />
                        </div>
                        <span className={`text-[11px] font-semibold mt-2.5 leading-tight ${isDone ? 'text-stone-900 dark:text-white' : 'text-stone-400 dark:text-stone-600'}`}>
                          {step.label}
                        </span>
                        <span className="text-[9px] text-stone-500 dark:text-stone-400 mt-1 hidden sm:block">
                          {step.desc}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shipping & Courier Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-stone-50 dark:bg-neutral-900/60 p-4 rounded-xl border border-stone-200 dark:border-neutral-800 space-y-1.5">
                  <span className="text-stone-400 uppercase tracking-wider font-semibold block text-[10px]">
                    Ekspedisi & Nomor Resi
                  </span>
                  <p className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                    <i className="fa-solid fa-box text-amber-500" /> {trackedOrder.courier}
                  </p>
                  <p className="font-mono text-amber-600 dark:text-amber-400 font-bold tracking-wider">
                    {trackedOrder.trackingNumber}
                  </p>
                </div>
                <div className="bg-stone-50 dark:bg-neutral-900/60 p-4 rounded-xl border border-stone-200 dark:border-neutral-800 space-y-1.5">
                  <span className="text-stone-400 uppercase tracking-wider font-semibold block text-[10px]">
                    Tujuan Pengiriman
                  </span>
                  <p className="font-semibold text-stone-800 dark:text-stone-200">
                    {trackedOrder.customerName}
                  </p>
                  <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                    {trackedOrder.shippingAddress}
                  </p>
                </div>
              </div>

              {/* Items Summary */}
              <div className="border-t border-stone-200 dark:border-neutral-800 pt-4">
                <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block mb-3">
                  Rincian Produk
                </span>
                <div className="space-y-2">
                  {trackedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <span className="text-stone-800 dark:text-stone-200 font-medium">
                        {it.name} <span className="text-stone-400">×{it.quantity}</span>
                      </span>
                      <span className="font-semibold text-stone-900 dark:text-white">
                        Rp {(it.price * it.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center text-sm font-bold border-t border-dashed border-stone-200 dark:border-neutral-800 pt-2 text-stone-900 dark:text-white">
                    <span>Total Pembayaran</span>
                    <span className="text-amber-600 dark:text-amber-400">
                      Rp {trackedOrder.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            recentOrders.length > 0 && (
              <div className="space-y-3 pt-2">
                <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                  Pesanan Terakhir di Perangkat Ini
                </span>
                <div className="grid gap-2">
                  {recentOrders.map((ro) => (
                    <button
                      key={ro.orderId}
                      type="button"
                      onClick={() => handleSearch(ro.orderId)}
                      className="w-full text-left p-3 rounded-xl border border-stone-200 dark:border-neutral-800 hover:border-amber-500/60 bg-stone-50 dark:bg-neutral-900/60 transition flex justify-between items-center text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                          {ro.orderId}
                        </span>
                        <p className="text-stone-500 dark:text-stone-400 mt-0.5">
                          {ro.items[0]?.name} {ro.items.length > 1 ? `+${ro.items.length - 1} lainnya` : ''}
                        </p>
                      </div>
                      <span className="text-stone-400 text-xs flex items-center gap-1">
                        Lihat Status <i className="fa-solid fa-chevron-right text-[10px]" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

