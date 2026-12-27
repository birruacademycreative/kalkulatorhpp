import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BahanItem, KomposisiItem, SatuanHasilJadi } from '../types';
import { formatRupiah, getHargaSatuanTerkecil } from '../utils/units';
import { ModalShell } from './ModalShell';

interface BahanJadiModalProps {
  open: boolean;
  editingBahan: BahanItem | null;
  allBahan: BahanItem[];
  onClose: () => void;
  onSave: (data: BahanItem, isEdit: boolean) => void;
}

interface DraftRow {
  rowId: string;
  bahanId: string;
  takaran: string;
}

export function BahanJadiModal({
  open,
  editingBahan,
  allBahan,
  onClose,
  onSave,
}: BahanJadiModalProps) {
  const bahanMentahList = allBahan.filter((b) => !b.isBahanJadi);

  const [nama, setNama] = useState('');
  const [hasilJadi, setHasilJadi] = useState('');
  const [satuanHasil, setSatuanHasil] = useState<SatuanHasilJadi>('ml');
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingBahan && editingBahan.isBahanJadi) {
      setNama(editingBahan.nama);
      setHasilJadi(String(editingBahan.hasilJadi ?? ''));
      setSatuanHasil((editingBahan.satuanKecil as SatuanHasilJadi) || 'ml');
      setRows(
        (editingBahan.komposisi || []).map((k, idx) => ({
          rowId: `r_${Date.now()}_${idx}`,
          bahanId: k.bahanId,
          takaran: String(k.takaran),
        }))
      );
    } else {
      setNama('');
      setHasilJadi('');
      setSatuanHasil('ml');
      setRows(
        bahanMentahList[0]
          ? [{ rowId: `r_${Date.now()}`, bahanId: bahanMentahList[0].id, takaran: '' }]
          : []
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingBahan]);

  const totalModal = rows.reduce((sum, row) => {
    const b = bahanMentahList.find((x) => x.id === row.bahanId);
    const t = parseFloat(row.takaran) || 0;
    if (!b) return sum;
    return sum + getHargaSatuanTerkecil(b, allBahan) * t;
  }, 0);

  const parsedHasil = parseFloat(hasilJadi) || 0;
  const hppPerSatuan = parsedHasil > 0 ? totalModal / parsedHasil : 0;

  const handleAddRow = () => {
    if (!bahanMentahList[0]) return;
    setRows((prev) => [
      ...prev,
      { rowId: `r_${Date.now()}_${Math.random()}`, bahanId: bahanMentahList[0].id, takaran: '' },
    ]);
  };

  const handleRemoveRow = (rowId: string) => {
    if (rows.length <= 1) {
      setError('Minimal harus ada 1 bahan penyusun.');
      return;
    }
    setRows((prev) => prev.filter((r) => r.rowId !== rowId));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = nama.trim();
    if (!trimmed) {
      setError('Nama bahan jadi wajib diisi.');
      return;
    }
    if (parsedHasil <= 0) {
      setError('Jumlah hasil jadi harus lebih dari 0.');
      return;
    }
    const komposisi: KomposisiItem[] = rows
      .map((r) => ({ bahanId: r.bahanId, takaran: parseFloat(r.takaran) || 0 }))
      .filter((k) => k.bahanId && k.takaran > 0);

    if (komposisi.length === 0) {
      setError('Isi takaran minimal 1 bahan penyusun lebih dari 0.');
      return;
    }

    const data: BahanItem = {
      id: editingBahan?.id || 'bj_' + Date.now(),
      nama: trimmed,
      isBahanJadi: true,
      komposisi,
      hasilJadi: parsedHasil,
      satuanKecil: satuanHasil,
      hargaSatuanKecil: totalModal / parsedHasil,
    };

    onSave(data, Boolean(editingBahan));
    onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={editingBahan ? 'Edit Resep Bahan Jadi' : 'Buat Resep Bahan Jadi'}
      subtitle="Untuk olahan antara seperti gula cair, saus racikan, atau adonan dasar."
      footer={
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">
              Total modal: <strong className="text-slate-900 tabular-nums">{formatRupiah(totalModal)}</strong>
            </span>
            <span className="text-emerald-800 font-bold tabular-nums">
              HPP: {formatRupiah(hppPerSatuan)} / {satuanHasil}
            </span>
          </div>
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
              Simpan Bahan Jadi
            </button>
          </div>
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
          <label htmlFor="bj-nama" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Nama Bahan Jadi
          </label>
          <input
            id="bj-nama"
            type="text"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              if (error) setError('');
            }}
            placeholder="Misal: Gula Cair, Saus Sambal Racik, Adonan Kremes"
            className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          />
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-800">Bahan penyusun</span>
            <button
              type="button"
              onClick={handleAddRow}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Baris</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {rows.map((row) => {
              const selectedBahan = bahanMentahList.find((b) => b.id === row.bahanId);
              const takaranNum = parseFloat(row.takaran) || 0;
              const subtotal = selectedBahan
                ? getHargaSatuanTerkecil(selectedBahan, allBahan) * takaranNum
                : 0;

              return (
                <div
                  key={row.rowId}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5"
                >
                  <div className="flex gap-2 items-center">
                    <select
                      value={row.bahanId}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.rowId === row.rowId ? { ...r, bahanId: e.target.value } : r
                          )
                        )
                      }
                      aria-label="Pilih bahan penyusun"
                      className="ui-select flex-1 min-h-[42px] bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-700 cursor-pointer"
                    >
                      {bahanMentahList.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nama} ({formatRupiah(getHargaSatuanTerkecil(b, allBahan))}/{b.satuanKecil})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.rowId)}
                      aria-label="Hapus baris bahan"
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Takaran</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={row.takaran}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r) =>
                            r.rowId === row.rowId ? { ...r, takaran: e.target.value } : r
                          )
                        )
                      }
                      placeholder="0"
                      className="w-24 min-h-[38px] bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-semibold tabular-nums text-slate-900 focus:outline-none focus:border-emerald-700"
                    />
                    <span className="text-xs font-medium text-slate-600">
                      {selectedBahan?.satuanKecil || 'unit'}
                    </span>
                    <span className="ml-auto text-xs font-bold text-slate-800 tabular-nums">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 space-y-2">
          <span className="block text-sm font-semibold text-slate-800">
            Hasil jadi setelah dimasak / diracik
          </span>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bj-hasil" className="block text-xs text-slate-500 mb-1">
                Jumlah Hasil
              </label>
              <input
                id="bj-hasil"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={hasilJadi}
                onChange={(e) => setHasilJadi(e.target.value)}
                placeholder="Misal: 1200"
                className="w-full min-h-[44px] bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:outline-none focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="bj-satuan" className="block text-xs text-slate-500 mb-1">
                Satuan Hasil
              </label>
              <select
                id="bj-satuan"
                value={satuanHasil}
                onChange={(e) => setSatuanHasil(e.target.value as SatuanHasilJadi)}
                className="ui-select w-full min-h-[44px] bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-700 cursor-pointer"
              >
                <option value="ml">Mililiter (ml)</option>
                <option value="gram">Gram (gr)</option>
                <option value="pcs">Pcs / Potong</option>
                <option value="cm">Centimeter (cm)</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
