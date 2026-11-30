import backend.models.assistant as assistant_model
import backend.models.barang as barang_model
import backend.models.client as client_model
import backend.models.dashboard as dashboard_model
import backend.models.invoice as invoice_model

def _response(data=None, success=True, message=None):
    return {
        "success": success,
        "message": message,
        "data": data,
    }

def get_dashboard():
    return _response(data=dashboard_model.get_dashboard_summary())

def get_barang():
    return _response(data=barang_model.list_barang())

def create_barang(nama, deskripsi, harga):
    item, error = barang_model.create_barang(nama, deskripsi, harga)
    if error:
        return _response(success=False, message=error)
    return _response(data=item, message="Barang berhasil ditambahkan.")

def update_barang(barang_id, nama, deskripsi, harga):
    item, error = barang_model.update_barang(barang_id, nama, deskripsi, harga)
    if error:
        return _response(success=False, message=error)
    return _response(data=item, message="Data barang berhasil diperbarui.")

def delete_barang(barang_id):
    ok, error = barang_model.delete_barang(barang_id)
    if not ok:
        return _response(success=False, message=error)
    return _response(message="Barang berhasil dihapus.")

def get_clients():
    return _response(data=client_model.list_clients())

def create_client(nama, email, telepon, alamat):
    client, error = client_model.create_client(nama, email, telepon, alamat)
    if error:
        return _response(success=False, message=error)
    return _response(data=client, message="Client berhasil ditambahkan.")

def update_client(client_id, nama, email, telepon, alamat):
    client, error = client_model.update_client(client_id, nama, email, telepon, alamat)
    if error:
        return _response(success=False, message=error)
    return _response(data=client, message="Data client berhasil diperbarui.")

def delete_client(client_id):
    ok, error = client_model.delete_client(client_id)
    if not ok:
        return _response(success=False, message=error)
    return _response(message="Client berhasil dihapus.")

def get_invoices():
    return _response(data=invoice_model.list_invoices())

def get_invoice_detail(invoice_id):
    detail = invoice_model.get_invoice_detail(invoice_id)
    if not detail:
        return _response(success=False, message="Invoice tidak ditemukan.")
    return _response(data=detail)

def create_invoice(client_id, items, keterangan="", tanggal=None):
    invoice, error = invoice_model.create_invoice(client_id, items, keterangan, tanggal)
    if error:
        return _response(success=False, message=error)
    return _response(data=invoice, message="Invoice berhasil dibuat.")

def delete_invoice(invoice_id):
    ok, error = invoice_model.delete_invoice(invoice_id)
    if not ok:
        return _response(success=False, message=error)
    return _response(message="Invoice berhasil dihapus.")

def ask_assistant(message, history=None):
    reply, error = assistant_model.ask_assistant(message, history)
    if error:
        return _response(success=False, message=error)
    return _response(data={"reply": reply})
