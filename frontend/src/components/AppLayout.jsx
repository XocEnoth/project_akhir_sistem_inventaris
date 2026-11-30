import { useState } from "react";
import AiAssistantWidget from "./AiAssistantWidget";
import {
    BrandMarkIcon,
    CloseIcon,
    DashboardIcon,
    MenuIcon,
    PackageIcon,
    ReceiptIcon,
    UsersIcon,
} from "./Icons";

const NAV_ITEMS = [
    {
        id: "dashboard",
        label: "Dashboard",
        subtitle: "Ringkasan sistem inventaris",
        icon: DashboardIcon,
    },
    {
        id: "barang",
        label: "Master Barang",
        subtitle: "Kelola daftar barang, deskripsi, dan harga",
        icon: PackageIcon,
    },
    {
        id: "client",
        label: "Master Client",
        subtitle: "Kelola data pelanggan atau klien",
        icon: UsersIcon,
    },
    {
        id: "invoice",
        label: "Invoice",
        subtitle: "Buat dan pantau transaksi invoice",
        icon: ReceiptIcon,
    },
];

function SidebarContent({ activePage, onNavigate, onCloseMobile }) {
    function handleSelect(pageId) {
        onNavigate(pageId);
        onCloseMobile?.();
    }

    return (
        <div className="flex h-full flex-col justify-between bg-slate-900 p-5 text-slate-100">
            <div>
                <div className="flex items-center justify-between gap-3 px-1">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
                            <BrandMarkIcon className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold tracking-tight text-white">
                                Sistem Inventaris
                            </p>
                            <p className="text-xs text-slate-400">
                                Inventaris & Invoice
                            </p>
                        </div>
                    </div>

                    {onCloseMobile && (
                        <button
                            type="button"
                            onClick={onCloseMobile}
                            aria-label="Tutup menu"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
                        >
                            <CloseIcon className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <nav className="mt-7 space-y-1.5" aria-label="Navigasi utama">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = activePage === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelect(item.id)}
                                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                                    isActive
                                        ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t border-slate-800 pt-4 text-xs text-slate-400">
                <p>Sistem Inventaris</p>
                <p className="mt-0.5 text-slate-500">
                    Master Barang, Client & Invoice
                </p>
            </div>
        </div>
    );
}

export default function AppLayout({ activePage, onNavigate, children }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const currentNav =
        NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
            <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 print:hidden">
                <SidebarContent
                    activePage={activePage}
                    onNavigate={onNavigate}
                />
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden print:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 h-full w-64 shadow-xl">
                        <SidebarContent
                            activePage={activePage}
                            onNavigate={onNavigate}
                            onCloseMobile={() => setMobileMenuOpen(false)}
                        />
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-5 py-3.5 backdrop-blur sm:px-7 print:hidden">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Buka menu"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                        >
                            <MenuIcon className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                                {currentNav.label}
                            </h1>
                            <p className="text-xs text-slate-500">
                                {currentNav.subtitle}
                            </p>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-5 sm:p-7">{children}</main>
            </div>

            <AiAssistantWidget />
        </div>
    );
}
