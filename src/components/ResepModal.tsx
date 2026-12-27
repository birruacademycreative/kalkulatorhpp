import { useEffect, useState } from 'react';
import { FlaskConical, Plus, Trash2 } from 'lucide-react';
import type { BahanItem, KomposisiItem, ResepItem } from '../types';
import { formatRupiah, getHargaSatuanTerkecil } from '../utils/units';
import { ModalShell } from './ModalShell';

interface ResepModalProps {
  open: boolean;
  editingResep: ResepItem | null;
  allBahan: BahanItem[];
  onClose: () => void;
  onSave: (data: ResepItem, isEdit: boolean) => void;
  onNotify: (pesan: string, tipe?: 'sukses' | 'hapus' | 'info') => void;
}

interface DraftRow {
  rowId: string;
  bahanId: string;
  takaran: string;
  jenis: 'mentah' | 'jadi';
}

export function ResepModal({
  open,
  editingResep,
  allBahan,
  onClose,
  onSave,
  onNotify,
}: ResepModalProps) {
  const bahanMentahList = allBahan.filter((b) => !b.isBahanJadi);
  const bahanJadiList = allBahan.filter((b) => b.isBahanJadi);

  const [nama, setNama] = useState('');
  const [porsi, setPorsi] = useState('1');
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingResep) {
      setNama(editingResep.nama);
      setPorsi(String(editingResep.porsi));
      setRows(
        editingResep.komposisi.map((k, i) => {
          const b = allBahan.find((x) => x.id === k.bahanId);
          return {
            rowId: `row_${Date.now()}_${i}`,
            bahanId: k.bahanId,
            takaran: String(k.takaran),
            jenis: b?.isBahanJadi ? 'jadi' : 'mentah',
          };
        })
      );
    } else {
      setNama('');
      setPorsi('1');
      const firstBahan = bahanMentahList[0] || bahanJadiList[0];
      setRows(
        firstBahan
          ? [
              {
                rowId: `row_${Date.now()}`,
                bahanId: firstBahan.id,
                takaran: '',
                jenis: firstBahan.isBahanJadi ? 'jadi' : 'mentah',
              },
            ]
          : []
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingResep]);

  const totalModal = rows.reduce((sum, row) => {
    const bahan = allBahan.find((b) => b.id === row.bahanId);
    const takaran = parseFloat(row.takaran) || 0;
    if (!bahan) return sum;
    return sum + getHargaSatuanTerkecil(bahan, allBahan) * takaran;
  }, 0);

  const parsedPorsi = parseFloat(porsi) || 1;
  const hppPerPorsi = parsedPorsi > 0 ? totalModal / parsedPorsi : 0;

  const handleAddRow = (jenis: 'mentah' | 'jadi') => {
    const pool = jenis === 'jadi' ? bahanJadiList : bahanMentahList;
    if (pool.length === 0) {
      onNotify(
        jenis === 'jadi'
          ? 'Belum ada Bahan Jadi. Buat dulu di tab Data Bahan.'
          : 'Belum ada Bahan Mentah. Tambah dulu di tab Data Bahan.',
        'info'
      );
      return;
    }
    setRows((prev) => [
      ...prev,
      {
        rowId: `row_${Date.now()}_${Math.random()}`,
        bahanId: pool[0].id,
        takaran: '',
        jenis,
      },
    ]);
  };

  const handleRemoveRow = (rowId: string) => {
    if (rows.length <= 1) {
      setError('Minimal harus ada 1 bahan dalam resep.');
      return;
    }
    setRows((prev) => prev.filter((r) => r.rowId !== rowId));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = nama.trim();
    if (!trimmed) {
      setError('Nama produk jualan wajib diisi.');
      return;
    }
    if (parsedPorsi <= 0) {
      setError('Jumlah porsi hasil resep minimal 1.');
      return;
    }

    const komposisi: KomposisiItem[] = rows
      .map((r) => ({ bahanId: r.bahanId, takaran: parseFloat(r.takaran) || 0 }))
      .filter((k) => k.bahanId && k.takaran > 0);

    if (komposisi.length === 0) {
      setError('Isi takaran minimal 1 bahan lebih dari 0.');
      return;
    }

    const data: ResepItem = {
      id: editingResep?.id || 'r_' + Date.now(),
      nama: trimmed,
      porsi: parsedPorsi,
      komposisi,
    };

    onSave(data, Boolean(editingResep));
    onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={editingResep ? 'Edit Resep Produk' : 'Buat Resep Produk'}
      subtitle="Modal HPP otomatis dihitung dari harga bahan terbaru."
      footer={
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">
              Total 1 resep:{' '}
              <strong className="text-slate-900 tabular-nums">{formatRupiah(totalModal)}</strong>
            </span>
            <span className="text-emerald-800 font-bold text-sm tabular-nums">
              HPP / porsi: {formatRupiah(hppPerPorsi)}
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
              {editingResep ? 'Simpan Perubahan' : 'Simpan Resep'}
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
          <label htmlFor="resep-nama" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Nama Produk Jualan
          </label>
          <input
            id="resep-nama"
            type="text"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              if (error) setError('');
            }}
            placeholder="Misal: Ayam Goreng Kremes, Donat Kentang"
            className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          />
        </div>

        <div>
          <label htmlFor="resep-porsi" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Hasil 1 Resep (Jumlah Porsi / Pcs)
          </label>
          <input
            id="resep-porsi"
            type="number"
            inputMode="decimal"
            step="any"
            min="1"
            value={porsi}
            onChange={(e) => setPorsi(e.target.value)}
            className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
          />
          <p className="text-xs text-slate-500 mt-1.5">
            Isi 1 jika takaran di bawah untuk 1 porsi. Isi 10 jika satu adonan menghasilkan 10 kue.
          </p>
        </div>

        <div className="pt-2 border-t border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-800">Komposisi bahan</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAddRow('mentah')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Mentah</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddRow('jadi')}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Bahan Jadi</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {rows.map((row) => {
              const pool = row.jenis === 'jadi' ? bahanJadiList : bahanMentahList;
              const selectedBahan = allBahan.find((b) => b.id === row.bahanId);
              const takaranNum = parseFloat(row.takaran) || 0;
              const subtotal = selectedBahan
                ? getHargaSatuanTerkecil(selectedBahan, allBahan) * takaranNum
                : 0;

              return (
                <div
                  key={row.rowId}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2"
                >
                  <div className="text-[11px] font-medium text-slate-500">
                    {row.jenis === 'jadi' ? 'Bahan Jadi (Olahan)' : 'Bahan Mentah'}
                  </div>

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
                      aria-label="Pilih bahan resep"
                      className="ui-select flex-1 min-h-[42px] bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-700 cursor-pointer"
                    >
                      {pool.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.nama} ({formatRupiah(getHargaSatuanTerkecil(b, allBahan))}/{b.satuanKecil})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.rowId)}
                      aria-label="Hapus baris resep"
                      className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Pakai</span>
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
      </form>
    </ModalShell>
  );
}
