# 🧭 Internal Developer Guide

> Project ini dikembangkan secara modular agar bisa di-scale untuk banyak service tanpa kehilangan performa maupun konsistensi antar aplikasi.

---

## 🏗️ Tech Stack

| Layer               | Technology                                                                             |
| ------------------- | -------------------------------------------------------------------------------------- |
| **Framework**       | [React v19.3](https://react.dev/) & [Vite v8.3.7](https://vite.dev/)                   |
| **Database**        | [MariaDB v10.4.32](https://mariadb.org/) (via [XAMPP](https://www.apachefriends.org/)) |
| **Runtime**         | Node.js v24.15.0 & Python v3.14.7                                                      |
| **Package Manager** | npm v11.6.2 & pip v26.3                                                                |

---

## ⚙️ Environment Setup

### 1️⃣ Prerequisites

- Node.js **v24.11.0**
- Python **v3.14.7**
- npm **v11.6.2**
- pip **v26.3**
- DBeaver (for database visualization)

### 2️⃣ Clone Repository

```bash
git clone https://github.com/XocEnoth/project_akhir_sistem_inventaris.git
cd project_akhir_sistem_inventaris
```

### 3️⃣ Install Dependencies

```bash
pip install -r requirements.txt
cd frontend
npm install
```

### 4️⃣ Run Development

```bash
npm run dev
cd ..
python main.py
```

---

## 🧱 Branch Workflow

| Branch   | Owner             | Purpose                  |
| -------- | ----------------- | ------------------------ |
| `main`   | Hamka (protected) | Stable production branch |
| `hamka`  | Hamka             | Active dev branch        |
| `andrew` | Andrew            | Reserved for Andrew      |
| `daffa`  | Daffa             | Reserved for Daffa       |
| `radit`  | Radit             | Reserved for Radit       |
| `zahra`  | Zahra             | Reserved for Zahra       |

### 🚦 Rules:

- **Setiap developer hanya boleh push ke branch miliknya sendiri.**
- Semua perubahan ke `main` **harus lewat Pull Request (PR)**.
- **Dilarang push langsung ke `main` atau branch orang lain.**
- Jika butuh branch baru, **Hamka** yang akan membuatkannya.

---

## 🤝 Contribution Flow (Example)

1. Checkout ke branch kamu:
    ```bash
    git checkout andrew
    ```
2. Kerjakan task → commit:
    ```bash
    git add .
    git commit -m "fix: perbaikan logic form register"
    ```
3. Push ke branch kamu:
    ```bash
    git push origin andrew
    ```
4. Buat **Pull Request (PR)** ke `main` via GitHub:
    - **base:** `main`
    - **compare:** `andrew`
5. Tunggu **review & approval dari Hamka.**

---

## 🧑‍💻 Commit Guidelines

- Wajib menjelaskan perubahan dengan jelas.
- Format bebas tapi direkomendasikan seperti:
    - `feat:` untuk fitur baru
    - `fix:` untuk bugfix
    - `refactor:` untuk perbaikan kode tanpa ubah perilaku
    - `chore:` untuk pembaruan minor / dependency

**Contoh:**

```bash
feat: add new login endpoint with argon2 hashing
fix: correct Zod validation for email field
```

---

## 🪶 Dev Rules

- 🚫 **Jangan push langsung ke `main`.**
- 🚫 **Jangan merge tanpa PR.**
- 🚫 **Jangan install package baru tanpa konfirmasi ke Hamka.**
- ✅ Gunakan versi package yang sudah disepakati.
- ✅ Lakukan testing lokal sebelum push.
- ✅ Pastikan format & struktur folder tetap konsisten.

---

## 🧰 Recommended Tools

| Tool                   | Purpose                   |
| ---------------------- | ------------------------- |
| **Visual Studio Code** | Main code editor          |
| **DBeaver**            | PostgreSQL GUI management |

---

## 🔐 Access Policy

- Repository ini **private**.
- Hanya developer yang **sudah di-invite sebagai collaborator** yang dapat mengakses.
- Branch baru untuk developer baru **dibuat oleh Hamka** secara manual.
- Semua commit dan PR akan direview sebelum merge ke `main`.

---

## 📄 License & Notes

> Repository ini **tidak untuk publikasi.**  
> Segala bentuk kode, struktur, dan konfigurasi di dalamnya adalah **proprietary** milik tim.

---

### 💬 Maintainer

**Hamka** – Fullstack Web Developer  
✉️ [@XocEnoth](https://github.com/XocEnoth)
