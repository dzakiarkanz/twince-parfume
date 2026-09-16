import { NextResponse } from 'next/server';
import { PRODUCTS } from '../../data/products';

type ScentRule = {
  productId: string;
  keywords: string[];
};

const INTENT_RULES: ScentRule[] = [
  {
    productId: '1', // Velvet Santal Extrait
    keywords: ['kayu', 'woody', 'sandalwood', 'cendana', 'wibawa', 'formal', 'elegan', 'rapat', 'kantor', 'iris', 'cardamom']
  },
  {
    productId: '2', // Oud Nocturne
    keywords: ['oud', 'gaharu', 'malam', 'smoky', 'berasap', 'misterius', 'gelap', 'pesta', 'gala', 'ambergris', 'leather', 'kulit']
  },
  {
    productId: '3', // Rose Imperiale
    keywords: ['mawar', 'rose', 'floral', 'bunga', 'romantis', 'kencan', 'pink pepper', 'anggun', 'cantik', 'feminin', 'lychee']
  },
  {
    productId: '4', // Citrus Bergamota
    keywords: ['segar', 'fresh', 'citrus', 'bergamot', 'siang', 'panas', 'energi', 'olahraga', 'cerah', 'lemon', 'neroli', 'vetiver']
  },
  {
    productId: '5', // Vanilla Bourbon Absolu
    keywords: ['vanila', 'vanilla', 'manis', 'gourmand', 'bourbon', 'rum', 'tonka', 'hangat', 'intim', 'pelukan', 'dessert', 'caramel']
  },
  {
    productId: '6', // Marine Sauvage
    keywords: ['laut', 'marine', 'pantai', 'ocean', 'garam', 'sea salt', 'sage', 'angin', 'santai', 'liburan', 'driftwood']
  },
  {
    productId: '7', // Matcha Euphoria
    keywords: ['matcha', 'teh', 'tea', 'tenang', 'meditasi', 'hijau', 'zen', 'white musk', 'fig', 'alam', 'teduh', 'sore']
  },
  {
    productId: '8', // Tobacco Cuir
    keywords: ['tembakau', 'tobacco', 'madu', 'honey', 'kulit', 'leather', 'cokelat', 'cacao', 'karismatik', 'maskulin', 'tegas', 'mewah']
  }
];

const RESPONSES: Record<string, string> = {
  '1': 'Untuk impresi yang penuh wibawa dan ketenangan aristokratik, saya merekomendasikan **Velvet Santal Extrait**. Paduan Australian Sandalwood dengan bedak iris Florentine dan kapulaga menciptakan aura berkelas tanpa perlu bersuara keras.',
  '2': 'Untuk suasana malam yang gelap, megah, dan memikat, pilihan sempurna Anda adalah **Oud Nocturne**. Lapisan gaharu berasap yang dipadukan dengan Tuscan leather dan sentuhan ambergris menyisakan jejak misterius yang tak terlupakan.',
  '3': 'Untuk momen romantis penuh keanggunan, saya merekomendasikan **Rose Imperiale**. Mahakarya mawar Damask segar yang dipadu dengan sensasi pink pepper dan kelembutan cashmeran memancarkan pesona cinta abadi.',
  '4': 'Untuk hari yang penuh energi dan sinar matahari, **Citrus Bergamota** adalah pilihan utama. Ledakan kesegaran bergamot Calabria berpadu kelopak neroli dan vetiver basah memberikan kesegaran murni yang sangat bersih.',
  '5': 'Jika Anda menyukai kehangatan manis yang adiktif dan menggoda, **Vanilla Bourbon Absolu** adalah jawabannya. Ekstrak vanila hitam Madagaskar dipadukan aged Caribbean rum dan tonka bean panggang menciptakan pelukan olfactive yang intim.',
  '6': 'Untuk nuansa bebas dan menyegarkan seperti angin pantai liar, **Marine Sauvage** menghadirkan aroma garam samudra, sage mineral, dan driftwood pesisir yang sejuk dan menenangkan jiwa.',
  '7': 'Untuk ketenangan pikiran dan vibe meditatif yang bersih, **Matcha Euphoria** mempertemukan serbuk matcha seremonial Uji Jepang dengan daun ara hijau dan selimut white musk yang sangat halus.',
  '8': 'Bagi Anda yang ingin menegaskan kepemimpinan dan kharisma tinggi, **Tobacco Cuir** memadukan tembakau Virginia kering, madu liar manis, dan dark cacao pahit dalam balutan kulit antik mewah.'
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: unknown };
    const message = typeof body.message === 'string' ? body.message.trim().toLowerCase() : '';

    if (!message) {
      return NextResponse.json({ error: 'Pertanyaan tidak boleh kosong.' }, { status: 400 });
    }

    // Skor kecocokan berdasarkan kata kunci
    const scores = INTENT_RULES.map((rule) => ({
      productId: rule.productId,
      score: rule.keywords.reduce((total, keyword) => total + (message.includes(keyword) ? 1 : 0), 0)
    }));

    // Ambil rekomendasi skor tertinggi
    scores.sort((left, right) => right.score - left.score);
    const topScorer = scores[0];

    // Jika tidak ada kata kunci yang cocok sama sekali, gunakan varian signature (Velvet Santal atau acak terarah)
    const selectedId = topScorer.score > 0 ? topScorer.productId : '1';
    const product = PRODUCTS.find((item) => String(item.id) === selectedId) || PRODUCTS[0];

    const responseText = RESPONSES[product.id] || RESPONSES['1'];

    return NextResponse.json({
      response: responseText,
      recommendedProduct: {
        id: String(product.id),
        name: product.name,
        category: product.scentType,
        price: product.price,
        image: product.imageUrl || product.image
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Concierge AI sedang menyiapkan rekomendasi.' }, { status: 500 });
  }
}

