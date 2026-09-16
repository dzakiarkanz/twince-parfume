// scripts/optimize-images.mjs
// Konversi semua JPG produk ke format WebP menggunakan sharp
// Jalankan dengan: node scripts/optimize-images.mjs

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_DIR = path.join(__dirname, '..', 'public', 'images', 'products');
const HERO_DIR = path.join(__dirname, '..', 'public', 'images', 'hero');

const WEBP_QUALITY = 82;  // Kualitas optimal: kompresi ~60-70% vs JPG tanpa kehilangan kualitas visual

async function convertToWebP(inputPath, outputPath, quality = WEBP_QUALITY) {
  const inputStat = fs.statSync(inputPath);
  const inputSizeKB = (inputStat.size / 1024).toFixed(0);

  await sharp(inputPath)
    .webp({ quality, effort: 6 })
    .toFile(outputPath);

  const outputStat = fs.statSync(outputPath);
  const outputSizeKB = (outputStat.size / 1024).toFixed(0);
  const saving = (100 - (outputStat.size / inputStat.size) * 100).toFixed(1);

  console.log(`✓ ${path.basename(inputPath)} → ${path.basename(outputPath)}`);
  console.log(`  ${inputSizeKB}KB → ${outputSizeKB}KB  (${saving}% lebih kecil)\n`);
}

async function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  const jpgFiles = files.filter(f => f.match(/\.(jpg|jpeg)$/i));

  if (jpgFiles.length === 0) {
    console.log(`No JPG files found in ${dir}`);
    return;
  }

  for (const file of jpgFiles) {
    const inputPath = path.join(dir, file);
    const outputPath = path.join(dir, file.replace(/\.(jpg|jpeg)$/i, '.webp'));
    await convertToWebP(inputPath, outputPath);
  }
}

async function main() {
  console.log('🖼️  TWINCE Image Optimizer — Konversi JPG → WebP\n');
  console.log('━'.repeat(55));
  console.log('\n📦 Mengkonversi gambar produk...\n');
  await processDirectory(INPUT_DIR);

  console.log('━'.repeat(55));
  console.log('\n🦸 Mengkonversi gambar hero...\n');
  await processDirectory(HERO_DIR);

  console.log('━'.repeat(55));
  console.log('\n✅ Selesai! Semua gambar telah dikonversi ke format WebP.\n');
}

main().catch(err => {
  console.error('❌ Error saat konversi:', err);
  process.exit(1);
});

