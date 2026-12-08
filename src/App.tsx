import { useCallback, useEffect, useState } from 'react';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { FloodHome } from './components/FloodHome';
import {
  ContactModal,
  GalleryModal,
  MerchModal,
  MusicModal,
  RequestShowModal,
  ShowModal,
} from './components/FloodModals';
import { TRACKS, type MerchItem, type Track } from './data/bandData';
import { bandcampAudioPlayer } from './utils/bandcampAudioPlayer';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [trackDuration, setTrackDuration] = useState(TRACKS[0].durationSec);
  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  const [musicOpen, setMusicOpen] = useState(false);
  const [musicFilter, setMusicFilter] = useState<'Semua' | Track['album']>('Semua');
  const [showsOpen, setShowsOpen] = useState(false);
  const [merchOpen, setMerchOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [requestShowOpen, setRequestShowOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const currentTrack = TRACKS[currentTrackIndex];

  const handleSelectTrack = useCallback(
    (track: Track) => {
      const idx = TRACKS.findIndex((t) => t.id === track.id);
      if (idx === -1) return;

      if (idx === currentTrackIndex && isPlaying) {
        bandcampAudioPlayer.pause();
        setIsPlaying(false);
        return;
      }

      setCurrentTrackIndex(idx);
      setCurrentTime(0);
      setTrackDuration(track.durationSec);
      setIsPlaying(true);
      bandcampAudioPlayer.play(track, 0);
    },
    [currentTrackIndex, isPlaying]
  );

  const handleNext = useCallback(() => {
    const nextIndex = (currentTrackIndex + 1) % TRACKS.length;
    const nextTrack = TRACKS[nextIndex];
    setCurrentTrackIndex(nextIndex);
    setCurrentTime(0);
    setTrackDuration(nextTrack.durationSec);
    setIsPlaying(true);
    bandcampAudioPlayer.play(nextTrack, 0);
  }, [currentTrackIndex]);

  const handlePrev = useCallback(() => {
    const prevIndex = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
    const prevTrack = TRACKS[prevIndex];
    setCurrentTrackIndex(prevIndex);
    setCurrentTime(0);
    setTrackDuration(prevTrack.durationSec);
    setIsPlaying(true);
    bandcampAudioPlayer.play(prevTrack, 0);
  }, [currentTrackIndex]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      bandcampAudioPlayer.pause();
      setIsPlaying(false);
    } else {
      if (currentTime > 0 && currentTime < trackDuration) {
        bandcampAudioPlayer.resume();
      } else {
        setCurrentTime(0);
        setTrackDuration(currentTrack.durationSec);
        bandcampAudioPlayer.play(currentTrack, 0);
      }
      setIsPlaying(true);
    }
  }, [isPlaying, currentTime, trackDuration, currentTrack]);

  const handleSeek = useCallback((seconds: number) => {
    setCurrentTime(seconds);
    bandcampAudioPlayer.seek(seconds);
  }, []);

  const handleOpenMusic = useCallback(
    (albumFilter?: Track['album']) => {
      if (albumFilter) {
        setMusicFilter(albumFilter);
        const firstTrackIdx = TRACKS.findIndex((t) => t.album === albumFilter);
        if (firstTrackIdx !== -1) {
          const track = TRACKS[firstTrackIdx];
          setCurrentTrackIndex(firstTrackIdx);
          setCurrentTime(0);
          setTrackDuration(track.durationSec);
          setIsPlaying(true);
          bandcampAudioPlayer.play(track, 0);
        }
      } else {
        setMusicFilter('Semua');
      }
      setMusicOpen(true);
    },
    []
  );

  useEffect(() => {
    bandcampAudioPlayer.setCallbacks(
      (time, duration) => {
        setCurrentTime(time);
        if (duration && duration > 0) {
          setTrackDuration(duration);
        }
      },
      () => {
        const nextIndex = (currentTrackIndex + 1) % TRACKS.length;
        const nextTrack = TRACKS[nextIndex];
        setCurrentTrackIndex(nextIndex);
        setCurrentTime(0);
        setTrackDuration(nextTrack.durationSec);
        setIsPlaying(true);
        bandcampAudioPlayer.play(nextTrack, 0);
      },
      (loading) => setIsLoadingAudio(loading)
    );
  }, [currentTrackIndex]);

  useEffect(() => {
    return () => {
      bandcampAudioPlayer.destroy();
    };
  }, []);

  const handleAddToCart = (item: MerchItem, size?: string, color?: string) => {
    const key = [item.id, color, size].filter(Boolean).join('-');
    setCartEntries((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { key, item, color, size, quantity: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartEntries((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveFromCart = (key: string) => {
    setCartEntries((prev) => prev.filter((entry) => entry.key !== key));
  };

  const totalCartItems = cartEntries.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <>
      <FloodHome
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        cartCount={totalCartItems}
        onOpenShows={() => setShowsOpen(true)}
        onOpenMerch={() => setMerchOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onOpenRequestShow={() => setRequestShowOpen(true)}
        onOpenMusic={handleOpenMusic}
        onOpenGallery={() => setGalleryOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onTogglePlay={handleTogglePlay}
        onNextTrack={handleNext}
      />

      <MusicModal
        isOpen={musicOpen}
        initialFilter={musicFilter}
        tracks={TRACKS}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        isLoading={isLoadingAudio}
        currentTime={currentTime}
        durationSec={trackDuration}
        onClose={() => setMusicOpen(false)}
        onSelectTrack={handleSelectTrack}
        onTogglePlay={handleTogglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={handleSeek}
      />

      <ShowModal isOpen={showsOpen} onClose={() => setShowsOpen(false)} />

      <MerchModal
        isOpen={merchOpen}
        onClose={() => setMerchOpen(false)}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setCartOpen(true)}
      />

      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />

      <RequestShowModal
        isOpen={requestShowOpen}
        onClose={() => setRequestShowOpen(false)}
      />

      <GalleryModal isOpen={galleryOpen} onClose={() => setGalleryOpen(false)} />

      <CartDrawer
        isOpen={cartOpen}
        entries={cartEntries}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onClearCart={() => setCartEntries([])}
      />
    </>
  );
}
