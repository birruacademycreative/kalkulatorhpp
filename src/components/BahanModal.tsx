import { useEffect, useState } from 'react';
import type { BahanItem, SatuanTipe } from '../types';
import {
  formatAngka,
  formatInputRibuan,
  formatRupiah,
  getInfoKonversi,
  parseAngkaRibuan,
  SATUAN_GROUPS,
} from '../utils/units';
import { ModalShell } from './ModalShell';

interface BahanModalProps {
  open: boolean;
  editingBahan: BahanItem | null;
  onClose: () => void;
  onSave: (data: BahanItem, isEdit: boolean) => void;
}

export function BahanModal({ open, editingBahan, onClose, onSave }: BahanModalProps) {
  const [nama, setNama] = useState('');
  const [tipeSatuan, setTipeSatuan] = useState<SatuanTipe>('kg');
  const [jumlahBeli, setJumlahBeli] = useState('1');
  const [hargaBeliStr, setHargaBeliStr] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingBahan && !editingBahan.isBahanJadi) {
      setNama(editingBahan.nama);
      setTipeSatuan((editingBahan.tipeSatuan as SatuanTipe) || 'kg');
      setJumlahBeli(String(editingBahan.jumlahBeli ?? 1));
      setHargaBeliStr(
        editingBahan.hargaBeli ? Math.round(editingBahan.hargaBeli).toLocaleString('id-ID') : ''
      );
    } else {
      setNama('');
      setTipeSatuan('kg');
      setJumlahBeli('1');
      setHargaBeliStr('');
    }
  }, [open, editingBahan]);

  const info = getInfoKonversi(tipeSatuan);
  const parsedJumlah = parseFloat(jumlahBeli) || 0;
  const parsedHarga = parseAngkaRibuan(hargaBeliStr);
  const totalSatuanTerkecil = parsedJumlah * info.faktor;
  const hargaPerUnit = totalSatuanTerkecil > 0 ? parsedHarga / totalSatuanTerkecil : 0;

  const selectedOption = SATUAN_GROUPS.flatMap((g) => g.options).find(
    (o) => o.value === tipeSatuan
  );

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = nama.trim();
    if (!trimmed) {
      setError('Nama bahan wajib diisi.');
      return;
    }
    if (parsedJumlah <= 0) {
      setError('Jumlah beli harus lebih dari 0.');
      return;
    }
    if (parsedHarga <= 0) {
      setError('Masukkan total harga beli yang valid.');
      return;
    }

    const data: BahanItem = {
      id: editingBahan?.id || 'b_' + Date.now(),
      nama: trimmed,
      tipeSatuan,
      jumlahBeli: parsedJumlah,
      hargaBeli: parsedHarga,
      satuanKecil: info.satuanKecil,
      faktorKonversi: info.faktor,
      hargaSatuanKecil: parsedHarga / (parsedJumlah * info.faktor),
    };

    onSave(data, Boolean(editingBahan));
    onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={editingBahan ? 'Ubah Data Bahan' : 'Tambah Bahan Mentah'}
      subtitle="Masukkan ukuran & total harga sesuai struk belanja Anda."
      footer={
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => handleSubmit()}
            className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            {editingBahan ? 'Simpan Perubahan' : 'Simpan Bahan'}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="bahan-nama" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Nama Bahan
          </label>
          <input
            id="bahan-nama"
            type="text"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              if (error) setError('');
            }}
            placeholder="Misal: Tepung Terigu, Ayam Segar, Kain Katun"
            className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          />
        </div>

        <div>
          <label htmlFor="bahan-satuan" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Satuan Beli
          </label>
          <select
            id="bahan-satuan"
            value={tipeSatuan}
            onChange={(e) => setTipeSatuan(e.target.value as SatuanTipe)}
            className="ui-select w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 cursor-pointer"
          >
            {SATUAN_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {selectedOption && (
            <p className="text-xs text-slate-500 mt-1.5">{selectedOption.contoh}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="bahan-jumlah" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Jumlah Beli ({info.labelBeli})
            </label>
            <input
              id="bahan-jumlah"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={jumlahBeli}
              onChange={(e) => setJumlahBeli(e.target.value)}
              placeholder="1"
              className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
            />
          </div>
          <div>
            <label htmlFor="bahan-harga" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Total Harga Beli
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                Rp
              </span>
              <input
                id="bahan-harga"
                type="text"
                inputMode="numeric"
                value={hargaBeliStr}
                onChange={(e) => setHargaBeliStr(formatInputRibuan(e.target.value))}
                placeholder="20.000"
                className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl pl-9 pr-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
              />
            </div>
          </div>
        </div>

        {/* Hasil konversi satuan terkecil */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 space-y-1">
          <div className="text-xs font-medium text-emerald-800">
            Hitungan otomatis satuan terkecil
          </div>
          <div className="text-lg font-extrabold text-emerald-900 tabular-nums">
            {formatRupiah(hargaPerUnit)} <span className="text-sm font-semibold text-emerald-700">/ {info.satuanKecil}</span>
          </div>
          <p className="text-xs text-emerald-700 leading-relaxed tabular-nums">
            {parsedJumlah > 0 && parsedHarga > 0
              ? `Dari ${formatAngka(parsedJumlah)} ${info.labelBeli} (${formatAngka(totalSatuanTerkecil)} ${info.satuanKecil}) seharga ${formatRupiah(parsedHarga)}.`
              : 'Isi jumlah dan total harga beli untuk melihat harga per satuan terkecil.'}
          </p>
        </div>
      </form>
    </ModalShell>
  );
}
