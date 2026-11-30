import {
    ArrowRightIcon,
    PackageIcon,
    ReceiptIcon,
    UsersIcon,
} from "../components/Icons";

const MODULE_CARDS = [
    {
        id: "barang",
        title: "Master Barang",
        description: "Kelola daftar barang, deskripsi, dan harga produk.",
        icon: PackageIcon,
        accent: "bg-blue-50 text-blue-600",
    },
    {
        id: "client",
        title: "Master Client",
        description: "Simpan dan kelola data pelanggan atau klien.",
        icon: UsersIcon,
        accent: "bg-indigo-50 text-indigo-600",
    },
    {
        id: "invoice",
        title: "Invoice",
        description: "Buat dan pantau transaksi invoice dengan mudah.",
        icon: ReceiptIcon,
        accent: "bg-emerald-50 text-emerald-600",
    },
];

export default function DashboardPage({ onNavigate }) {
    return (
        <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
                <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    Sistem Inventaris
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
                    Selamat datang di Sistem Inventaris
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Pilih salah satu modul di bawah ini atau lewat menu sidebar
                    untuk mulai mengelola data.
                </p>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {MODULE_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                        <button
                            key={card.id}
                            type="button"
                            onClick={() => onNavigate(card.id)}
                            className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:border-blue-300 hover:shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </span>
                                <ArrowRightIcon className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
                            </div>
                            <h3 className="mt-4 text-base font-semibold text-slate-900">
                                {card.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                {card.description}
                            </p>
                        </button>
                    );
                })}
            </section>
        </div>
    );
}
