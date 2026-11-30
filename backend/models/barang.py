from decimal import Decimal, InvalidOperation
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

def _serialize_barang(row):
    return {
        "id": row["id"],
        "nama": row["nama"],
        "deskripsi": row["deskripsi"] or "",
        "harga": float(row["harga"]),
    }

def _validate_barang(nama, deskripsi, harga):
    nama = str(nama or "").strip()
    if not nama or len(nama) > 100:
        return None, "Nama barang wajib diisi (maksimal 100 karakter)."

    deskripsi = str(deskripsi or "").strip()
    if len(deskripsi) > 1000:
        return None, "Deskripsi maksimal 1000 karakter."

    if isinstance(harga, bool):
        return None, "Harga harus berupa angka valid minimal 0."

    try:
        parsed_harga = Decimal(str(harga).strip())
    except (InvalidOperation, ValueError):
        return None, "Harga harus berupa angka valid minimal 0."

    if (
        not parsed_harga.is_finite()
        or parsed_harga < 0
        or parsed_harga > Decimal("9999999999999.99")
    ):
        return None, "Harga harus berupa angka valid minimal 0."

    return {
        "nama": nama,
        "deskripsi": deskripsi,
        "harga": parsed_harga.quantize(Decimal("0.01")),
    }, None

def list_barang():
    rows = execute_query(
        "SELECT id, nama, deskripsi, harga FROM barang ORDER BY id DESC"
    )
    barang_list = []
    for row in rows:
        barang_list.append(_serialize_barang(row))
    return barang_list

def get_barang_by_id(barang_id):
    parsed_id = _parse_id(barang_id)
    if not parsed_id:
        return None

    rows = execute_query(
        "SELECT id, nama, deskripsi, harga FROM barang WHERE id = %s",
        (parsed_id,),
    )
    if not rows:
        return None
    return _serialize_barang(rows[0])

def create_barang(nama, deskripsi, harga):
    data, error = _validate_barang(nama, deskripsi, harga)
    if error:
        return None, error

    new_id = execute_query(
        "INSERT INTO barang (nama, deskripsi, harga) VALUES (%s, %s, %s)",
        (data["nama"], data["deskripsi"], data["harga"]),
        fetch=False,
    )
    return get_barang_by_id(new_id), None

def update_barang(barang_id, nama, deskripsi, harga):
    parsed_id = _parse_id(barang_id)
    if not parsed_id:
        return None, "ID barang tidak valid."

    if not get_barang_by_id(parsed_id):
        return None, "Barang tidak ditemukan."

    data, error = _validate_barang(nama, deskripsi, harga)
    if error:
        return None, error

    execute_query(
        "UPDATE barang SET nama = %s, deskripsi = %s, harga = %s WHERE id = %s",
        (data["nama"], data["deskripsi"], data["harga"], parsed_id),
        fetch=False,
    )
    return get_barang_by_id(parsed_id), None

def delete_barang(barang_id):
    parsed_id = _parse_id(barang_id)
    if not parsed_id:
        return False, "ID barang tidak valid."

    if not get_barang_by_id(parsed_id):
        return False, "Barang tidak ditemukan."

    used = execute_query(
        "SELECT id FROM invoice_items WHERE barang_id = %s LIMIT 1",
        (parsed_id,),
    )
    if used:
        return False, "Barang tidak dapat dihapus karena sudah tercatat pada invoice."

    execute_query("DELETE FROM barang WHERE id = %s", (parsed_id,), fetch=False)
    return True, None
