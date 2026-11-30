import { useState } from "react";
import AppLayout from "./components/AppLayout";
import BarangPage from "./pages/BarangPage";
import ClientPage from "./pages/ClientPage";
import DashboardPage from "./pages/DashboardPage";
import InvoicePage from "./pages/InvoicePage";

export default function App() {
    const [activePage, setActivePage] = useState("dashboard");

    return (
        <AppLayout activePage={activePage} onNavigate={setActivePage}>
            {activePage === "dashboard" && (
                <DashboardPage onNavigate={setActivePage} />
            )}
            {activePage === "barang" && <BarangPage />}
            {activePage === "client" && <ClientPage />}
            {activePage === "invoice" && <InvoicePage />}
        </AppLayout>
    );
}
