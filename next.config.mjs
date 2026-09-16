/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Menonaktifkan worker threads paralel untuk mencegah race condition
    // pada Next.js 14 saat "Collecting page data" di Windows
    workerThreads: false,
    cpus: 1
  },
  // Matikan outputFileTracing agar tidak gagal di Windows (ENOENT _not-found page.js.nft.json)
  outputFileTracing: false
};

export default nextConfig;
