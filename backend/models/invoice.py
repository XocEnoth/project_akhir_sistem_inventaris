from datetime import datetime
from decimal import Decimal
from backend.database import execute_query, get_connection

def _parse_id(value):
    if isinstance(value, bool):
        return None

    try:
        num = int(value)
    except (ValueError, TypeError):
        return None

    if num <= 0 or num > 1_000_000_000:
        return None

    return num

def _format_datetime(value):
    if hasattr(value, "strftime"):
        return value.strftime("%Y-%m-%d %H:%M:%S")
    return str(value)

def _parse_tanggal(value):
    if not value or not str(value).strip():
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    text = str(value).strip()
    formats = ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M", "%Y-%m-%d %H:%M", "%Y-%m-%d")
    for fmt in formats:
        try:
            dt = datetime.strptime(text, fmt)
            if fmt == "%Y-%m-%d":
                now = datetime.now()
                dt = dt.replace(hour=now.hour, minute=now.minute, second=now.second)
            return dt.strftime("%Y-%m-%d %H:%M:%S")
        except ValueError:
            continue
    return None

def _generate_invoice_number(cursor):
    date_part = datetime.now().strftime("%Y%m%d")
    prefix = f"INV-{date_part}-"
    cursor.execute(
        "SELECT nomor FROM invoices WHERE nomor LIKE %s ORDER BY id DESC LIMIT 1",
        (f"{prefix}%",),
    )
    latest = cursor.fetchone()
    seq = 1
    if latest and latest["nomor"].startswith(prefix):
        tail = latest["nomor"][len(prefix):]
        if tail.isdigit():
            seq = int(tail) + 1

    candidate = f"{prefix}{seq:04d}"
    cursor.execute("SELECT id FROM invoices WHERE nomor = %s", (candidate,))
    while cursor.fetchone() is not None:
        seq += 1
        candidate = f"{prefix}{seq:04d}"
        cursor.execute("SELECT id FROM invoices WHERE nomor = %s", (candidate,))

    return candidate

def _serialize_invoice(row):
    return {
        "id": row["id"],
        "nomor": row["nomor"],
        "tanggal": _format_datetime(row["tanggal"]),
        "client_id": row["client_id"],
        "client_nama": row.get("client_nama") or "-",
        "total": float(row["total"]),
        "keterangan": row.get("keterangan") or "",
        "item_count": int(row.get("item_count") or 0),
    }

def list_invoices():
    rows = execute_query(
        """
        SELECT
            i.id,
            i.nomor,
            i.tanggal,
            i.client_id,
            i.total,
            i.keterangan,
            c.nama AS client_nama,
            COUNT(ii.id) AS item_count
        FROM invoices i
        LEFT JOIN clients c ON c.id = i.client_id
        LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
        GROUP BY i.id, i.nomor, i.tanggal, i.client_id, i.total, i.keterangan, c.nama
        ORDER BY i.id DESC
        """
    )
    invoice_list = []
    for row in rows:
        invoice_list.append(_serialize_invoice(row))
    return invoice_list

def get_invoice_detail(invoice_id):
    parsed_id = _parse_id(invoice_id)
    if not parsed_id:
        return None

    headers = execute_query(
        """
        SELECT
            i.id,
            i.nomor,
            i.tanggal,
            i.client_id,
            i.total,
            i.keterangan,
            c.nama AS client_nama,
            c.email AS client_email,
            c.telepon AS client_telepon,
            c.alamat AS client_alamat
        FROM invoices i
        LEFT JOIN clients c ON c.id = i.client_id
        WHERE i.id = %s
        """,
        (parsed_id,),
    )
    if not headers:
        return None

    header = headers[0]
    items = execute_query(
        """
        SELECT
            ii.id,
            ii.barang_id,
            COALESCE(b.nama, 'Barang') AS barang_nama,
            ii.qty,
            ii.harga,
            ii.subtotal
        FROM invoice_items ii
        LEFT JOIN barang b ON b.id = ii.barang_id
        WHERE ii.invoice_id = %s
        ORDER BY ii.id ASC
        """,
        (parsed_id,),
    )

    items_data = []
    for item in items:
        items_data.append({
            "id": item["id"],
            "barang_id": item["barang_id"],
            "barang_nama": item["barang_nama"],
            "qty": int(item["qty"]),
            "harga": float(item["harga"]),
            "subtotal": float(item["subtotal"]),
        })

    return {
        "id": header["id"],
        "nomor": header["nomor"],
        "tanggal": _format_datetime(header["tanggal"]),
        "client_id": header["client_id"],
        "client_nama": header["client_nama"] or "-",
        "client_email": header["client_email"] or "",
        "client_telepon": header["client_telepon"] or "",
        "client_alamat": header["client_alamat"] or "",
        "total": float(header["total"]),
        "keterangan": header["keterangan"] or "",
        "items": items_data,
    }

