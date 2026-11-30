from backend.database import execute_query
from backend.models.invoice import _format_datetime

def get_dashboard_summary():
    barang_stats = execute_query(
        "SELECT COUNT(*) AS total_barang FROM barang"
    )[0]

    client_stats = execute_query(
        "SELECT COUNT(*) AS total_client FROM clients"
    )[0]

    invoice_stats = execute_query(
        """
        SELECT
            COUNT(*) AS total_invoice,
            COALESCE(SUM(total), 0) AS total_nilai
        FROM invoices
        """
    )[0]

    recent_invoices = execute_query(
        """
        SELECT
            i.id,
            i.nomor,
            i.tanggal,
            i.total,
            COALESCE(c.nama, '-') AS client_nama
        FROM invoices i
        LEFT JOIN clients c ON c.id = i.client_id
        ORDER BY i.id DESC
        LIMIT 5
        """
    )

    recent_barang = execute_query(
        """
        SELECT id, nama, deskripsi, harga
        FROM barang
        ORDER BY id DESC
        LIMIT 5
        """
    )

    recent_invoices_data = []
    for row in recent_invoices:
        recent_invoices_data.append({
            "id": row["id"],
            "nomor": row["nomor"],
            "tanggal": _format_datetime(row["tanggal"]),
            "total": float(row["total"]),
            "client_nama": row["client_nama"],
        })

    recent_barang_data = []
    for row in recent_barang:
        recent_barang_data.append({
            "id": row["id"],
            "nama": row["nama"],
            "deskripsi": row["deskripsi"] or "",
            "harga": float(row["harga"]),
        })

    return {
        "stats": {
            "total_barang": int(barang_stats["total_barang"]),
            "total_client": int(client_stats["total_client"]),
            "total_invoice": int(invoice_stats["total_invoice"]),
            "total_nilai": float(invoice_stats["total_nilai"]),
        },
        "recent_invoices": recent_invoices_data,
        "recent_barang": recent_barang_data,
    }

