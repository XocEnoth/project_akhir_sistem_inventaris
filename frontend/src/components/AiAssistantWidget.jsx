import { useEffect, useRef, useState } from "react";
import { callApi } from "../utils/api";
import { ChatIcon, CloseIcon, RefreshIcon, SendIcon } from "./Icons";

let nextMessageId = 1;

function createMessageId(prefix) {
    const id = `${prefix}-${nextMessageId}`;
    nextMessageId += 1;
    return id;
}

const QUICK_PROMPTS = [
    "Tampilkan daftar barang",
    "Cek daftar client",
    "Invoice terbaru apa saja?",
];

const WELCOME_MESSAGE = {
    id: "welcome",
    role: "assistant",
    content:
        "Halo! Saya asisten pencarian data. Tanyakan informasi seputar data barang, client, atau invoice yang ada di sistem.",
};

export default function AiAssistantWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([WELCOME_MESSAGE]);
    const [input, setInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isSending, isOpen]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    function handleReset() {
        if (isSending) return;
        setMessages([WELCOME_MESSAGE]);
        setInput("");
    }

    async function sendPrompt(rawText) {
        const text = rawText.trim();
        if (!text || isSending) return;

        const userMsg = {
            id: createMessageId("user"),
            role: "user",
            content: text,
        };

        const historyPayload = messages
            .filter((m) => m.id !== "welcome" && !m.isError)
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content }));

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setIsSending(true);

        const res = await callApi("ask_assistant", text, historyPayload);
        setIsSending(false);

        if (!res.success) {
            setMessages((prev) => [
                ...prev,
                {
                    id: createMessageId("err"),
                    role: "assistant",
                    isError: true,
                    content:
                        res.message ||
                        "Maaf, asisten belum bisa menjawab saat ini. Silakan coba lagi.",
                },
            ]);
            return;
        }

        setMessages((prev) => [
            ...prev,
            {
                id: createMessageId("ai"),
                role: "assistant",
                content: res.data?.reply || "Tidak ada jawaban.",
            },
        ]);
    }

    function handleSubmit(event) {
        event.preventDefault();
        sendPrompt(input);
    }

    const showQuickPrompts = messages.length === 1 && !isSending;

    return (
        <div className="print:hidden">
            {/* Tombol Mengambang Kanan Bawah */}
            {!isOpen && (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Buka asisten pencarian AI"
                    className="fixed right-5 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-600/40 focus:ring-offset-2 focus:outline-none active:bg-blue-800"
                >
                    <ChatIcon className="h-5 w-5" />
                    <span>Asisten AI</span>
                </button>
            )}

            {/* Modal Popup Chat */}
            {isOpen && (
                <section
                    role="dialog"
                    aria-label="Asisten Pencarian AI"
                    className="fixed right-5 bottom-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 sm:max-w-md"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-3.5 text-white">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
                                <ChatIcon className="h-4 w-4" />
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold">
                                    Asisten Pencarian
                                </h2>
                                <p className="text-[11px] text-slate-400">
                                    Cari info barang, client & invoice
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={handleReset}
                                disabled={isSending}
                                title="Reset percakapan"
                                aria-label="Reset percakapan"
                                className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <RefreshIcon className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                title="Tutup chat"
                                aria-label="Tutup chat"
                                className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            >
                                <CloseIcon className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Area Pesan */}
                    <div className="h-80 space-y-3 overflow-y-auto bg-slate-50 p-4 sm:h-96">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${
                                    msg.role === "user"
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                                        msg.role === "user"
                                            ? "rounded-br-sm bg-blue-600 text-white"
                                            : msg.isError
                                              ? "rounded-bl-sm border border-amber-200 bg-amber-50 text-amber-900"
                                              : "rounded-bl-sm border border-slate-200 bg-white text-slate-800 shadow-2xs"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))}

                        {showQuickPrompts && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {QUICK_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => sendPrompt(prompt)}
                                        className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}

                        {isSending && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-2xs">
                                    Mencari data...
                                </div>
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Form Input */}
                    <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            maxLength={500}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isSending}
                            placeholder="Cari barang, client, atau invoice..."
                            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />
                        <button
                            type="submit"
                            disabled={isSending || !input.trim()}
                            aria-label="Kirim pesan"
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                        >
                            <SendIcon className="h-4 w-4" />
                        </button>
                    </form>
                </section>
            )}
        </div>
    );
}
