import { useState } from 'react';
import { ExternalLink, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  BAND_INFO,
  buildMerchWhatsAppUrl,
  formatRupiah,
  type MerchItem,
} from '../data/bandData';

export interface CartEntry {
  key: string;
  item: MerchItem;
  color?: string;
  size?: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  entries: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  entries,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const subtotal = entries.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );

  const waOrderUrl = buildMerchWhatsAppUrl(
    entries.map((entry) => ({
      name: entry.item.name,
      color: entry.color,
      size: entry.size,
      quantity: entry.quantity,
      price: entry.item.price,
    })),
    { name, address, notes }
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tas Pesanan Merchandise"
      className="fixed inset-0 z-50 flex justify-end bg-black/80"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#141414] bg-white text-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-black px-5 py-4 text-white">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Tas Pesanan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tas pesanan"
            className="inline-flex h-9 w-9 items-center justify-center border border-white/30 text-white hover:bg-white hover:text-black cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {entries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-neutral-600">
                Tas pesanan masih kosong. Pilih merch PARASITE atau cek katalog di Instagram resmi kami.
              </p>
              <a
                href={BAND_INFO.instagramMerchPostUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 bg-[#141414] px-4 py-2.5 font-mono text-xs font-semibold text-white hover:bg-neutral-800"
              >
                <span>Buka Postingan Merch di Instagram</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-neutral-200 border border-neutral-200 bg-neutral-50">
                {entries.map((entry) => (
                  <li key={entry.key} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#141414]">
                          {entry.item.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-neutral-500">
                          {entry.color && <span>{entry.color}</span>}
                          {entry.color && entry.size && <span aria-hidden="true">·</span>}
                          {entry.size && <span>Ukuran {entry.size}</span>}
                          {(entry.color || entry.size) && <span aria-hidden="true">·</span>}
                          <span className="tabular-nums">
                            {formatRupiah(entry.item.price)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(entry.key)}
                        aria-label={`Hapus ${entry.item.name}`}
                        className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-neutral-300 bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.key, -1)}
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141414] hover:bg-neutral-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs text-[#141414] tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.key, 1)}
                          aria-label="Tambah jumlah"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141414] hover:bg-neutral-100 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-bold text-[#141414] tabular-nums">
                        {formatRupiah(entry.item.price * entry.quantity)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-3 border-t border-neutral-200 pt-5">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-sm text-neutral-600">Estimasi Total</span>
                  <span className="font-mono text-lg font-bold text-[#141414] tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <p className="font-mono text-[11px] text-neutral-500">
                  Isi data opsional di bawah agar pesan WhatsApp langsung terformat. Tanpa payment gateway.
                </p>

                <div>
                  <label htmlFor="cart-name" className="mb-1 block text-xs text-neutral-600">
                    Nama Penerima
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm text-[#141414] placeholder:text-neutral-400 focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cart-address" className="mb-1 block text-xs text-neutral-600">
                    Alamat Pengiriman
                  </label>
                  <textarea
                    id="cart-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jalan, kecamatan, kota, kode pos"
                    className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm text-[#141414] placeholder:text-neutral-400 focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cart-notes" className="mb-1 block text-xs text-neutral-600">
                    Catatan (opsional)
                  </label>
                  <input
                    id="cart-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Cek ongkir ke Depok"
                    className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm text-[#141414] placeholder:text-neutral-400 focus:border-[#141414] focus:outline-none"
                  />
                </div>

                <a
                  href={waOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 bg-[#141414] px-4 py-3 text-sm font-semibold text-white hover:bg-black transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Pesan Langsung via WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <div className="flex items-center justify-between pt-1">
                  <a
                    href={BAND_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-600 hover:text-[#141414] hover:underline"
                  >
                    <span>Instagram {BAND_INFO.instagram}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="font-mono text-[11px] text-neutral-500 hover:text-red-600 cursor-pointer"
                  >
                    Kosongkan Tas
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
