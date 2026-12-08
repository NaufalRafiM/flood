import { useState } from 'react';
import { ArrowUpRight, ListMusic, Pause, Play, ShoppingBag, SkipForward } from 'lucide-react';
import type { Track } from '../data/bandData';

interface FloodHomeProps {
  currentTrack: Track;
  isPlaying: boolean;
  cartCount: number;
  onOpenShows: () => void;
  onOpenMerch: () => void;
  onOpenContact: () => void;
  onOpenRequestShow: () => void;
  onOpenMusic: (albumFilter?: Track['album']) => void;
  onOpenGallery: () => void;
  onOpenCart: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
}

export function FloodHome({
  currentTrack,
  isPlaying,
  cartCount,
  onOpenShows,
  onOpenMerch,
  onOpenContact,
  onOpenRequestShow,
  onOpenMusic,
  onOpenGallery,
  onOpenCart,
  onTogglePlay,
  onNextTrack,
}: FloodHomeProps) {
  const [parasiteErr, setParasiteErr] = useState(false);
  const [selfTitledErr, setSelfTitledErr] = useState(false);
  const [bandLiveErr, setBandLiveErr] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#141414] pb-16">
      {/* Top Minimal Pill Nav (matching Figma Home) */}
      <header className="pt-8 pb-6 flex justify-center px-4">
        <nav
          aria-label="Navigasi utama"
          className="inline-flex items-center gap-6 rounded-full bg-[#EFEFEF] px-7 py-2 text-[11px] font-semibold tracking-wider text-[#141414]"
        >
          <button
            type="button"
            onClick={onOpenShows}
            className="hover:text-[#525252] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            SHOW
          </button>
          <button
            type="button"
            onClick={onOpenMerch}
            className="hover:text-[#525252] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            MERCH
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="hover:text-[#525252] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            CONTACT
          </button>
        </nav>
      </header>

      {/* Main Centered Poster Column */}
      <main className="mx-auto max-w-[720px] px-4">
        {/* Centered Distressed FLOOD Logo */}
        <div className="flex justify-center py-6 sm:py-8">
          <div className="relative w-[250px] sm:w-[300px] aspect-[612/476] overflow-hidden">
            <img
              src="/assets/aistudio/Paste_December_08__2026_-_9_50PM_8797b4c7"
              alt="FLOOD"
              referrerPolicy="no-referrer"
              className="absolute top-0 h-full max-w-none w-[391.9935%] left-[-26.1438%]"
            />
          </div>
        </div>

        {/* Stacked Photo & Graphic Blocks */}
        <div className="space-y-2.5">
          {/* Row 1: Two Square Photo Tiles */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onOpenMusic('Parasite')}
              className="group relative aspect-square w-full overflow-hidden bg-[#141414] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
            >
              {!parasiteErr && (
                <img
                  src="/assets/bandcamp/parasite.jpg"
                  alt="FLOOD — Parasite EP"
                  referrerPolicy="no-referrer"
                  onError={() => setParasiteErr(true)}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
              <span className="pointer-events-none absolute left-3 top-3 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity">
                PUTAR EP: PARASITE
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenMusic('Self Titled')}
              className="group relative aspect-square w-full overflow-hidden bg-[#141414] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
            >
              {!selfTitledErr && (
                <img
                  src="/assets/bandcamp/self-titled.jpg"
                  alt="FLOOD — Self Titled EP"
                  referrerPolicy="no-referrer"
                  onError={() => setSelfTitledErr(true)}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
              <span className="pointer-events-none absolute left-3 top-3 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity">
                PUTAR EP: SELF TITLED
              </span>
            </button>
          </div>

          {/* Row 2: Acid-Green Asia Tour Flyer Banner */}
          <button
            type="button"
            onClick={onOpenShows}
            className="group relative block w-full overflow-hidden bg-[#88F475] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            <img
              src="/assets/aistudio/image_729416fc.png"
              alt="FLOOD Fed Up and Restless '26-27 Asia Tour"
              referrerPolicy="no-referrer"
              className="w-full h-auto block object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </button>

          {/* Row 3: Black Merchandise Banner */}
          <button
            type="button"
            onClick={onOpenMerch}
            className="flex w-full items-center justify-center bg-black py-14 sm:py-20 text-white hover:bg-[#171717] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            <span
              className="text-4xl sm:text-5xl font-bold tracking-tight text-white"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Merchandise
            </span>
          </button>

          {/* Row 4: Outlined REQUEST A SHOW Action Bar */}
          <button
            type="button"
            onClick={onOpenRequestShow}
            className="group flex w-full items-center justify-between border border-[#262626] bg-white px-5 py-3.5 hover:bg-[#F7F7F7] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            <ArrowUpRight
              className="h-6 w-6 stroke-[1.25] text-[#262626] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
            <span className="flex-1 text-center font-sans text-xs font-bold tracking-widest text-[#141414] pr-6">
              REQUEST A SHOW
            </span>
          </button>

          {/* Row 5: Wide Live Band Photo (Opens Photo Gallery) */}
          <button
            type="button"
            onClick={onOpenGallery}
            className="group relative block w-full overflow-hidden bg-[#141414] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
          >
            {!bandLiveErr && (
              <img
                src="/assets/bandcamp/band-live.jpg"
                alt="Penampilan langsung FLOOD — klik untuk melihat galeri foto"
                referrerPolicy="no-referrer"
                onError={() => setBandLiveErr(true)}
                className="aspect-[16/6.2] w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
              />
            )}
            <span className="pointer-events-none absolute left-3 top-3 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity">
              BUKA GALERI FOTO
            </span>
          </button>
        </div>

        {/* Row 6: Huge Bold FLOOD Wordmark Footer */}
        <footer className="pt-8 pb-6">
          <div className="text-center font-sans text-[68px] sm:text-[108px] font-black leading-[0.88] tracking-[0.06em] text-[#141414] select-none">
            FLOOD
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-sans text-[10px] font-bold tracking-wider text-[#141414]">
            <span>FLOOD© 2026 ALL RIGHTS RESERVED</span>
            <a
              href="https://www.instagram.com/floodarchive_/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              @FLOODARCHIVE_
            </a>
          </div>
        </footer>
      </main>

      {/* Minimal Persistent Bottom Bar for 1-Click Audio & Bag */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-12 max-w-[720px] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
              className="inline-flex h-8 w-8 items-center justify-center bg-[#141414] text-white hover:bg-[#333333] shrink-0 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Lagu berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center border border-neutral-300 text-[#141414] hover:border-[#141414] shrink-0 cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onOpenMusic()}
              className="min-w-0 text-left cursor-pointer hover:underline"
            >
              <div className="truncate font-mono text-[11px] font-bold text-[#141414]">
                {currentTrack.number}. {currentTrack.title}
                <span className="font-normal text-neutral-500">
                  {' '}
                  · {currentTrack.album}
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenMusic()}
              className="inline-flex items-center gap-1.5 border border-neutral-300 px-2.5 py-1 font-mono text-[11px] font-medium text-[#141414] hover:border-[#141414] cursor-pointer whitespace-nowrap"
            >
              <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Musik (10)</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 bg-[#141414] px-2.5 py-1 font-mono text-[11px] font-medium text-white hover:bg-[#333333] cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
