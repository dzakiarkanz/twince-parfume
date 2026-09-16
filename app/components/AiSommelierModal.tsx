'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/product';

type Recommendation = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
};

type SommelierResult = {
  response: string;
  recommendedProduct: Recommendation;
};

type ConversationEntry = {
  role: 'user' | 'sommelier';
  content: string;
};

type AiSommelierModalProps = {
  onNotify?: (message: string) => void;
};

const QUICK_PROMPTS = [
  'Parfum untuk kencan malam',
  'Aroma segar untuk kerja siang',
  'Aroma vanila manis & intim',
  'Aroma wibawa untuk meeting formal'
];

export default function AiSommelierModal({ onNotify }: AiSommelierModalProps) {
  const { addToCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<SommelierResult | null>(null);
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (event: globalThis.MouseEvent) => {
      if (!draggingRef.current) return;
      const modal = windowRef.current;
      if (!modal) return;
      const baseLeft = 24;
      const baseBottom = 96;
      const minX = -baseLeft;
      const maxX = Math.max(minX, window.innerWidth - baseLeft - modal.offsetWidth);
      const baseTop = window.innerHeight - baseBottom - modal.offsetHeight;
      const minY = -baseTop;
      const maxY = Math.max(minY, window.innerHeight - baseBottom - modal.offsetHeight);
      setPosition({
        x: Math.min(maxX, Math.max(minX, event.clientX - dragOffset.current.x)),
        y: Math.min(maxY, Math.max(minY, event.clientY - dragOffset.current.y))
      });
    };
    const handleMouseUp = () => {
      draggingRef.current = false;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleDragStart = (event: MouseEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    draggingRef.current = true;
    dragOffset.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y
    };
    setIsDragging(true);
  };

  const handleReset = () => {
    setInputText('');
    setResult(null);
    setConversation([]);
    setError('');
    setIsLoading(false);
  };

  const askSommelier = async (prompt: string) => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isLoading) return;

    setInputText(trimmedPrompt);
    setError('');
    setIsLoading(true);
    setConversation((current) => [...current, { role: 'user', content: trimmedPrompt }]);
    try {
      const response = await fetch('/api/sommelier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmedPrompt })
      });
      const payload = await response.json() as SommelierResult & { error?: string };
      if (!response.ok) throw new Error(payload.error || 'Sommelier sedang tidak tersedia.');
      setResult(payload);
      setConversation((current) => [...current, { role: 'sommelier', content: payload.response }]);
      setInputText('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Sommelier sedang tidak tersedia.');
    } finally {
      setIsLoading(false);
    }
  };

  const addRecommendation = () => {
    if (!result) return;
    const product: Product | undefined = PRODUCTS.find((item) => item.id === result.recommendedProduct.id);
    if (!product) return;
    addToCart(product);
    onNotify?.(`${product.name} ditambahkan ke bag.`);
    setIsOpen(false);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-full border border-[#c5a059] bg-neutral-950/90 text-[#fef08a] dark:bg-black/95 dark:text-[#fde047] px-5 py-2.5 shadow-[0_4px_20px_rgba(197,160,89,0.35)] backdrop-blur-md transition-all duration-300 hover:border-amber-300 hover:shadow-[0_0_25px_rgba(197,160,89,0.55)] hover:scale-105"
          aria-label="Ask Artificial Intelligence"
        >
          {/* Ikon Robot AI Abstrak (Non-Humanoid) */}
          <svg
            className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300 flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2v3" />
            <circle cx="12" cy="2" r="0.75" fill="currentColor" />
            <rect x="4" y="5" width="16" height="14" rx="3" />
            <path d="M8 10.5h2.5M13.5 10.5H16" strokeWidth="2.2" />
            <path d="M9 15h6" />
            <path d="M2 11h2M20 11h2" />
          </svg>

          {/* Label Teks & Tipografi */}
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#e5c07b] transition-colors duration-300 group-hover:text-amber-200">
            <span className="inline sm:hidden">ASK AI</span>
            <span className="hidden sm:inline">ASK TO ARTIFICIAL INTELLIGENCE</span>
          </span>
        </button>
      )}

      {isOpen && (
        <div
          className={`fixed bottom-24 left-6 z-50 w-[380px] sm:w-[420px] ${isDragging ? 'cursor-grabbing' : ''}`}
          style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)`, willChange: 'transform' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-sommelier-title"
        >
          <div ref={windowRef} className="overflow-hidden rounded-xl border border-stone-200 dark:border-white/15 bg-white/95 dark:bg-neutral-950/95 text-stone-800 dark:text-neutral-300 shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <header onMouseDown={handleDragStart} className={`flex select-none items-start justify-between border-b border-stone-200 dark:border-white/10 px-5 py-5 ${isDragging ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing'}`}>
              <div><p className="text-[10px] uppercase tracking-[0.28em] text-amber-600 dark:text-amber-400 font-semibold">TWINCE Concierge</p><h2 id="ai-sommelier-title" className="mt-1 font-serif text-2xl text-stone-900 dark:text-white">AI Fragrance Sommelier</h2></div>
              <div className="flex items-center gap-4">
                <button type="button" onMouseDown={(event) => event.stopPropagation()} onClick={handleReset} title="Mulai Sesi Baru" aria-label="Mulai Sesi Baru" className="flex items-center gap-1.5 text-[10px] tracking-wider text-stone-500 dark:text-neutral-400 transition-colors hover:text-amber-600 dark:hover:text-amber-300"><i className="fa-solid fa-rotate-left" />Sesi Baru</button>
                <button type="button" onMouseDown={(event) => event.stopPropagation()} onClick={() => setIsOpen(false)} aria-label="Tutup AI Sommelier" className="text-xl text-stone-400 dark:text-neutral-500 transition hover:text-amber-600 dark:hover:text-amber-400"><i className="fa-solid fa-xmark" /></button>
              </div>
            </header>

            <div className="sommelier-scrollbar max-h-[70svh] space-y-5 overflow-y-auto px-5 py-5">
              <p className="text-sm leading-relaxed text-stone-600 dark:text-neutral-400">Ceritakan suasana, aktivitas, atau karakter yang ingin Anda pancarkan. Saya akan meracik arah aroma yang paling tepat.</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => <button key={prompt} type="button" onClick={() => askSommelier(prompt)} className="border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/[0.02] px-3 py-2 text-left text-[10px] text-stone-700 dark:text-neutral-300 rounded transition hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400">{prompt}</button>)}
              </div>

              {result && !isLoading && (
                <div className="border border-amber-500/40 dark:border-amber-400/30 bg-amber-50/50 dark:bg-white/[0.03] p-4 rounded-lg">
                  <p className="text-sm leading-relaxed text-stone-800 dark:text-neutral-200">{result.response}</p>
                  <div className="mt-4 flex gap-4 border-t border-amber-200 dark:border-white/10 pt-4">
                    <img src={result.recommendedProduct.image} alt={result.recommendedProduct.name} className="max-w-full h-20 w-16 object-cover rounded shadow-sm brightness-95 dark:brightness-90" />
                    <div className="min-w-0 flex-1"><p className="text-[10px] uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400 font-semibold">{result.recommendedProduct.category}</p><h3 className="font-serif text-xl text-stone-900 dark:text-white">{result.recommendedProduct.name}</h3><p className="mt-1 text-sm font-medium text-stone-700 dark:text-neutral-300">Rp {result.recommendedProduct.price.toLocaleString('id-ID')}</p><button type="button" onClick={addRecommendation} className="mt-3 w-full border border-amber-500 bg-amber-500 dark:border-amber-400 dark:bg-amber-400 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white dark:text-neutral-950 rounded transition hover:bg-amber-600 dark:hover:bg-transparent dark:hover:text-amber-400 shadow-sm">+ Tambahkan ke Bag</button></div>
                  </div>
                  <button type="button" onClick={handleReset} className="mt-2 w-full border border-stone-200 dark:border-white/10 py-2 text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-neutral-400 rounded transition-all hover:border-stone-400 dark:hover:border-white/20 hover:text-stone-900 dark:hover:text-white">↺ Cari Rekomendasi Lain</button>
                </div>
              )}
              {isLoading && <p className="border border-amber-400/30 bg-amber-50/40 dark:bg-transparent px-4 py-4 text-sm text-amber-600 dark:text-amber-400 rounded">Meracik rekomendasi aroma...</p>}
              {error && <p className="border border-red-400/30 bg-red-50/40 dark:bg-transparent px-4 py-4 text-sm text-red-600 dark:text-red-300 rounded">{error}</p>}

              <form onSubmit={(event) => { event.preventDefault(); void askSommelier(inputText); }} className="flex gap-2 border-t border-stone-200 dark:border-white/10 pt-5">
                <input value={inputText} onChange={(event) => setInputText(event.target.value)} placeholder="Contoh: aroma untuk makan malam..." className="min-w-0 flex-1 border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/[0.03] px-3 py-3 text-sm text-stone-900 dark:text-white rounded outline-none placeholder:text-stone-400 dark:placeholder:text-neutral-600 focus:border-amber-500 dark:focus:border-amber-400" aria-label="Pesan untuk AI Sommelier" />
                <button type="submit" disabled={isLoading || !inputText.trim()} className="border border-amber-500 dark:border-amber-400 px-4 text-[10px] uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 rounded transition hover:bg-amber-500 hover:text-white dark:hover:bg-amber-400 dark:hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40">Kirim</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
