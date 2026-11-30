import { useState } from "react";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/DashboardPage";

const PLACEHOLDER_TITLES = {
    barang: "Master Barang",
    client: "Master Client",
    invoice: "Invoice",
};

export default function App() {
    const [activePage, setActivePage] = useState("dashboard");

    return (
        <AppLayout activePage={activePage} onNavigate={setActivePage}>
            {activePage === "dashboard" ? (
                <DashboardPage onNavigate={setActivePage} />
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <h2 className="text-base font-semibold text-slate-900">
                        Halaman {PLACEHOLDER_TITLES[activePage]}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Modul ini akan kita bangun di langkah berikutnya.
                    </p>
                </div>
            )}
        </AppLayout>
    );
}
