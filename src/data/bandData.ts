export interface Track {
  id: string;
  albumId: string;
  trackId: string;
  number: string;
  title: string;
  album: 'Parasite' | 'Self Titled' | 'PROMO 2025';
  year: string;
  durationSec: number;
  bpm: number;
  chordProgression: number[];
  leadRiff: number[];
  lyricsExcerpt: string;
  bandcampUrl: string;
  audioSrc: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Panggung' | 'Studio' | 'Arsip';
  date: string;
  location: string;
  photographer: string;
  imageSrc: string;
}

export interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageSrc: string;
  secondaryImageSrc?: string;
  sizes?: string[];
  colors?: string[];
  stockLabel: string;
}

export interface TourDate {
  id: string;
  date: string;
  day: string;
  city: string;
  venue: string;
  supportingActs: string;
  status: 'Tersedia' | 'Terbatas' | 'Habis';
}

export interface BandMember {
  name: string;
  role: string;
  since: string;
  gear: string;
}

export const BAND_INFO = {
  name: 'FLOOD',
  origin: 'Depok, Indonesia',
  formed: '2024',
  tagline: 'Fed Up and Restless.',
  description:
    'FLOOD adalah unit hardcore punk / stomping punk asal Depok, Indonesia. Seluruh rilisan fisik mulai dari PROMO 2025, Self Titled, hingga Parasite EP dikerjakan secara mandiri bersama jaringan kolektif dan label independen lintas negara.',
  secondaryDescription:
    'Direkam di Blackant Studio, Plug Records, Loftvilles Room, dan D Studio Depok. Mixed & mastered di Rumah Musim Dingin.',
  email: 'booking@floodarchive.id',
  instagram: '@floodarchive_',
  instagramUrl: 'https://www.instagram.com/floodarchive_/',
  instagramMerchPostUrl: 'https://www.instagram.com/p/DgMXI5lH7cv/',
  merchCampaignNote:
    'Pre-order EP kedua "PARASITE" resmi dibuka hingga 10 Desember 2026. Sebagian keuntungan dari pre-order ini digunakan untuk membiayai kebutuhan tur mendatang. Untuk wilayah Hong Kong dan Asia sekitarnya, silakan hubungi Mouhoi.',
  whatsappNumber: '6281234567890',
  bandcampUrl: 'https://floodarchive.bandcamp.com/music',
};

export interface WhatsAppOrderItem {
  name: string;
  color?: string;
  size?: string;
  quantity: number;
  price: number;
}

