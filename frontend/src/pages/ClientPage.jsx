import { useEffect, useState } from "react";
import {
    EditIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon,
} from "../components/Icons";
import { ConfirmDialog, Modal } from "../components/Modal";
import { callApi } from "../utils/api";

const EMPTY_FORM = { nama: "", email: "", telepon: "", alamat: "" };

export default function ClientPage() {
    const [clients, setClients] = useState([]);
    const [search, setSearch] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [pageFeedback, setPageFeedback] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        let active = true;

        async function fetchClients() {
            setIsLoading(true);
            const res = await callApi("get_clients");
            if (!active) return;

            setIsLoading(false);
            if (!res.success) {
                setPageFeedback({
                    type: "error",
                    message: res.message || "Gagal memuat data client.",
                });
                return;
            }
            setClients(res.data ?? []);
        }

        fetchClients();
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const filteredClients = clients.filter((client) => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return true;
        return (
            client.nama.toLowerCase().includes(keyword) ||
            (client.email || "").toLowerCase().includes(keyword) ||
            (client.telepon || "").toLowerCase().includes(keyword) ||
            (client.alamat || "").toLowerCase().includes(keyword)
        );
    });

    function openCreateModal() {
        setEditingClient(null);
        setFormData(EMPTY_FORM);
        setFormError("");
        setFormOpen(true);
    }

    function openEditModal(client) {
        setEditingClient(client);
        setFormData({
            nama: client.nama,
            email: client.email || "",
            telepon: client.telepon || "",
            alamat: client.alamat || "",
        });
        setFormError("");
        setFormOpen(true);
    }

    function closeFormModal() {
        if (isSaving) return;
        setFormOpen(false);
        setEditingClient(null);
        setFormError("");
    }

    async function handleSave(event) {
        event.preventDefault();

        const nama = formData.nama.trim();
        const email = formData.email.trim();
        const telepon = formData.telepon.trim();
        const alamat = formData.alamat.trim();

        if (!nama) {
            setFormError("Nama client wajib diisi.");
            return;
        }
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            setFormError("Format email tidak valid.");
            return;
        }

        setIsSaving(true);
        setFormError("");

        const res = editingClient
            ? await callApi(
                  "update_client",
                  editingClient.id,
                  nama,
                  email,
                  telepon,
                  alamat,
              )
            : await callApi("create_client", nama, email, telepon, alamat);

        setIsSaving(false);

        if (!res.success) {
            setFormError(res.message || "Gagal menyimpan data client.");
            return;
        }

        setFormOpen(false);
        setEditingClient(null);
        setPageFeedback({
            type: "success",
            message: res.message || "Data client berhasil disimpan.",
        });
        setRefreshKey((k) => k + 1);
    }

    async function handleConfirmDelete() {
        if (!deleteTarget) return;

        setIsDeleting(true);
        setDeleteError("");
        const res = await callApi("delete_client", deleteTarget.id);
        setIsDeleting(false);

        if (!res.success) {
            setDeleteError(res.message || "Gagal menghapus client.");
            return;
        }

        setDeleteTarget(null);
        setPageFeedback({
            type: "success",
            message: res.message || "Client berhasil dihapus.",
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
                        placeholder="Cari nama, email, atau telepon..."
                        className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
                >
                    <PlusIcon className="h-4 w-4" />
                    <span>Tambah Client</span>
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
                                <th className="px-5 py-3.5">Nama Client</th>
                                <th className="px-5 py-3.5">Kontak</th>
                                <th className="px-5 py-3.5">Alamat</th>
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
                                        Memuat data client...
                                    </td>
                                </tr>
                            ) : filteredClients.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-slate-500"
                                    >
                                        {search.trim()
                                            ? "Tidak ada client yang cocok dengan pencarian."
                                            : "Belum ada data client. Klik 'Tambah Client' untuk memulai."}
                                    </td>
                                </tr>
                            ) : (
                                filteredClients.map((client, index) => (
                                    <tr
                                        key={client.id}
                                        className="transition hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 text-slate-500 tabular-nums">
                                            {index + 1}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {client.nama}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">
                                            <p>{client.email || "-"}</p>
                                            <p className="text-xs text-slate-400">
                                                {client.telepon || "-"}
                                            </p>
                                        </td>
                                        <td className="max-w-xs px-5 py-3.5 text-slate-600">
                                            <p className="line-clamp-2">
                                                {client.alamat || "-"}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(client)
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
                                                        setDeleteTarget(client);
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
                title={editingClient ? "Edit Client" : "Tambah Client"}
                subtitle="Simpan informasi pelanggan atau instansi penerima invoice."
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
                            htmlFor="client-nama"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Nama Client
                        </label>
                        <input
                            id="client-nama"
                            type="text"
                            maxLength={100}
                            value={formData.nama}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    nama: e.target.value,
                                }))
                            }
                            placeholder="Contoh: PT Maju Bersama"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="client-email"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Email{" "}
                                <span className="font-normal text-slate-400">
                                    (opsional)
                                </span>
                            </label>
                            <input
                                id="client-email"
                                type="email"
                                maxLength={100}
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        email: e.target.value,
                                    }))
                                }
                                placeholder="client@perusahaan.com"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="client-telepon"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Telepon{" "}
                                <span className="font-normal text-slate-400">
                                    (opsional)
                                </span>
                            </label>
                            <input
                                id="client-telepon"
                                type="text"
                                maxLength={20}
                                value={formData.telepon}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        telepon: e.target.value,
                                    }))
                                }
                                placeholder="081234567890"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="client-alamat"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Alamat{" "}
                            <span className="font-normal text-slate-400">
                                (opsional)
                            </span>
                        </label>
                        <textarea
                            id="client-alamat"
                            rows={3}
                            maxLength={500}
                            value={formData.alamat}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    alamat: e.target.value,
                                }))
                            }
                            placeholder="Alamat lengkap client"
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
                title="Hapus Client"
                message={`Yakin ingin menghapus client "${deleteTarget?.nama ?? ""}"? Tindakan ini tidak dapat dibatalkan.`}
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
