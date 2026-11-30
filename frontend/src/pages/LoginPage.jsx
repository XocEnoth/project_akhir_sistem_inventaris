import { useState } from "react";
import {
    ArrowRightIcon,
    BrandMarkIcon,
    EyeIcon,
    EyeOffIcon,
    LockIcon,
    UserIcon,
} from "../components/Icons";

const SYSTEM_CAPABILITIES = [
    {
        title: "Master Barang",
        description:
            "Kelola daftar barang, harga, dan jumlah stok yang tersedia.",
    },
    {
        title: "Master Client",
        description:
            "Simpan dan kelola data pelanggan atau klien secara terpusat.",
    },
    {
        title: "Invoice",
        description:
            "Catat pembuatan dan riwayat transaksi invoice dengan praktis.",
    },
];

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [authFeedback, setAuthFeedback] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({
        username: "",
        password: "",
    });

    function handleUsernameChange(event) {
        setUsername(event.target.value);
        if (fieldErrors.username) {
            setFieldErrors((prev) => ({ ...prev, username: "" }));
        }
        if (authFeedback) setAuthFeedback(null);
    }

    function handlePasswordChange(event) {
        setPassword(event.target.value);
        if (fieldErrors.password) {
            setFieldErrors((prev) => ({ ...prev, password: "" }));
        }
        if (authFeedback) setAuthFeedback(null);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedUsername = username.trim();
        const nextErrors = {
            username: trimmedUsername ? "" : "Username wajib diisi.",
            password: password ? "" : "Password wajib diisi.",
        };
        setFieldErrors(nextErrors);

        if (nextErrors.username || nextErrors.password) {
            setAuthFeedback(null);
            return;
        }

        const loginApi = window.pywebview?.api?.login;
        if (!loginApi) {
            setAuthFeedback({
                type: "error",
                message: "Koneksi backend Python belum tersedia.",
            });
            return;
        }

        setIsSubmitting(true);
        setAuthFeedback(null);

        try {
            const res = await loginApi(trimmedUsername, password);
            if (res?.success) {
                setAuthFeedback({
                    type: "success",
                    message: `Login berhasil sebagai ${res.data?.username ?? trimmedUsername}.`,
                });
                return;
            }

            setAuthFeedback({
                type: "error",
                message: res?.message || "Username atau password salah.",
            });
        } catch (error) {
            setAuthFeedback({
                type: "error",
                message:
                    error?.message ||
                    "Terjadi kesalahan saat memverifikasi akun.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen w-full bg-slate-50 text-slate-900 lg:grid lg:grid-cols-12">
            <aside className="relative hidden overflow-hidden bg-slate-900 text-slate-100 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-8 xl:col-span-6 xl:p-14">
                <div
                    className="bg-inventory-grid pointer-events-none absolute inset-0"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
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

                <div className="relative z-10 my-auto py-4 xl:py-8">
                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                        Aplikasi Inventaris Sederhana
                    </span>

                    <h1 className="mt-4 max-w-md text-2xl leading-tight font-semibold tracking-tight text-white xl:mt-5 xl:text-4xl">
                        Kelola barang, client, dan invoice dengan rapi.
                    </h1>
                    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-300 xl:mt-3">
                        Masuk ke sistem untuk mengelola master barang, data
                        client, serta pencatatan invoice dalam satu aplikasi.
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-slate-800 pt-4 xl:mt-8 xl:space-y-3 xl:pt-6">
                        {SYSTEM_CAPABILITIES.map((item) => (
                            <li
                                key={item.title}
                                className="flex items-start gap-3"
                            >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                                <div>
                                    <p className="text-sm font-medium text-slate-100">
                                        {item.title}
                                    </p>
                                    <p className="text-xs leading-relaxed text-slate-400">
                                        {item.description}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-400 xl:pt-5">
                    <span>Sistem Inventaris v0.1</span>
                    <span>Autentikasi Diperlukan</span>
                </div>
            </aside>

            <main className="flex min-h-screen flex-col items-center justify-center px-5 py-8 sm:px-8 lg:col-span-7 xl:col-span-6">
                <div className="w-full max-w-100">
                    <div className="mb-7 flex items-center gap-3 lg:hidden">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                            <BrandMarkIcon className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-base font-semibold tracking-tight text-slate-900">
                                Sistem Inventaris
                            </p>
                            <p className="text-xs text-slate-500">
                                Inventaris & Invoice
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm shadow-slate-200/60 sm:p-8">
                        <div className="mb-6">
                            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                                Masuk ke Akun
                            </h2>
                            <p className="mt-1.5 text-sm text-slate-500">
                                Masukkan username dan password Anda untuk
                                melanjutkan.
                            </p>
                        </div>

                        {authFeedback && (
                            <div
                                role={
                                    authFeedback.type === "error"
                                        ? "alert"
                                        : "status"
                                }
                                className={`mb-5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                                    authFeedback.type === "error"
                                        ? "border-rose-200 bg-rose-50 text-rose-800"
                                        : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                }`}
                            >
                                {authFeedback.message}
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="username"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Username
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                        <UserIcon className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        autoFocus
                                        value={username}
                                        onChange={handleUsernameChange}
                                        placeholder="Masukkan username"
                                        aria-invalid={Boolean(
                                            fieldErrors.username,
                                        )}
                                        aria-describedby={
                                            fieldErrors.username
                                                ? "username-error"
                                                : undefined
                                        }
                                        className={`w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none ${
                                            fieldErrors.username
                                                ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                                                : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                                        }`}
                                    />
                                </div>
                                {fieldErrors.username && (
                                    <p
                                        id="username-error"
                                        className="mt-1.5 text-xs text-rose-600"
                                    >
                                        {fieldErrors.username}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                                        <LockIcon className="h-4 w-4" />
                                    </span>
                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={handlePasswordChange}
                                        placeholder="Masukkan password"
                                        aria-invalid={Boolean(
                                            fieldErrors.password,
                                        )}
                                        aria-describedby={
                                            fieldErrors.password
                                                ? "password-error"
                                                : undefined
                                        }
                                        className={`w-full rounded-xl border bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none ${
                                            fieldErrors.password
                                                ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                                                : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan password"
                                                : "Tampilkan password"
                                        }
                                        className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400 transition hover:text-slate-600 focus:text-slate-700 focus:outline-none"
                                    >
                                        {showPassword ? (
                                            <EyeOffIcon className="h-4 w-4" />
                                        ) : (
                                            <EyeIcon className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                {fieldErrors.password && (
                                    <p
                                        id="password-error"
                                        className="mt-1.5 text-xs text-rose-600"
                                    >
                                        {fieldErrors.password}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-600/30 focus:ring-offset-2 focus:outline-none active:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-400"
                            >
                                <span>
                                    {isSubmitting
                                        ? "Memverifikasi..."
                                        : "Masuk"}
                                </span>
                                <ArrowRightIcon className="h-4 w-4" />
                            </button>
                        </form>

                        <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
                            Belum memiliki akses? Hubungi administrator sistem.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
