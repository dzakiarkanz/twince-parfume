'use client';

import { useState } from 'react';
import type { Product } from '../types/product';

type ScentFinderModalProps = {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onAddToCart: (product: Product) => void;
};

const QUESTIONS = [
  {
    title: 'Waktu/Aktivitas Utama',
    question: 'Kapan Anda paling sering mengenakan parfum?',
    options: [['Siang Hari', 'day', 'fa-sun'], ['Kantor/Formal', 'formal', 'fa-briefcase'], ['Malam/Kencan', 'night', 'fa-moon'], ['Santai', 'casual', 'fa-leaf']]
  },
  {
    title: 'Karakter Aroma Pilihan',
    question: 'Karakter aroma mana yang paling menggambarkan Anda?',
    options: [['Segar & Dingin', 'fresh', 'fa-wind'], ['Mewah & Kayu Berasap', 'woody', 'fa-tree'], ['Misterius & Floral Manis', 'mysterious', 'fa-eye'], ['Tenang & Alami', 'earthy', 'fa-spa']]
  },
  {
    title: 'Kesan yang Dicari',
    question: 'Kesan apa yang ingin Anda tinggalkan?',
    options: [['Enerjik', 'energetic', 'fa-bolt'], ['Berwibawa', 'authoritative', 'fa-crown'], ['Memikat', 'captivating', 'fa-star'], ['Santai', 'relaxed', 'fa-feather']]
  }
] as const;

const MATCHES: Record<string, string> = {
  day: '4', formal: '1', night: '2', casual: '6',
  fresh: '4', woody: '1', mysterious: '2', earthy: '7',
  energetic: '4', authoritative: '1', captivating: '3', relaxed: '6'
};

const REASONS: Record<string, string> = {
  '1': 'Velvet Santal Extrait menghadirkan kehangatan sandalwood Australia, rempah kapulaga aromatik, dan bedak iris yang sangat berwibawa.',
  '2': 'Oud Nocturne memadukan intensitas gaharu berasap, tuscan leather, dan ambergris untuk jejak aroma malam yang memikat dan misterius.',
  '3': 'Rose Imperiale memancarkan pesona mawar Damask segar dengan sengatan pink pepper dan kelembutan cashmeran yang tak terlupakan.',
  '4': 'Citrus Bergamota menyatukan bergamot Calabria dan neroli untuk ledakan kesegaran elegan yang membangkitkan energi murni.',
  '5': 'Vanilla Bourbon Absolu memberikan kelembutan vanila hitam Madagaskar, aged rum, dan tonka bean yang manis menggoda.',
  '6': 'Marine Sauvage membawa embusan garam samudra, sage mineral, dan driftwood pesisir pantai yang sejuk dan menenangkan.',
  '7': 'Matcha Euphoria menghadirkan ketenangan meditatif serbuk matcha seremonial Jepang, fig leaf, dan white musk yang bersih.',
  '8': 'Tobacco Cuir memancarkan wibawa karismatik tembakau Virginia kering berpadu madu liar dan bitter cacao.'
};

export default function ScentFinderModal({ isOpen, products, onClose, onAddToCart }: ScentFinderModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);

  if (!isOpen) return null;

  const score = answers.reduce<Record<string, number>>((result, answer) => {
    const productId = MATCHES[answer];
    if (productId) result[productId] = (result[productId] || 0) + 1;
    return result;
  }, {});
  const recommendedId = Object.entries(score).sort(([, left], [, right]) => right - left)[0]?.[0] || '1';
  const recommended = products.find((product) => String(product.id) === recommendedId) || products[0];
  const completed = answers.length === QUESTIONS.length;

  const choose = (answer: string) => {
    setAnswers((current) => [...current.slice(0, step), answer]);
    if (step < QUESTIONS.length - 1) setStep(step + 1);
  };

  const reset = () => {
    setAnswers([]);
    setStep(0);
  };

  const close = () => {
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="scent-finder-title">
      <div className="relative max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-neutral-950 text-stone-800 dark:text-neutral-300 shadow-2xl">
        <button type="button" onClick={close} aria-label="Tutup Scent Finder" className="absolute right-5 top-5 z-10 text-xl text-stone-400 dark:text-neutral-500 transition hover:text-amber-600 dark:hover:text-amber-400"><i className="fa-solid fa-xmark" /></button>
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-8 flex items-start justify-between gap-4 pr-8">
            <div><p className="text-[10px] uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold">TWINCE Scent Finder</p><h2 id="scent-finder-title" className="mt-2 font-serif text-3xl text-stone-900 dark:text-white sm:text-4xl">Temukan aroma Anda</h2></div>
            <span className="text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-neutral-500">{completed ? 'Hasil' : `Step ${step + 1}/3`}</span>
          </div>

          {!completed ? (
            <div>
              <div className="mb-8 h-px bg-stone-200 dark:bg-white/10"><div className="h-px bg-amber-500 dark:bg-amber-400 transition-all duration-500" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} /></div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400 font-semibold">{QUESTIONS[step].title}</p>
              <h3 className="max-w-2xl font-serif text-2xl leading-tight text-stone-900 dark:text-white sm:text-3xl">{QUESTIONS[step].question}</h3>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {QUESTIONS[step].options.map(([label, value, icon]) => (
                  <button key={value} type="button" onClick={() => choose(value)} className="group flex items-center gap-4 border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/[0.02] p-5 text-left rounded-xl transition hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-50 dark:hover:border-amber-400/70 dark:hover:bg-amber-400/10"><i className={`fa-solid ${icon} w-5 text-center text-amber-600 dark:text-amber-400`} /><span className="text-sm text-stone-800 dark:text-neutral-200 group-hover:text-stone-900 dark:group-hover:text-white font-medium">{label}</span></button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-amber-600 dark:text-amber-400 font-semibold">Rekomendasi untuk Anda</p>
              <div className="mt-6 grid items-center gap-8 border border-stone-200 dark:border-white/10 bg-stone-50/80 dark:bg-white/[0.03] p-5 sm:grid-cols-[minmax(0,220px)_1fr] sm:p-7 rounded-2xl">
                <img src={recommended.image} alt={recommended.name} className="max-w-full h-auto aspect-square w-full object-cover rounded-xl shadow-sm brightness-95 dark:brightness-90" />
                <div><span className="text-[10px] uppercase tracking-[0.24em] text-stone-500 dark:text-neutral-500">{recommended.scentType} · Extrait de Parfum</span><h3 className="mt-2 font-serif text-4xl text-stone-900 dark:text-white">{recommended.name}</h3><p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-neutral-300">{REASONS[recommended.id] || REASONS[recommendedId] || recommended.desc}</p><p className="mt-4 font-serif text-xl font-semibold text-amber-600 dark:text-amber-400">Rp {recommended.price.toLocaleString('id-ID')}</p><button type="button" onClick={() => { onAddToCart(recommended); close(); }} className="mt-6 border border-amber-500 bg-amber-500 dark:border-amber-400 dark:bg-amber-400 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white dark:text-neutral-950 rounded-lg transition hover:bg-amber-600 dark:hover:bg-transparent dark:hover:text-amber-400 shadow-md">+ Tambahkan ke Bag</button></div>
              </div>
              <button type="button" onClick={reset} className="mt-6 text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-neutral-500 transition hover:text-amber-600 dark:hover:text-amber-400">Ulangi Kuis</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
