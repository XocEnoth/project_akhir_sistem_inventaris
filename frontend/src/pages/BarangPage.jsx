import { useEffect, useState } from "react";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "../components/Icons";
import { ConfirmDialog, Modal } from "../components/Modal";
import { callApi } from "../utils/api";
import { formatRupiah } from "../utils/format";

const EMPTY_FORM = { nama: "", deskripsi: "", harga: "" };

export default function BarangPage() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [pageFeedback, setPageFeedback] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchItems() {
            setIsLoading(true);
            const res = await callApi("get_barang");
            if (!active) return;

            setIsLoading(false);
            if (!res.success) {
                setPageFeedback({
                    type: "error",
                    message: res.message || "Gagal memuat data barang.",
                });
                return;
            }
            setItems(res.data ?? []);
        }

        fetchItems();
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const filteredItems = items.filter((item) => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return true;
        return (
            item.nama.toLowerCase().includes(keyword) ||
            (item.deskripsi || "").toLowerCase().includes(keyword)
        );
    });

    function openCreateModal() {
        setEditingItem(null);
        setFormData(EMPTY_FORM);
        setFormError("");
        setFormOpen(true);
    }

    function openEditModal(item) {
        setEditingItem(item);
        setFormData({
            nama: item.nama,
            deskripsi: item.deskripsi || "",
            harga: String(item.harga),
        });
        setFormError("");
        setFormOpen(true);
    }

    function closeFormModal() {
        if (isSaving) return;
        setFormOpen(false);
        setEditingItem(null);
        setFormError("");
    }

    async function handleSave(event) {
        event.preventDefault();

        const nama = formData.nama.trim();
        const deskripsi = formData.deskripsi.trim();
        const hargaRaw = formData.harga.trim();

        if (!nama) {
            setFormError("Nama barang wajib diisi.");
            return;
        }
        if (!/^\d+(\.\d{1,2})?$/.test(hargaRaw)) {
            setFormError(
                "Harga harus berupa angka valid minimal 0 (contoh: 50000).",
            );
            return;
        }

        setIsSaving(true);
        setFormError("");

        const res = editingItem
            ? await callApi(
                  "update_barang",
                  editingItem.id,
                  nama,
                  deskripsi,
                  hargaRaw,
              )
            : await callApi("create_barang", nama, deskripsi, hargaRaw);

        setIsSaving(false);

        if (!res.success) {
            setFormError(res.message || "Gagal menyimpan data barang.");
            return;
        }

        setFormOpen(false);
        setEditingItem(null);
        setPageFeedback({
            type: "success",
            message: res.message || "Data barang berhasil disimpan.",
        });
        setRefreshKey((k) => k + 1);
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) return;

        setIsDeleting(true);
        setDeleteError("");
        const res = await callApi("delete_barang", deleteTarget.id);
        setIsDeleting(false);

        if (!res.success) {
            setDeleteError(res.message || "Gagal menghapus barang.");
            return;
        }

        setDeleteTarget(null);
        setPageFeedback({
            type: "success",
            message: res.message || "Barang berhasil dihapus.",
        });
        setRefreshKey((k) => k + 1);
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <SearchIcon className="h-4 w-4" />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau deskripsi..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
                >
                    <PlusIcon className="h-4 w-4" />
                    <span>Tambah Barang</span>
                </button>
            </div>

            {pageFeedback && (
                <div
                    role={pageFeedback.type === "error" ? "alert" : "status"}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                        pageFeedback.type === "error"
                            ? "border-rose-200 bg-rose-50 text-rose-800"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                >
                    <span>{pageFeedback.message}</span>
                    <button
                        type="button"
                        onClick={() => setPageFeedback(null)}
                        className="ml-4 cursor-pointer text-xs font-medium underline"
                    >
                        Tutup
                    </button>
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <th className="px-5 py-3.5">No</th>
                                <th className="px-5 py-3.5">Nama Barang</th>
                                <th className="px-5 py-3.5">Deskripsi</th>
                                <th className="px-5 py-3.5 text-right">
                                    Harga
                                </th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        Memuat data barang...
                                    </td>
                                </tr>
                            ) : filteredItems.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        {search.trim()
                                            ? "Tidak ada barang yang cocok dengan pencarian."
                                            : "Belum ada data barang. Klik 'Tambah Barang' untuk memulai."}
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item, index) => (
                                    <tr
                                        key={item.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 text-slate-500 tabular-nums">
                                            {index + 1}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {item.nama}
                                        </td>
                                        <td className="max-w-md px-5 py-3.5 text-slate-600">
                                            <p className="line-clamp-2">
                                                {item.deskripsi || "-"}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                                            {formatRupiah(item.harga)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                                >
                                                    <EditIcon className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteError("");
                                                        setDeleteTarget(item);
                                                    }}
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
                                                >
                                                    <TrashIcon className="h-3.5 w-3.5" />
                                                    <span>Hapus</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={formOpen}
                title={editingItem ? "Edit Barang" : "Tambah Barang"}
                subtitle="Isi informasi barang sesuai katalog yang tersedia."
                onClose={closeFormModal}
            >
                <form onSubmit={handleSave} noValidate className="space-y-4">
                    {formError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                        >
                            {formError}
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="barang-nama"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Nama Barang
                        </label>
                        <input
                            id="barang-nama"
                            type="text"
                            maxLength={100}
                            value={formData.nama}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    nama: e.target.value,
                                }))
                            }
                            placeholder="Contoh: Kertas A4 80gr"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="barang-harga"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Harga (Rp)
                        </label>
                        <input
                            id="barang-harga"
                            type="number"
                            min="0"
                            step="any"
                            value={formData.harga}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    harga: e.target.value,
                                }))
                            }
                            placeholder="Contoh: 55000"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="barang-deskripsi"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Deskripsi{" "}
                            <span className="font-normal text-slate-400">
                                (opsional)
                            </span>
                        </label>
                        <textarea
                            id="barang-deskripsi"
                            rows={3}
                            maxLength={1000}
                            value={formData.deskripsi}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    deskripsi: e.target.value,
                                }))
                            }
                            placeholder="Catatan singkat atau spesifikasi barang"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={closeFormModal}
                            disabled={isSaving}
                            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                        >
                            {isSaving ? "Menyimpan..." : "Simpan"}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Hapus Barang"
                message={`Yakin ingin menghapus barang "${deleteTarget?.nama ?? ""}"? Tindakan ini tidak dapat dibatalkan.`}
                isProcessing={isDeleting}
                errorMessage={deleteError}
                onCancel={() => {
                    setDeleteTarget(null);
                    setDeleteError("");
                }}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}