def _aggregate_requested_items(items):
    if not isinstance(items, list) or len(items) == 0:
        return None, "Minimal pilih 1 barang untuk membuat invoice."

    if len(items) > 100:
        return None, "Maksimal 100 item dalam satu invoice."

    aggregated = {}
    for entry in items:
        if not isinstance(entry, dict):
            return None, "Format daftar barang tidak valid."

        barang_id = _parse_id(entry.get("barang_id"))
        qty = _parse_id(entry.get("qty"))
        if not barang_id or not qty:
            return None, "Setiap item wajib memiliki barang dan jumlah minimal 1."

        aggregated[barang_id] = aggregated.get(barang_id, 0) + qty

    return aggregated, None

def create_invoice(client_id, items, keterangan="", tanggal=None):
    parsed_client_id = _parse_id(client_id)
    if not parsed_client_id:
        return None, "Pilih client terlebih dahulu."

    clean_keterangan = str(keterangan or "").strip()
    if len(clean_keterangan) > 500:
        return None, "Keterangan maksimal 500 karakter."

    parsed_tanggal = _parse_tanggal(tanggal)
    if not parsed_tanggal:
        return None, "Format tanggal invoice tidak valid."

    aggregated_items, item_error = _aggregate_requested_items(items)
    if item_error:
        return None, item_error

    conn = get_connection()
    conn.start_transaction()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT id FROM clients WHERE id = %s", (parsed_client_id,))
        if cursor.fetchone() is None:
            conn.rollback()
            return None, "Client yang dipilih tidak ditemukan."

        barang_ids = list(aggregated_items.keys())
        placeholders = ", ".join(["%s"] * len(barang_ids))
        cursor.execute(
            f"SELECT id, nama, harga FROM barang WHERE id IN ({placeholders})",
            tuple(barang_ids),
        )
        barang_rows = {}
        for row in cursor.fetchall():
            barang_rows[row["id"]] = row

        line_items = []
        grand_total = Decimal("0.00")

        for barang_id, qty in aggregated_items.items():
            barang = barang_rows.get(barang_id)
            if not barang:
                conn.rollback()
                return None, "Salah satu barang tidak ditemukan di database."

            harga_satuan = Decimal(str(barang["harga"])).quantize(Decimal("0.01"))
            subtotal = (harga_satuan * qty).quantize(Decimal("0.01"))
            grand_total += subtotal
            line_items.append(
                {
                    "barang_id": barang_id,
                    "qty": qty,
                    "harga": harga_satuan,
                    "subtotal": subtotal,
                }
            )

        nomor_invoice = _generate_invoice_number(cursor)
        cursor.execute(
            """
            INSERT INTO invoices (nomor, tanggal, client_id, total, keterangan)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (nomor_invoice, parsed_tanggal, parsed_client_id, grand_total, clean_keterangan),
        )
        invoice_id = cursor.lastrowid

        for item in line_items:
            cursor.execute(
                """
                INSERT INTO invoice_items (invoice_id, barang_id, qty, harga, subtotal)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    invoice_id,
                    item["barang_id"],
                    item["qty"],
                    item["harga"],
                    item["subtotal"],
                ),
            )

        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()

    return get_invoice_detail(invoice_id), None

def delete_invoice(invoice_id):
    parsed_id = _parse_id(invoice_id)
    if not parsed_id:
        return False, "ID invoice tidak valid."

    conn = get_connection()
    conn.start_transaction()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT id FROM invoices WHERE id = %s FOR UPDATE", (parsed_id,))
        if cursor.fetchone() is None:
            conn.rollback()
            return False, "Invoice tidak ditemukan."

        cursor.execute("DELETE FROM invoice_items WHERE invoice_id = %s", (parsed_id,))
        cursor.execute("DELETE FROM invoices WHERE id = %s", (parsed_id,))
        conn.commit()
        return True, None
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()
