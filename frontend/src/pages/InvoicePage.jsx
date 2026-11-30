import { useEffect, useState } from "react";
import {
    EyeIcon,
    PlusIcon,
    PrinterIcon,
    SearchIcon,
    TrashIcon,
} from "../components/Icons";
import { ConfirmDialog, Modal } from "../components/Modal";
import { callApi } from "../utils/api";
import { formatDateTime, formatRupiah } from "../utils/format";

function createEmptyRow() {
    return {
        rowId: Math.random().toString(36).slice(2),
        barang_id: "",
        qty: "1",
    };
}

export default function InvoicePage() {
    const [invoices, setInvoices] = useState([]);
    const [clients, setClients] = useState([]);
    const [barangList, setBarangList] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [pageFeedback, setPageFeedback] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const [createOpen, setCreateOpen] = useState(false);
    const [clientId, setClientId] = useState("");
    const [tanggal, setTanggal] = useState("");
    const [keterangan, setKeterangan] = useState("");
    const [itemRows, setItemRows] = useState([createEmptyRow()]);
    const [formError, setFormError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [detailOpen, setDetailOpen] = useState(false);
    const [detailData, setDetailData] = useState(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchInvoices() {
            setIsLoading(true);
            const res = await callApi("get_invoices");
            if (!active) return;

            setIsLoading(false);
            if (!res.success) {
                setPageFeedback({
                    type: "error",
                    message: res.message || "Gagal memuat data invoice.",
                });
                return;
            }
            setInvoices(res.data ?? []);
        }

        fetchInvoices();
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const filteredInvoices = invoices.filter((inv) => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return true;
        return (
            inv.nomor.toLowerCase().includes(keyword) ||
            inv.client_nama.toLowerCase().includes(keyword) ||
            (inv.keterangan || "").toLowerCase().includes(keyword)
        );
    });

    const barangById = Object.fromEntries(
        barangList.map((item) => [String(item.id), item]),
    );

    const estimatedTotal = itemRows.reduce((sum, row) => {
        const item = barangById[row.barang_id];
        const qty = Number.parseInt(row.qty, 10);
        if (!item || !Number.isInteger(qty) || qty <= 0) return sum;
        return sum + item.harga * qty;
    }, 0);

    async function openCreateModal() {
        setClientId("");
        setTanggal("");
        setKeterangan("");
        setItemRows([createEmptyRow()]);
        setFormError("");
        setCreateOpen(true);

        const [clientsRes, barangRes] = await Promise.all([
            callApi("get_clients"),
            callApi("get_barang"),
        ]);

        if (!clientsRes.success || !barangRes.success) {
            setFormError(
                clientsRes.message ||
                    barangRes.message ||
                    "Gagal memuat data client/barang.",
            );
            return;
        }

        setClients(clientsRes.data ?? []);
        setBarangList(barangRes.data ?? []);
    }

    function closeCreateModal() {
        if (isSaving) return;
        setCreateOpen(false);
        setFormError("");
    }

    function updateItemRow(rowId, patch) {
        setItemRows((prev) =>
            prev.map((row) =>
                row.rowId === rowId ? { ...row, ...patch } : row,
            ),
        );
    }

    function addItemRow() {
        setItemRows((prev) => [...prev, createEmptyRow()]);
    }

    function removeItemRow(rowId) {
        setItemRows((prev) =>
            prev.length > 1 ? prev.filter((row) => row.rowId !== rowId) : prev,
        );
    }

    async function handleCreateInvoice(event) {
        event.preventDefault();

        if (!clientId) {
            setFormError("Pilih client terlebih dahulu.");
            return;
        }

        const payloadItems = [];
        for (const row of itemRows) {
            const qty = Number.parseInt(row.qty, 10);
            if (!row.barang_id || !Number.isInteger(qty) || qty <= 0) {
                setFormError(
                    "Setiap baris item wajib memilih barang dan qty minimal 1.",
                );
                return;
            }
            payloadItems.push({
                barang_id: Number(row.barang_id),
                qty,
            });
        }

        setIsSaving(true);
        setFormError("");
        const res = await callApi(
            "create_invoice",
            Number(clientId),
            payloadItems,
            keterangan.trim(),
            tanggal || null,
        );
        setIsSaving(false);

        if (!res.success) {
            setFormError(res.message || "Gagal membuat invoice.");
            return;
        }

        setCreateOpen(false);
        setPageFeedback({
            type: "success",
            message: res.message || "Invoice berhasil dibuat.",
        });
        setRefreshKey((k) => k + 1);
    }

    async function openDetailModal(invoiceId) {
        setDetailOpen(true);
        setDetailData(null);
        setIsLoadingDetail(true);

        const res = await callApi("get_invoice_detail", invoiceId);
        setIsLoadingDetail(false);

        if (!res.success) {
            setDetailOpen(false);
            setPageFeedback({
                type: "error",
                message: res.message || "Gagal memuat detail invoice.",
            });
            return;
        }
        setDetailData(res.data);
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) return;

        setIsDeleting(true);
        setDeleteError("");
        const res = await callApi("delete_invoice", deleteTarget.id);
        setIsDeleting(false);

        if (!res.success) {
            setDeleteError(res.message || "Gagal menghapus invoice.");
            return;
        }

        setDeleteTarget(null);
        setPageFeedback({
            type: "success",
            message: res.message || "Invoice berhasil dihapus.",
        });
        setRefreshKey((k) => k + 1);
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
                <div className="relative w-full sm:max-w-xs">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <SearchIcon className="h-4 w-4" />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor invoice atau client..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
                >
                    <PlusIcon className="h-4 w-4" />
                    <span>Buat Invoice</span>
                </button>
            </div>

            {pageFeedback && (
                <div
                    role={pageFeedback.type === "error" ? "alert" : "status"}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm print:hidden ${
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

            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs print:hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                <th className="px-5 py-3.5">Nomor</th>
                                <th className="px-5 py-3.5">Tanggal</th>
                                <th className="px-5 py-3.5">Client</th>
                                <th className="px-5 py-3.5 text-center">Item</th>
                                <th className="px-5 py-3.5 text-right">Total</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        Memuat data invoice...
                                    </td>
                                </tr>
                            ) : filteredInvoices.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        {search.trim()
                                            ? "Tidak ada invoice yang cocok dengan pencarian."
                                            : "Belum ada invoice. Klik 'Buat Invoice' untuk membuat transaksi baru."}
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((inv) => (
                                    <tr
                                        key={inv.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {inv.nomor}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                                            {formatDateTime(inv.tanggal)}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-800">
                                            {inv.client_nama}
                                        </td>
                                        <td className="px-5 py-3.5 text-center text-slate-600 tabular-nums">
                                            {inv.item_count}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                                            {formatRupiah(inv.total)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openDetailModal(inv.id)
                                                    }
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                                >
                                                    <EyeIcon className="h-3.5 w-3.5" />
                                                    <span>Detail</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteError("");
                                                        setDeleteTarget(inv);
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
                isOpen={createOpen}
                title="Buat Invoice Baru"
                subtitle="Total tagihan dihitung otomatis berdasarkan harga barang di database."
                onClose={closeCreateModal}
                maxWidth="max-w-2xl"
            >
                <form
                    onSubmit={handleCreateInvoice}
                    noValidate
                    className="space-y-5"
                >
                    {formError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                        >
                            {formError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="invoice-client"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Client
                            </label>
                            <select
                                id="invoice-client"
                                value={clientId}
                                onChange={(e) => setClientId(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                            >
                                <option value="">-- Pilih Client --</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.nama}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="invoice-tanggal"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Tanggal{" "}
                                <span className="font-normal text-slate-400">
                                    (opsional)
                                </span>
                            </label>
                            <input
                                id="invoice-tanggal"
                                type="datetime-local"
                                value={tanggal}
                                onChange={(e) => setTanggal(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">
                                Daftar Barang
                            </span>
                            <button
                                type="button"
                                onClick={addItemRow}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                            >
                                <PlusIcon className="h-3.5 w-3.5" />
                                <span>Tambah Baris</span>
                            </button>
                        </div>

                        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                            {itemRows.map((row) => {
                                const selected = barangById[row.barang_id];
                                const qtyNum = Number.parseInt(row.qty, 10);
                                const rowSubtotal =
                                    selected &&
                                    Number.isInteger(qtyNum) &&
                                    qtyNum > 0
                                        ? selected.harga * qtyNum
                                        : 0;

                                return (
                                    <div
                                        key={row.rowId}
                                        className="grid grid-cols-12 items-center gap-2"
                                    >
                                        <div className="col-span-12 sm:col-span-6">
                                            <select
                                                aria-label="Pilih barang"
                                                value={row.barang_id}
                                                onChange={(e) =>
                                                    updateItemRow(row.rowId, {
                                                        barang_id:
                                                            e.target.value,
                                                    })
                                                }
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                                            >
                                                <option value="">
                                                    -- Pilih Barang --
                                                </option>
                                                {barangList.map((b) => (
                                                    <option
                                                        key={b.id}
                                                        value={b.id}
                                                    >
                                                        {b.nama} (
                                                        {formatRupiah(b.harga)})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-span-4 sm:col-span-2">
                                            <input
                                                type="number"
                                                min="1"
                                                aria-label="Jumlah"
                                                value={row.qty}
                                                onChange={(e) =>
                                                    updateItemRow(row.rowId, {
                                                        qty: e.target.value,
                                                    })
                                                }
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                                            />
                                        </div>

                                        <div className="col-span-6 text-right text-xs font-semibold text-slate-700 tabular-nums sm:col-span-3">
                                            {formatRupiah(rowSubtotal)}
                                        </div>

                                        <div className="col-span-2 text-right sm:col-span-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeItemRow(row.rowId)
                                                }
                                                disabled={itemRows.length <= 1}
                                                aria-label="Hapus baris"
                                                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="invoice-keterangan"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Keterangan{" "}
                            <span className="font-normal text-slate-400">
                                (opsional)
                            </span>
                        </label>
                        <textarea
                            id="invoice-keterangan"
                            rows={2}
                            maxLength={500}
                            value={keterangan}
                            onChange={(e) => setKeterangan(e.target.value)}
                            placeholder="Catatan tambahan untuk invoice ini"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                        <div>
                            <p className="text-xs text-slate-500">
                                Estimasi Total
                            </p>
                            <p className="text-lg font-semibold text-slate-900 tabular-nums">
                                {formatRupiah(estimatedTotal)}
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={closeCreateModal}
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
                                {isSaving ? "Menyimpan..." : "Simpan Invoice"}
                            </button>
                        </div>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={detailOpen}
                title={detailData ? `Invoice ${detailData.nomor}` : "Detail Invoice"}
                onClose={() => setDetailOpen(false)}
                maxWidth="max-w-2xl"
            >
                {isLoadingDetail || !detailData ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                        Memuat detail invoice...
                    </p>
                ) : (
                    <div className="space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <p className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
                                    Sistem Inventaris
                                </p>
                                <h3 className="mt-1 text-xl font-bold text-slate-900">
                                    {detailData.nomor}
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Tanggal: {formatDateTime(detailData.tanggal)}
                                </p>
                            </div>

                            <div className="text-left sm:text-right">
                                <p className="text-xs font-medium text-slate-500">
                                    Kepada Client
                                </p>
                                <p className="text-sm font-semibold text-slate-900">
                                    {detailData.client_nama}
                                </p>
                                {detailData.client_email && (
                                    <p className="text-xs text-slate-500">
                                        {detailData.client_email}
                                    </p>
                                )}
                                {detailData.client_telepon && (
                                    <p className="text-xs text-slate-500">
                                        {detailData.client_telepon}
                                    </p>
                                )}
                                {detailData.client_alamat && (
                                    <p className="mt-0.5 max-w-xs text-xs text-slate-500">
                                        {detailData.client_alamat}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-slate-200">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                                        <th className="px-4 py-2.5">Barang</th>
                                        <th className="px-4 py-2.5 text-center">
                                            Qty
                                        </th>
                                        <th className="px-4 py-2.5 text-right">
                                            Harga
                                        </th>
                                        <th className="px-4 py-2.5 text-right">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {detailData.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-4 py-2.5 font-medium text-slate-900">
                                                {item.barang_nama}
                                            </td>
                                            <td className="px-4 py-2.5 text-center text-slate-600 tabular-nums">
                                                {item.qty}
                                            </td>
                                            <td className="px-4 py-2.5 text-right text-slate-600 tabular-nums">
                                                {formatRupiah(item.harga)}
                                            </td>
                                            <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                                                {formatRupiah(item.subtotal)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-wrap items-start justify-between gap-4 border-t border-slate-200 pt-4">
                            <div className="max-w-sm">
                                <p className="text-xs font-medium text-slate-500">
                                    Keterangan
                                </p>
                                <p className="mt-0.5 text-sm text-slate-700">
                                    {detailData.keterangan || "-"}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-medium text-slate-500">
                                    Total Tagihan
                                </p>
                                <p className="text-xl font-bold text-slate-900 tabular-nums">
                                    {formatRupiah(detailData.total)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-2 print:hidden">
                            <button
                                type="button"
                                onClick={() => setDetailOpen(false)}
                                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-blue-700"
                            >
                                <PrinterIcon className="h-4 w-4" />
                                <span>Cetak</span>
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={Boolean(deleteTarget)}
                title="Hapus Invoice"
                message={`Yakin ingin menghapus invoice "${deleteTarget?.nomor ?? ""}"? Data invoice dan item di dalamnya akan dihapus.`}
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