export function buildMerchWhatsAppUrl(
  items: WhatsAppOrderItem[],
  customer?: { name?: string; address?: string; notes?: string }
): string {
  const lines: string[] = ['Halo FLOOD, saya mau pre-order merch PARASITE:'];

  for (const entry of items) {
    const details = [
      entry.color ? `Warna ${entry.color}` : null,
      entry.size ? `Ukuran ${entry.size}` : null,
    ]
      .filter(Boolean)
      .join(', ');
    const detailText = details ? ` (${details})` : '';
    const lineTotal = formatRupiah(entry.price * entry.quantity);
    lines.push(`- ${entry.name}${detailText} x${entry.quantity} = ${lineTotal}`);
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  lines.push(`Total: ${formatRupiah(total)}`);

  if (customer?.name?.trim()) {
    lines.push(`Nama: ${customer.name.trim()}`);
  }
  if (customer?.address?.trim()) {
    lines.push(`Alamat: ${customer.address.trim()}`);
  }
  if (customer?.notes?.trim()) {
    lines.push(`Catatan: ${customer.notes.trim()}`);
  }

  return `https://wa.me/${BAND_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const BAND_MEMBERS: BandMember[] = [
  {
    name: 'Parasite EP (2026)',
    role: 'Perkara Records (ID) · Mouhoi Records (HK) · Ribot Records (CAT)',
    since: 'Nov 2026',
    gear: 'Blackant Studio · Rumah Musim Dingin',
  },
  {
    name: 'Self Titled EP (2026)',
    role: 'Perkara Records (ID) · Hatecribs (MY) · Pasidaryk (LT)',
    since: 'Jun 2026',
    gear: 'Plug Records · Loftvilles Room',
  },
  {
    name: 'PROMO 2025',
    role: 'Live Demo Session — Executed Imperfectly',
    since: 'Des 2025',
    gear: 'D Studio, Depok, Indonesia',
  },
];

export const TRACKS: Track[] = [
  {
    id: 'burn-babylon-now',
    albumId: '3853783695',
    trackId: '2790934768',
    number: '01',
    title: 'Burn Babylon Now',
    album: 'Parasite',
    year: '2026',
    durationSec: 93,
    bpm: 176,
    chordProgression: [40, 45, 43, 47],
    leadRiff: [12, 15, 14, 12, 10, 12, 14, 15],
    lyricsExcerpt: 'Parasite — direkam di Blackant Studio, mixed & mastered di Rumah Musim Dingin.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/parasite',
    audioSrc: '/audio/01-burn-babylon-now.mp3',
  },
  {
    id: 'a-track-for-parasite',
    albumId: '3853783695',
    trackId: '2907432471',
    number: '02',
    title: 'A Track For Parasite',
    album: 'Parasite',
    year: '2026',
    durationSec: 90,
    bpm: 172,
    chordProgression: [45, 48, 43, 40],
    leadRiff: [12, 12, 15, 14, 12, 10, 7, 12],
    lyricsExcerpt: 'Same as you, we hate it too.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/parasite',
    audioSrc: '/audio/02-a-track-for-parasite.mp3',
  },
  {
    id: 'not-for-shill',
    albumId: '3853783695',
    trackId: '2633917531',
    number: '03',
    title: 'Not For Shill',
    album: 'Parasite',
    year: '2026',
    durationSec: 102,
    bpm: 168,
    chordProgression: [43, 48, 50, 48],
    leadRiff: [12, 14, 16, 14, 12, 12, 19, 16],
    lyricsExcerpt: 'Parasite EP · Perkara Records / Mouhoi Records.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/parasite',
    audioSrc: '/audio/03-not-for-shill.mp3',
  },
  {
    id: 'safe',
    albumId: '3853783695',
    trackId: '1370414756',
    number: '04',
    title: 'Safe?',
    album: 'Parasite',
    year: '2026',
    durationSec: 72,
    bpm: 184,
    chordProgression: [40, 43, 45, 41],
    leadRiff: [12, 10, 12, 15, 14, 12, 10, 7],
    lyricsExcerpt: 'Trek penutup dari EP Parasite (2026).',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/parasite',
    audioSrc: '/audio/04-safe.mp3',
  },
  {
    id: 'dont-care',
    albumId: '2041470004',
    trackId: '100847247',
    number: '05',
    title: "Don't Care",
    album: 'Self Titled',
    year: '2026',
    durationSec: 100,
    bpm: 170,
    chordProgression: [40, 45, 43, 47],
    leadRiff: [12, 15, 14, 12, 10, 12, 14, 15],
    lyricsExcerpt: 'Self Titled EP · Direkam di Plug Records & Loftvilles Room.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/self-titled',
    audioSrc: '/audio/05-dont-care.mp3',
  },
  {
    id: 'brutality-gang',
    albumId: '2041470004',
    trackId: '2167275866',
    number: '06',
    title: 'Brutality Gang',
    album: 'Self Titled',
    year: '2026',
    durationSec: 54,
    bpm: 192,
    chordProgression: [45, 48, 43, 40],
    leadRiff: [12, 12, 15, 14, 12, 10, 7, 12],
    lyricsExcerpt: 'There is nothing left for us to believe in anymore.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/self-titled',
    audioSrc: '/audio/06-brutality-gang.mp3',
  },
  {
    id: 'death-is-clear',
    albumId: '2041470004',
    trackId: '2029374559',
    number: '07',
    title: 'Death Is Clear',
    album: 'Self Titled',
    year: '2026',
    durationSec: 73,
    bpm: 178,
    chordProgression: [43, 48, 50, 48],
    leadRiff: [12, 14, 16, 14, 12, 12, 19, 16],
    lyricsExcerpt: 'Self Titled EP · Perkara Records / Hatecribs Records / Pasidaryk Records.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/self-titled',
    audioSrc: '/audio/07-death-is-clear.mp3',
  },
  {
    id: 'consume-it',
    albumId: '2041470004',
    trackId: '2233747243',
    number: '08',
    title: 'Consume It',
    album: 'Self Titled',
    year: '2026',
    durationSec: 61,
    bpm: 186,
    chordProgression: [40, 43, 45, 41],
    leadRiff: [12, 10, 12, 15, 14, 12, 10, 7],
    lyricsExcerpt: 'Trek keempat dari EP Self Titled (2026).',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/self-titled',
    audioSrc: '/audio/08-consume-it.mp3',
  },
  {
    id: 'promo-intro',
    albumId: '3105568828',
    trackId: '3576645463',
    number: '09',
    title: 'Intro',
    album: 'PROMO 2025',
    year: '2025',
    durationSec: 78,
    bpm: 158,
    chordProgression: [40, 45, 43, 47],
    leadRiff: [12, 15, 14, 12, 10, 12, 14, 15],
    lyricsExcerpt: 'Live recorded at D Studio, Depok, Indonesia. Executed imperfectly.',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/promo-2025',
    audioSrc: '/audio/09-intro.mp3',
  },
  {
    id: 'promo-1312',
    albumId: '3105568828',
    trackId: '1164643370',
    number: '10',
    title: '1312',
    album: 'PROMO 2025',
    year: '2025',
    durationSec: 49,
    bpm: 196,
    chordProgression: [45, 48, 43, 40],
    leadRiff: [12, 12, 15, 14, 12, 10, 7, 12],
    lyricsExcerpt: 'Live recorded at D Studio, Depok, Indonesia (2025).',
    bandcampUrl: 'https://floodarchive.bandcamp.com/album/promo-2025',
    audioSrc: '/audio/10-1312.mp3',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-parasite',
    title: 'Parasite EP — Cover Photography',
    category: 'Arsip',
    date: '20 Nov 2026',
    location: 'Jakarta / Depok',
    photographer: 'Adrian Mulya',
    imageSrc: '/assets/bandcamp/parasite.jpg',
  },
  {
    id: 'gal-selftitled',
    title: 'Self Titled — Floor Moshpit',
    category: 'Panggung',
    date: '10 Jun 2026',
    location: 'Kelasturunminum Archive',
    photographer: 'Galih / Kelasturunminum',
    imageSrc: '/assets/bandcamp/self-titled.jpg',
  },
  {
    id: 'gal-liveband',
    title: 'FLOOD Live Floor Set',
    category: 'Panggung',
    date: '21 Nov 2026',
    location: 'Depok, Indonesia',
    photographer: 'FLOOD Archive',
    imageSrc: '/assets/bandcamp/band-live.jpg',
  },
  {
    id: 'gal-promo',
    title: 'PROMO 2025 — Live Demo Session',
    category: 'Studio',
    date: '10 Des 2025',
    location: 'D Studio, Depok',
    photographer: 'FLOOD Archive',
    imageSrc: '/assets/bandcamp/promo.jpg',
  },
];

export const MERCH_ITEMS: MerchItem[] = [
  {
    id: 'merch-parasite-tshirt',
    name: 'T-SHIRT "PARASITE"',
    category: 'T-Shirt',
    price: 170000,
    description:
      'Heavy Cotton 16s dengan sablon plastisol ink (grafis depan & belakang: "Burn It Now, Forever Bold, Never Lose"). Artwork oleh Junieawan Bagaskara. Gratis pin dan stiker di setiap pembelian.',
    imageSrc: '/assets/merch_ig_3.jpg',
    secondaryImageSrc: '/assets/merch_ig_1.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Black'],
    stockLabel: 'Pre-Order s/d 10 Des 2026',
  },
  {
    id: 'merch-parasite-cassette',
    name: 'CASSETTE TAPE "PARASITE"',
    category: 'Cassette Tape',
    price: 70000,
    description:
      'Clear cassette shell dengan screen-printed artwork oleh Dirga, termasuk laminated outer sleeve tambahan (foto cover oleh Adrian Mulya). Dirilis oleh Perkara Records (ID) & Mouhoi (HK). Gratis stiker.',
    imageSrc: '/assets/merch_ig_2.jpg',
    stockLabel: 'Pre-Order s/d 10 Des 2026',
  },
  {
    id: 'merch-parasite-bundle',
    name: 'BUNDLE DEAL (T-Shirt + Cassette Tape)',
    category: 'Bundle Deal',
    price: 225000,
    description:
      'Paket bundel EP kedua "PARASITE": 1x T-Shirt Heavy Cotton 16s (sablon plastisol) + 1x Clear Cassette Tape dengan laminated outer sleeve. Gratis pin dan stiker.',
    imageSrc: '/assets/merch_ig_4.jpg',
    secondaryImageSrc: '/assets/merch_ig_1.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Black'],
    stockLabel: 'Pre-Order s/d 10 Des 2026',
  },
];

export const TOUR_DATES: TourDate[] = [
  {
    id: 'tour-depok',
    date: '21 Nov 2026',
    day: 'Sabtu',
    city: 'Depok',
    venue: 'Fed Up & Restless Kickoff',
    supportingActs: 'Tur Asia 2026–2027',
    status: 'Habis',
  },
  {
    id: 'tour-jb',
    date: '24 Des 2026',
    day: 'Kamis',
    city: 'Johor Bahru',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Malaysia Leg',
    status: 'Tersedia',
  },
  {
    id: 'tour-kl',
    date: '25 Des 2026',
    day: 'Jumat',
    city: 'Kuala Lumpur',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Malaysia Leg',
    status: 'Terbatas',
  },
  {
    id: 'tour-penang',
    date: '26 Des 2026',
    day: 'Sabtu',
    city: 'Penang',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Malaysia Leg',
    status: 'Tersedia',
  },
  {
    id: 'tour-plg',
    date: '31 Jan 2027',
    day: 'Minggu',
    city: 'Palembang',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Sumatera Leg',
    status: 'Tersedia',
  },
  {
    id: 'tour-cnx',
    date: '14 Mar 2027',
    day: 'Minggu',
    city: 'Chiang Mai',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Thailand Leg',
    status: 'Tersedia',
  },
  {
    id: 'tour-bkk',
    date: '15 Mar 2027',
    day: 'Senin',
    city: 'Bangkok',
    venue: 'Fed Up & Restless Asia Tour',
    supportingActs: 'Thailand Leg',
    status: 'Tersedia',
  },
  {
    id: 'tour-hk',
    date: '17 Apr 2027',
    day: 'Sabtu',
    city: 'Hongkong',
    venue: 'Fed Up & Restless Finale',
    supportingActs: 'bersama Mouhoi Records',
    status: 'Tersedia',
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
