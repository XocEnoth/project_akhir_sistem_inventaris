import mysql.connector
from backend.config import DB_CONFIG

db_name = DB_CONFIG["database"]

conn = mysql.connector.connect(
    host=DB_CONFIG["host"],
    user=DB_CONFIG["user"],
    password=DB_CONFIG["password"],
)
cursor = conn.cursor()

print(f"Membuat database '{db_name}'...")
cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
cursor.execute(f"USE {db_name}")

print("Membuat tabel barang...")
cursor.execute("""
    CREATE TABLE IF NOT EXISTS barang (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(100) NOT NULL,
        deskripsi TEXT,
        harga DECIMAL(15, 2) NOT NULL DEFAULT 0
    )
""")

print("Membuat tabel clients...")
cursor.execute("""
    CREATE TABLE IF NOT EXISTS clients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(100) NOT NULL,
        email VARCHAR(100),
        telepon VARCHAR(20),
        alamat TEXT
    )
""")

print("Membuat tabel invoices...")
cursor.execute("""
    CREATE TABLE IF NOT EXISTS invoices (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nomor VARCHAR(50) UNIQUE NOT NULL,
        tanggal DATETIME NOT NULL,
        client_id INT,
        total DECIMAL(15, 2) NOT NULL DEFAULT 0,
        keterangan TEXT
    )
""")

print("Membuat tabel invoice_items...")
cursor.execute("""
    CREATE TABLE IF NOT EXISTS invoice_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT NOT NULL,
        barang_id INT,
        qty INT NOT NULL DEFAULT 1,
        harga DECIMAL(15, 2) NOT NULL DEFAULT 0,
        subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0
    )
""")

conn.commit()
cursor.close()
conn.close()
print("\nSetup database selesai!")