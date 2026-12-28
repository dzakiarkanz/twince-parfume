'use client';

import Link from 'next/link';
import { useState } from 'react';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState('');

  return (
    <main className="min-h-screen bg-stone-50 dark:bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.06),_transparent_50%),linear-gradient(180deg,_#09090b_0%,_#050505_100%)] text-stone-900 dark:text-stone-100 antialiased transition-colors duration-300">
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl tracking-[0.28em] font-bold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
            TWINCE
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xs uppercase tracking-[0.2em] font-semibold text-stone-600 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
              Dashboard Stok
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center mt-10">
          <div className="space-y-8">
            <div className="space-y-4 max-w-xl">
              <span className="text-xs uppercase tracking-[0.28em] font-bold text-amber-600 dark:text-amber-400 block">Member Access</span>
              <h1 className="font-serif text-4xl md:text-6xl font-light leading-tight text-stone-900 dark:text-stone-100">
                Masuk ke ruang member parfum TWINCE.
              </h1>
              <p className="text-sm md:text-base text-stone-600 dark:text-stone-300 leading-relaxed font-light">
                Login ini dipakai untuk akses awal member, preview katalog eksklusif, dan rujukan ke dashboard stok/order saat bisnis mulai bertumbuh.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {[
                ['Akses cepat', 'Masuk tanpa flow ribet untuk calon pembeli serius.'],
                ['Preview member', 'Lihat varian, stok, dan status order awal.'],
                ['Siap scaling', 'Fondasi untuk CRM dan loyalty di fase berikutnya.']
              ].map(([title, copy]) => (
                <article key={title} className="rounded-2xl border border-stone-200 dark:border-neutral-800/80 bg-white dark:bg-neutral-900/60 p-5 shadow-sm dark:shadow-xl backdrop-blur-sm hover:border-amber-500/40 dark:hover:border-amber-400/40 transition-colors">
                  <h2 className="font-serif text-lg mb-2 text-stone-900 dark:text-stone-100 font-medium">{title}</h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-light">{copy}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/80 shadow-xl dark:shadow-2xl p-6 md:p-8 backdrop-blur-md">
            <div className="space-y-2 mb-8">
              <span className="text-xs uppercase tracking-[0.24em] font-bold text-amber-600 dark:text-amber-400 block">Login Member</span>
              <h2 className="font-serif text-3xl text-stone-900 dark:text-stone-100 font-light">Masuk ke akun Anda</h2>
            </div>

            <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); setNotice('Login member belum tersedia. Masih tahap demo.'); }}>
              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-700 dark:text-stone-300">Email</span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  placeholder="nama@domain.com"
                  className="w-full rounded-2xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-950/90 px-4 py-3 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-neutral-500 outline-none transition focus:border-amber-500 dark:focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-700 dark:text-stone-300">Password</span>
                <input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-950/90 px-4 py-3 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-neutral-500 outline-none transition focus:border-amber-500 dark:focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </label>

              <div className="flex items-center justify-between gap-4 pt-1 text-sm">
                <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
                  <input
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    type="checkbox"
                    className="rounded border-stone-300 dark:border-neutral-700 bg-stone-100 dark:bg-neutral-950 text-amber-500 dark:text-amber-400 focus:ring-amber-400 focus:ring-offset-stone-100 dark:focus:ring-offset-neutral-900"
                  />
                  Ingat saya
                </label>
                <a href="#" className="text-stone-500 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Lupa password?
                </a>
              </div>

              {notice && <p role="status" className="text-sm text-amber-700 dark:text-amber-400">{notice}</p>}

              <div className="pt-2 space-y-3">
                <button
                  type="submit"
                  className="w-full rounded-full bg-amber-500 dark:bg-amber-400 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white dark:text-neutral-950 transition hover:bg-amber-600 dark:hover:bg-amber-300 shadow-md"
                >
                  Masuk Member
                </button>
                <Link
                  href="/dashboard"
                  className="block w-full rounded-full border border-stone-300 dark:border-neutral-700 bg-stone-100 dark:bg-neutral-900 px-5 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-stone-800 dark:text-stone-200 transition hover:border-amber-500 hover:text-amber-600 dark:hover:border-amber-400 dark:hover:text-amber-400 hover:bg-stone-200 dark:hover:bg-neutral-800"
                >
                  Buka Dashboard Demo
                </Link>
              </div>
            </form>

            <p className="mt-6 text-[11px] leading-relaxed text-stone-500">
              Demo login ini disiapkan untuk fase awal. Saat siap live, Anda bisa sambungkan OAuth, CRM, atau member portal.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
