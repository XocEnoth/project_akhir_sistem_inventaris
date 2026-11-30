import { useEffect, useState } from "react";
import {
    ArrowRightIcon,
    PackageIcon,
    PlusIcon,
    ReceiptIcon,
    UsersIcon,
} from "../components/Icons";
import { callApi } from "../utils/api";
import { formatDateTime, formatRupiah } from "../utils/format";

export default function DashboardPage({ onNavigate }) {
    const [summary, setSummary] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        async function fetchSummary() {
            setIsLoading(true);
            setErrorMessage("");
            const res = await callApi("get_dashboard");
            if (!active) return;

            setIsLoading(false);
            if (!res.success) {
                setErrorMessage(
                    res.message || "Gagal memuat ringkasan dashboard.",
                );
                return;
            }
            setSummary(res.data);
        }

        fetchSummary();
        return () => {
            active = false;
        };
    }, [refreshKey]);

    const stats = summary?.stats ?? {
        total_barang: 0,
        total_client: 0,
        total_invoice: 0,
        total_nilai: 0,
    };

    const statCards = [
        {
            label: "Master Barang",
            value: stats.total_barang,
            sublabel: "Total item terdaftar",
            icon: PackageIcon,
            accent: "bg-blue-50 text-blue-600",
            target: "barang",
        },
        {
            label: "Master Client",
            value: stats.total_client,
            sublabel: "Total client aktif",
            icon: UsersIcon,
            accent: "bg-indigo-50 text-indigo-600",
            target: "client",
        },
        {
            label: "Total Invoice",
            value: stats.total_invoice,
            sublabel: "Transaksi tercatat",
            icon: ReceiptIcon,
            accent: "bg-emerald-50 text-emerald-600",
            target: "invoice",
        },
        {
            label: "Nilai Invoice",
            value: formatRupiah(stats.total_nilai),
            sublabel: "Akumulasi total tagihan",
            icon: ReceiptIcon,
            accent: "bg-amber-50 text-amber-600",
            target: "invoice",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Bar Aksi Cepat */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => onNavigate("barang")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-blue-700"
                    >
                        <PlusIcon className="h-3.5 w-3.5" />
                        <span>Kelola Barang</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate("client")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-blue-700"
                    >
                        <PlusIcon className="h-3.5 w-3.5" />
                        <span>Kelola Client</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigate("invoice")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
                    >
                        <PlusIcon className="h-3.5 w-3.5" />
                        <span>Buat Invoice</span>
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => setRefreshKey((k) => k + 1)}
                    disabled={isLoading}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isLoading ? "Memuat..." : "Muat Ulang"}
                </button>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                    {errorMessage}
                </div>
            )}

            {/* Kartu Statistik */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.label}
                            type="button"
                            onClick={() => onNavigate(card.target)}
                            className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-blue-300 hover:shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-500">
                                    {card.label}
                                </span>
                                <span
                                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                            </div>
                            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                {isLoading ? "..." : card.value}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {card.sublabel}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* Daftar Ringkas Terbaru */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Invoice Terbaru
                            </h2>
                            <p className="text-xs text-slate-500">
                                5 transaksi invoice terakhir
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onNavigate("invoice")}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                            <span>Lihat semua</span>
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {!isLoading &&
                        (!summary?.recent_invoices ||
                            summary.recent_invoices.length === 0) ? (
                            <p className="px-5 py-8 text-center text-sm text-slate-500">
                                Belum ada invoice yang dibuat.
                            </p>
                        ) : (
                            (summary?.recent_invoices ?? []).map((inv) => (
                                <div
                                    key={inv.id}
                                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-900">
                                            {inv.nomor}
                                        </p>
                                        <p className="truncate text-xs text-slate-500">
                                            {inv.client_nama} &bull;{" "}
                                            {formatDateTime(inv.tanggal)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                                        {formatRupiah(inv.total)}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Katalog Barang Terbaru
                            </h2>
                            <p className="text-xs text-slate-500">
                                5 data barang terakhir ditambahkan
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onNavigate("barang")}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                            <span>Lihat semua</span>
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {!isLoading &&
                        (!summary?.recent_barang ||
                            summary.recent_barang.length === 0) ? (
                            <p className="px-5 py-8 text-center text-sm text-slate-500">
                                Belum ada data barang terdaftar.
                            </p>
                        ) : (
                            (summary?.recent_barang ?? []).map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-900">
                                            {item.nama}
                                        </p>
                                        <p className="truncate text-xs text-slate-500">
                                            {item.deskripsi || "Tanpa deskripsi"}
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                                        {formatRupiah(item.harga)}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
