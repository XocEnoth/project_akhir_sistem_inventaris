import re
from backend.database import execute_query

def _parse_id(value):
    if isinstance(value, bool):
        return None

    try:
        num = int(value)
    except (ValueError, TypeError):
        return None

    if num <= 0:
        return None

    return num

def _serialize_client(row):
    return {
        "id": row["id"],
        "nama": row["nama"],
        "email": row["email"] or "",
        "telepon": row["telepon"] or "",
        "alamat": row["alamat"] or "",
    }

def _validate_client(nama, email, telepon, alamat):
    nama = str(nama or "").strip()
    if not nama or len(nama) > 100:
        return None, "Nama client wajib diisi (maksimal 100 karakter)."

    email = str(email or "").strip()
    if len(email) > 100:
        return None, "Email maksimal 100 karakter."
    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return None, "Format email tidak valid."

    telepon = str(telepon or "").strip()
    if len(telepon) > 20:
        return None, "Nomor telepon maksimal 20 karakter."
    if telepon and not re.fullmatch(r"[0-9+\-\s()]+", telepon):
        return None, "Nomor telepon hanya boleh berisi angka dan simbol +, -, (), spasi."

    alamat = str(alamat or "").strip()
    if len(alamat) > 500:
        return None, "Alamat maksimal 500 karakter."

    return {
        "nama": nama,
        "email": email,
        "telepon": telepon,
        "alamat": alamat,
    }, None

def list_clients():
    rows = execute_query(
        "SELECT id, nama, email, telepon, alamat FROM clients ORDER BY id DESC"
    )
    client_list = []
    for row in rows:
        client_list.append(_serialize_client(row))
    return client_list

def get_client_by_id(client_id):
    parsed_id = _parse_id(client_id)
    if not parsed_id:
        return None

    rows = execute_query(
        "SELECT id, nama, email, telepon, alamat FROM clients WHERE id = %s",
        (parsed_id,),
    )
    if not rows:
        return None
    return _serialize_client(rows[0])

def create_client(nama, email, telepon, alamat):
    data, error = _validate_client(nama, email, telepon, alamat)
    if error:
        return None, error

    new_id = execute_query(
        "INSERT INTO clients (nama, email, telepon, alamat) VALUES (%s, %s, %s, %s)",
        (data["nama"], data["email"], data["telepon"], data["alamat"]),
        fetch=False,
    )
    return get_client_by_id(new_id), None

def update_client(client_id, nama, email, telepon, alamat):
    parsed_id = _parse_id(client_id)
    if not parsed_id:
        return None, "ID client tidak valid."

    if not get_client_by_id(parsed_id):
        return None, "Client tidak ditemukan."

    data, error = _validate_client(nama, email, telepon, alamat)
    if error:
        return None, error

    execute_query(
        "UPDATE clients SET nama = %s, email = %s, telepon = %s, alamat = %s WHERE id = %s",
        (data["nama"], data["email"], data["telepon"], data["alamat"], parsed_id),
        fetch=False,
    )
    return get_client_by_id(parsed_id), None

def delete_client(client_id):
    parsed_id = _parse_id(client_id)
    if not parsed_id:
        return False, "ID client tidak valid."

    if not get_client_by_id(parsed_id):
        return False, "Client tidak ditemukan."

    used = execute_query(
        "SELECT id FROM invoices WHERE client_id = %s LIMIT 1",
        (parsed_id,),
    )
    if used:
        return False, "Client tidak dapat dihapus karena memiliki riwayat invoice."

    execute_query("DELETE FROM clients WHERE id = %s", (parsed_id,), fetch=False)
    return True, None
