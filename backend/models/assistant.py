import json
import re
import urllib.error
import urllib.request
import backend.models.barang as barang_model
import backend.models.client as client_model
import backend.models.dashboard as dashboard_model
import backend.models.invoice as invoice_model
from backend.config import get_ai_config

_INTENT_PROMPT = """Kamu pengklasifikasi pertanyaan untuk aplikasi Sistem Inventaris.
Balas HANYA dengan JSON valid tanpa teks lain, format:
{"target": "<barang|client|invoice|dashboard|tolak>", "keyword": "<kata kunci pencarian atau string kosong>"}

Aturan:
- "barang": jika menanyakan daftar, harga, atau info barang.
- "client": jika menanyakan daftar, kontak, email, telepon, atau alamat client.
- "invoice": jika menanyakan nomor, total, tanggal, atau rincian transaksi invoice.
- "dashboard": jika menanyakan ringkasan umum / total keseluruhan data.
- "tolak": jika di luar topik pencarian data barang, client, atau invoice (misal ngobrol bebas, coding, tambah/edit/hapus data).
- "keyword": ambil kata kunci spesifik saja (misal "kertas", "PT Maju", "INV-2026"), atau "" jika menanyakan semua/terbaru."""

_ANSWER_PROMPT = """Kamu Asisten Pencarian Sistem Inventaris.
Tugasmu HANYA merangkum jawaban dari DATA JSON yang diberikan secara singkat, jelas, dan ramah dalam Bahasa Indonesia.
- Format harga dalam Rupiah (contoh: Rp 50.000).
- Jangan mengarang data yang tidak ada di DATA JSON.
- Jika DATA JSON kosong, sampaikan bahwa data tidak ditemukan."""

_FRIENDLY_ERROR = (
    "Maaf, asisten sedang tidak dapat memproses permintaan saat ini. "
    "Silakan coba lagi beberapa saat."
)

_REFUSAL_MESSAGE = (
    "Maaf, saya hanya bisa membantu mencari informasi seputar data Barang, "
    "Client, dan Invoice yang ada di sistem."
)

def _extract_reply_text(response_data):
    choices = response_data.get("choices")
    if not choices:
        return None

    content = choices[0].get("message", {}).get("content")
    if isinstance(content, str):
        return content.strip()

    if isinstance(content, list):
        parts = []
        for part in content:
            if isinstance(part, dict) and part.get("text"):
                parts.append(str(part["text"]))
        combined = "\n".join(parts).strip()
        if combined:
            return combined

    return None

def _call_ai(messages, ai_config):
    endpoint = ai_config["base_url"].rstrip("/") + "/chat/completions"
    body = json.dumps({
        "model": ai_config["model"],
        "messages": messages,
        "temperature": 0.1,
    }).encode("utf-8")

    request = urllib.request.Request(
        endpoint,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Bearer {ai_config['api_key']}",
            "User-Agent": "SistemInventaris/1.0",
        },
        method="POST",
    )

    try:
        response = urllib.request.urlopen(request, timeout=30)
        try:
            raw_body = response.read().decode("utf-8")
        finally:
            response.close()
    except urllib.error.HTTPError as err:
        print(f"[Assistant] HTTP error {err.code}")
        return None, _FRIENDLY_ERROR
    except (urllib.error.URLError, TimeoutError) as err:
        print(f"[Assistant] Koneksi gagal: {err}")
        return None, _FRIENDLY_ERROR

    try:
        parsed = json.loads(raw_body)
    except json.JSONDecodeError:
        print("[Assistant] Respon server bukan JSON valid.")
        return None, _FRIENDLY_ERROR

    reply = _extract_reply_text(parsed)
    if not reply:
        print("[Assistant] Respon AI kosong.")
        return None, _FRIENDLY_ERROR

    return reply, None

def _parse_intent(raw_text):
    match = re.search(r"\{.*\}", raw_text, re.DOTALL)
    if not match:
        return None

    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None

    target = str(data.get("target") or "").strip().lower()
    if target not in ("barang", "client", "invoice", "dashboard", "tolak"):
        return None

    keyword = str(data.get("keyword") or "").strip().lower()
    return {"target": target, "keyword": keyword}

def _matches(keyword, fields):
    if not keyword:
        return True
    for value in fields:
        if keyword in str(value or "").lower():
            return True
    return False

def _find_data(target, keyword):
    if target == "dashboard":
        return dashboard_model.get_dashboard_summary()

    if target == "barang":
        hasil = []
        for item in barang_model.list_barang():
            if _matches(keyword, [item["nama"], item["deskripsi"]]):
                hasil.append(item)
            if len(hasil) >= 20:
                break
        return hasil

    if target == "client":
        hasil = []
        for client in client_model.list_clients():
            if _matches(keyword, [client["nama"], client["email"], client["telepon"], client["alamat"]]):
                hasil.append(client)
            if len(hasil) >= 20:
                break
        return hasil

    if target == "invoice":
        hasil = []
        for inv in invoice_model.list_invoices()[:25]:
            detail = invoice_model.get_invoice_detail(inv["id"])
            if not detail:
                continue
            item_names = []
            for row in detail["items"]:
                item_names.append(row["barang_nama"])
            fields = [detail["nomor"], detail["client_nama"], detail["keterangan"], " ".join(item_names)]
            if _matches(keyword, fields):
                hasil.append(detail)
            if len(hasil) >= 10:
                break
        return hasil

    return []

def ask_assistant(message, history=None):
    clean_message = str(message or "").strip()
    if not clean_message:
        return None, "Pertanyaan tidak boleh kosong."
    if len(clean_message) > 500:
        return None, "Pertanyaan maksimal 500 karakter."

    ai_config = get_ai_config()
    if not ai_config["base_url"] or not ai_config["model"] or not ai_config["api_key"]:
        print("[Assistant] Konfigurasi AI_BASE_URL, AI_MODEL, atau AI_API_KEY di .env belum lengkap.")
        return None, "Maaf, fitur asisten belum dapat digunakan saat ini."

    intent_messages = [{"role": "system", "content": _INTENT_PROMPT}]
    if isinstance(history, list):
        for item in history[-4:]:
            if not isinstance(item, dict):
                continue
            role = item.get("role")
            content = str(item.get("content") or "").strip()
            if role in ("user", "assistant") and content:
                intent_messages.append({"role": role, "content": content[:500]})
    intent_messages.append({"role": "user", "content": clean_message})

    raw_intent, error = _call_ai(intent_messages, ai_config)
    if error:
        return None, error

    intent = _parse_intent(raw_intent)
    if not intent:
        return _REFUSAL_MESSAGE, None

    if intent["target"] == "tolak":
        return _REFUSAL_MESSAGE, None

    found_data = _find_data(intent["target"], intent["keyword"])
    data_json = json.dumps(found_data, ensure_ascii=False)

    answer_messages = [
        {"role": "system", "content": _ANSWER_PROMPT},
        {
            "role": "user",
            "content": f"Pertanyaan: {clean_message}\n\nDATA JSON:\n{data_json}",
        },
    ]
    return _call_ai(answer_messages, ai_config)