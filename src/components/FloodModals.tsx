import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BAND_INFO,
  BAND_MEMBERS,
  buildMerchWhatsAppUrl,
  formatDuration,
  formatRupiah,
  GALLERY_ITEMS,
  MERCH_ITEMS,
  TOUR_DATES,
  type MerchItem,
  type Track,
} from '../data/bandData';
import { bandcampAudioPlayer } from '../utils/bandcampAudioPlayer';

/* 1. Music Modal (Bandcamp Archive Player) */
interface MusicModalProps {
  isOpen: boolean;
  initialFilter?: Track['album'] | 'Semua';
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  durationSec: number;
  onClose: () => void;
  onSelectTrack: (track: Track) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
}

export function MusicModal({
  isOpen,
  initialFilter = 'Semua',
  tracks,
  currentTrack,
  isPlaying,
  isLoading,
  currentTime,
  durationSec,
  onClose,
  onSelectTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
}: MusicModalProps) {
  const [albumFilter, setAlbumFilter] = useState<'Semua' | Track['album']>(
    initialFilter
  );
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [bars, setBars] = useState<number[]>(() => Array(20).fill(14));
  const freqRef = useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(new ArrayBuffer(32)));

  useEffect(() => {
    if (isOpen) {
      setAlbumFilter(initialFilter);
    }
  }, [isOpen, initialFilter]);

  useEffect(() => {
    bandcampAudioPlayer.setVolume(muted ? 0 : volume);
  }, [volume, muted]);

  useEffect(() => {
    if (!isOpen || !isPlaying) {
      setBars(Array(20).fill(12));
      return;
    }
    let rafId = 0;
    const loop = () => {
      const active = bandcampAudioPlayer.getFrequencyData(freqRef.current);
      if (active) {
        const next: number[] = [];
        for (let i = 0; i < 20; i++) {
          const val = freqRef.current[i % freqRef.current.length] || 0;
          next.push(Math.max(12, Math.min(100, Math.round((val / 255) * 100))));
        }
        setBars(next);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, isPlaying]);

  if (!isOpen) return null;

  const visibleTracks =
    albumFilter === 'Semua'
      ? tracks
      : tracks.filter((t) => t.album === albumFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pemutar Musik FLOOD"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white text-[#141414] border border-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <div className="font-mono text-[11px] text-neutral-500">
              FLOOD · floodarchive.bandcamp.com
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Setel Musik
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://floodarchive.bandcamp.com/music"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 font-mono text-xs text-neutral-600 hover:text-black"
            >
              <span>Bandcamp</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pemutar musik"
              className="inline-flex h-9 w-9 items-center justify-center border border-neutral-300 hover:border-black cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-12">
          {/* Player Deck */}
          <div className="border border-[#141414] bg-[#F7F7F7] p-5 md:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-neutral-500">
                <span>
                  Trek {currentTrack.number} · {currentTrack.album}
                </span>
                <span>{currentTrack.year}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight">
                {currentTrack.title}
              </h3>
              <p className="mt-2 text-xs text-neutral-600 leading-relaxed">
                {currentTrack.lyricsExcerpt}
              </p>

              <div
                aria-hidden="true"
                className="mt-5 flex h-12 items-end gap-1 border border-neutral-300 bg-white px-2.5 py-2"
              >
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-[#141414] origin-bottom transition-transform duration-75"
                    style={{
                      height: '100%',
                      transform: `scaleY(${h / 100})`,
                      opacity: isPlaying ? 0.9 : 0.15,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="flex justify-between font-mono text-[11px] text-neutral-500 tabular-nums">
                <span>
                  {isLoading ? 'Memuat...' : formatDuration(currentTime)}
                </span>
                <span>{formatDuration(durationSec)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(durationSec))}
                value={Math.min(Math.floor(currentTime), Math.floor(durationSec))}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Geser durasi"
                className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#141414]"
              />

              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Sebelumnya"
                    className="inline-flex h-9 w-9 items-center justify-center border border-neutral-300 bg-white hover:border-black cursor-pointer"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="inline-flex h-9 items-center gap-1.5 bg-[#141414] px-4 text-xs font-semibold text-white hover:bg-[#333333] cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        <span>Jeda</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Putar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Berikutnya"
                    className="inline-flex h-9 w-9 items-center justify-center border border-neutral-300 bg-white hover:border-black cursor-pointer"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label="Bisukan"
                    className="p-1 text-neutral-600 hover:text-black cursor-pointer"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    aria-label="Volume"
                    className="h-1 w-16 cursor-pointer accent-[#141414]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Playlist */}
          <div className="md:col-span-7">
            <div className="mb-3 flex flex-wrap gap-1 border border-neutral-200 bg-[#F7F7F7] p-1">
              {(['Semua', 'Parasite', 'Self Titled', 'PROMO 2025'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAlbumFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      albumFilter === tab
                        ? 'bg-[#141414] text-white'
                        : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <ul className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {visibleTracks.map((track) => {
                const active = track.id === currentTrack.id;
                return (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTrack(track)}
                      className={`flex w-full items-center justify-between gap-3 px-2.5 py-2.5 text-left cursor-pointer ${
                        active ? 'bg-[#88F475]/35' : 'hover:bg-neutral-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-neutral-500 tabular-nums shrink-0">
                          {active && isPlaying ? '▶' : track.number}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-display text-base font-semibold">
                            {track.title}
                          </div>
                          <div className="font-mono text-[10px] text-neutral-500">
                            {track.album} · {track.year}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-neutral-500 tabular-nums shrink-0">
                        {formatDuration(track.durationSec)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Show / Tour Schedule Modal */
export function ShowModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jadwal Tur FLOOD"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white text-[#141414] border border-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#88F475] border-b border-[#141414] px-5 py-4">
          <div>
            <div className="font-mono text-[11px] font-bold">
              FED UP AND RESTLESS &apos;26–27
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Jadwal Tur Asia &amp; Indonesia
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jadwal tur"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#141414] bg-white hover:bg-black hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
            {TOUR_DATES.map((gig) => {
              const soldOut = gig.status === 'Habis';
              return (
                <div
                  key={gig.id}
                  className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-mono text-xs font-bold w-24 tabular-nums">
                      {gig.date}
                    </span>
                    <div>
                      <div className="font-display text-lg font-semibold">
                        {gig.city}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {gig.venue} · {gig.supportingActs}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-mono text-xs font-semibold ${
                      soldOut ? 'text-neutral-400 line-through' : 'text-[#141414]'
                    }`}
                  >
                    {soldOut ? 'Selesai' : gig.status}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-neutral-600">
            <span>Info venue &amp; update panggung diumumkan via Instagram.</span>
            <a
              href={BAND_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#141414] hover:underline"
            >
              <span>{BAND_INFO.instagram}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3. Merch Modal */
export function MerchModal({
  isOpen,
  onClose,
  onAddToCart,
  onOpenCart,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: MerchItem, size?: string, color?: string) => void;
  onOpenCart: () => void;
}) {
  const [sizes, setSizes] = useState<Record<string, string>>({
    'merch-parasite-tshirt': 'L',
    'merch-parasite-bundle': 'L',
  });
  const [colors, setColors] = useState<Record<string, string>>({
    'merch-parasite-tshirt': 'White',
    'merch-parasite-bundle': 'White',
  });
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Merchandise FLOOD"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-white text-[#141414] border border-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-black px-5 py-4 text-white">
          <h2
            className="text-2xl font-bold"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Merchandise
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="border border-white/40 px-3 py-1 font-mono text-xs text-white hover:bg-white hover:text-black cursor-pointer"
            >
              Lihat Tas
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup merchandise"
              className="inline-flex h-9 w-9 items-center justify-center border border-white/30 text-white hover:bg-white hover:text-black cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-b border-neutral-200 bg-neutral-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#141414]">
              {BAND_INFO.merchCampaignNote}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-neutral-600">
              Pemesanan langsung via WhatsApp (tanpa payment gateway) · Katalog &amp; DM via Instagram {BAND_INFO.instagram}.
            </p>
          </div>
          <a
            href={BAND_INFO.instagramMerchPostUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 bg-[#141414] px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap"
          >
            <span>Lihat di Instagram</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3">
          {MERCH_ITEMS.map((item) => {
            const activeSize = item.sizes
              ? sizes[item.id] || item.sizes[0]
              : undefined;
            const activeColor = item.colors
              ? colors[item.id] || item.colors[0]
              : undefined;
            const displayImage =
              item.id === 'merch-parasite-tshirt' && activeColor === 'White' && item.secondaryImageSrc
                ? item.secondaryImageSrc
                : item.imageSrc;
            const added = addedId === item.id;
            const directWaUrl = buildMerchWhatsAppUrl([
              {
                name: item.name,
                color: activeColor,
                size: activeSize,
                quantity: 1,
                price: item.price,
              },
            ]);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between border border-neutral-200 bg-white"
              >
                <div>
                  <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-100 border-b border-neutral-200">
                    <img
                      src={displayImage}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="font-mono text-[10px] text-neutral-500">
                      {item.category} · {item.stockLabel}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-2">
                  {item.colors && (
                    <div className="mb-2 flex items-center gap-1.5">
                      {item.colors.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            setColors((prev) => ({ ...prev, [item.id]: c }))
                          }
                          className={`h-7 px-2 font-mono text-[11px] cursor-pointer ${
                            activeColor === c
                              ? 'bg-[#141414] text-white font-bold'
                              : 'border border-neutral-300 text-neutral-700'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}

                  {item.sizes && (
                    <div className="mb-2.5 flex items-center gap-1">
                      {item.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() =>
                            setSizes((prev) => ({ ...prev, [item.id]: s }))
                          }
                          className={`h-7 min-w-7 px-1.5 font-mono text-[11px] cursor-pointer ${
                            activeSize === s
                              ? 'bg-[#141414] text-white font-bold'
                              : 'border border-neutral-300 text-neutral-700'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-neutral-200 pt-2.5">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tabular-nums">
                        {formatRupiah(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onAddToCart(item, activeSize, activeColor);
                          setAddedId(item.id);
                          window.setTimeout(() => setAddedId(null), 1000);
                        }}
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                          added
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-neutral-300 text-[#141414] hover:border-[#141414]'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Masuk Tas</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Tas</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={directWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-1.5 bg-[#141414] px-3 py-2 text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pesan via WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 4. Stark Black Contact / About Modal (matching Figma node 0-1 black X overlays) */
export function ContactModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tentang dan Kontak FLOOD"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-black px-8 py-10 text-center text-white border border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup informasi kontak"
          className="mx-auto mb-8 inline-flex h-9 w-9 items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="h-6 w-6 stroke-[1.25]" />
        </button>

        <p className="text-sm font-medium leading-relaxed text-neutral-100">
          {BAND_INFO.description}
        </p>

        <p className="mt-5 text-sm leading-relaxed text-neutral-300">
          {BAND_INFO.secondaryDescription}
        </p>

        <div className="mt-7 space-y-2 border-t border-neutral-800 pt-5 text-left">
          {BAND_MEMBERS.map((rel) => (
            <div key={rel.name} className="text-xs">
              <span className="font-bold text-white">{rel.name}</span>
              <span className="text-neutral-400"> — {rel.role}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-5 font-mono text-xs text-neutral-300">
          <span>{BAND_INFO.email}</span>
          <a
            href={BAND_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:underline"
          >
            Instagram ({BAND_INFO.instagram}) ↗
          </a>
          <a
            href={BAND_INFO.bandcampUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#88F475] hover:underline"
          >
            Bandcamp ↗
          </a>
        </div>
      </div>
    </div>
  );
}

/* 5. Request a Show Booking Modal */
export function RequestShowModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [organizer, setOrganizer] = useState('');
  const [cityVenue, setCityVenue] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!organizer.trim() || !cityVenue.trim() || !email.includes('@')) {
      setError('Mohon isi nama kolektif/penyelenggara, kota/venue, dan email valid.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Request a Show"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white p-6 text-[#141414] border border-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            REQUEST A SHOW
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="inline-flex h-8 w-8 items-center justify-center border border-neutral-300 hover:border-black cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="py-6">
            <CheckCircle2 className="h-8 w-8 text-emerald-700" />
            <h3 className="mt-3 font-display text-xl font-bold">
              Permintaan Panggung Terkirim
            </h3>
            <p className="mt-2 text-sm text-neutral-600">
              Terima kasih, {organizer}. Proposal acara di {cityVenue} akan kami balas ke {email}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                onClose();
              }}
              className="mt-5 w-full bg-[#141414] py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Tutup
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs text-neutral-600 mb-1">
                Nama Penyelenggara / Kolektif
              </label>
              <input
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">
                Kota &amp; Venue
              </label>
              <input
                type="text"
                value={cityVenue}
                onChange={(e) => setCityVenue(e.target.value)}
                placeholder="Contoh: Bandung / Ruang Alternatif"
                className="w-full border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Perkiraan Tanggal
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Email Kontak
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1">
                Detail Acara
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full bg-[#141414] py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 cursor-pointer"
            >
              Kirim Undangan Panggung
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* 6. Photo Gallery Lightbox Modal */
export function GalleryModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight')
        setIndex((i) => (i + 1) % GALLERY_ITEMS.length);
      if (e.key === 'ArrowLeft')
        setIndex((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const current = GALLERY_ITEMS[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Foto FLOOD"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white text-[#141414] border border-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
          <div className="font-mono text-xs text-neutral-600">
            {index + 1} / {GALLERY_ITEMS.length} · {current.date} · {current.photographer}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri"
            className="inline-flex h-8 w-8 items-center justify-center border border-neutral-300 hover:border-black cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-[16/10] w-full bg-black flex items-center justify-center overflow-hidden">
          <img
            src={current.imageSrc}
            alt={current.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200 px-4 py-3">
          <div>
            <h3 className="font-display text-lg font-bold">{current.title}</h3>
            <p className="text-xs text-neutral-500">{current.location}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setIndex(
                  (index - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                )
              }
              aria-label="Foto sebelumnya"
              className="inline-flex h-9 w-9 items-center justify-center border border-neutral-300 hover:border-black cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((index + 1) % GALLERY_ITEMS.length)}
              aria-label="Foto berikutnya"
              className="inline-flex h-9 w-9 items-center justify-center border border-neutral-300 hover:border-black cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
