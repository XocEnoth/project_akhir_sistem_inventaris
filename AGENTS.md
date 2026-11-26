# Pedoman Agen Proyek

## 1. Tujuan

File ini menetapkan standar rekayasa wajib, prinsip arsitektur, dan aturan pengembangan yang harus dipatuhi oleh setiap agen pemrograman AI saat bekerja pada repositori ini.

Instruksi ini bersifat otoritatif untuk seluruh kode yang dihasilkan agen, modifikasi, refaktor, migrasi database, serta keputusan teknis lainnya.

Proyek ini harus selalu tetap:

- Bersih
- Mudah dipelihara
- Modular
- Sederhana dan proporsional
- Aman
- Dapat diprediksi
- Siap digunakan

Jangan pernah mengorbankan kualitas kode atau konsistensi arsitektur demi kecepatan implementasi.

---

## 2. Gambaran Umum Proyek

Repositori ini berisi **Aplikasi Desktop Sistem Inventaris Sederhana**.

Aplikasi ini dirancang sebagai aplikasi desktop yang ringan, terstruktur, dan mudah dipahami—bukan sistem berskala *enterprise* yang rumit dan penuh lapisan abstraksi berlebihan.

Arsitektur aplikasi memisahkan secara tegas antara lapisan antarmuka pengguna (GUI) dan lapisan logika aplikasi:

- **React (Vite)** berperan **100% sebagai GUI/antarmuka pengguna** yang ditampilkan di dalam jendela aplikasi desktop **PyWebView**.
- **Python** berperan **100% sebagai logika bisnis, autentikasi, validasi otoritatif, dan pengelola akses database MySQL**.

Seluruh fitur—termasuk autentikasi (login) dan pengelolaan data inventaris—harus dirancang secara modular tanpa menimbulkan kerumitan arsitektur yang tidak perlu.

---

## 3. Stack Teknologi

Stack utama proyek:

- Python (100% logika backend & runtime aplikasi desktop)
- PyWebView (jendela desktop & jembatan komunikasi JS API)
- MySQL (database utama)
- `mysql-connector-python` (driver resmi koneksi MySQL)
- React (GUI / frontend)
- Vite (build tool & dev server frontend)
- JavaScript (bahasa frontend)
- Tailwind CSS (sistem styling frontend)

Python bertanggung jawab penuh atas seluruh logika bisnis, autentikasi, validasi otoritatif, dan operasi database.

React dan Vite bertanggung jawab penuh atas tampilan dan interaksi antarmuka pengguna.

Dilarang membuat server REST API atau server HTTP lokal terpisah (seperti Flask, FastAPI, Django, atau Express) kecuali diminta secara eksplisit oleh pengguna.

### Khusus JavaScript di Frontend

Bagian frontend proyek ini secara sengaja hanya menggunakan JavaScript.

Dilarang:

- Memperkenalkan TypeScript
- Membuat file `.ts`
- Membuat file `.tsx`
- Menambahkan konfigurasi TypeScript (`tsconfig.json`, dll.)
- Menambahkan dependensi khusus TypeScript
- Mengonversi kode JavaScript yang sudah ada ke TypeScript

Gunakan format `.js`, `.jsx`, dan format lain yang kompatibel dengan JavaScript.

---

## 4. Kebijakan Dependensi

### Wajib Meminta Izin Sebelum Menginstal Paket Tambahan

Agen **dilarang keras** menginstal paket atau pustaka tambahan secara sepihak—baik paket Python (`pip`) maupun paket JavaScript (`npm`)—tanpa bertanya dan mendapatkan persetujuan eksplisit dari pengguna terlebih dahulu.

Utamakan kemampuan yang sudah disediakan oleh:

- Pustaka standar Python (*Python Standard Library*)
- `mysql-connector-python`
- PyWebView
- JavaScript, React, dan Vite
- Dependensi proyek yang sudah terpasang

Jangan mengusulkan pemasangan paket hanya untuk menghindari penulisan fungsi sederhana.

Sebelum mengusulkan dependensi baru kepada pengguna:

1. Periksa apakah fungsionalitas tersebut sudah tersedia di dalam proyek.
2. Periksa apakah pustaka standar Python, React, Vite, atau browser/WebView sudah menyediakannya.
3. Pastikan dependensi tersebut memberikan nilai jangka panjang yang jelas untuk skala aplikasi inventaris sederhana.
4. Pertimbangkan pemeliharaan, keamanan, ukuran bundle, dan dampak arsitektural.

Setiap usulan dependensi baru harus disertai alasan teknis yang jelas dan menunggu persetujuan pengguna sebelum dipasang.

Hindari:

- Pustaka yang redundan
- Paket yang sudah tidak dipelihara
- Pustaka dengan fungsi tumpang tindih
- Dependensi besar untuk fungsi sepele
- Abstraksi yang tidak perlu

Jangan pernah mengganti teknologi utama proyek tanpa instruksi eksplisit.

---

## 5. Prinsip Arsitektur

Ikuti arsitektur modular yang sederhana, jelas, dan berorientasi pada tanggung jawab tiap lapisan.

Kode antarmuka pengguna (`frontend/`), titik masuk aplikasi desktop (`main.py`), dan seluruh logika backend (`backend/`) harus terpisah secara tegas.

Struktur tingkat atas repositori:

```
.
├── main.py         # Titik masuk aplikasi desktop PyWebView & registrasi JS API
├── backend/        # 100% logika bisnis, autentikasi, validasi, layanan, & akses MySQL
└── frontend/       # Aplikasi React + Vite (khusus GUI / lapisan presentasi)
```

Prinsip pemisahan lapisan:

- `main.py` bertugas menginisialisasi jendela PyWebView, menghubungkan objek API Python ke WebView, serta memuat antarmuka React (baik dari server pengembangan Vite maupun hasil build produksi).
- `backend/` menyimpan seluruh logika aplikasi: manajemen koneksi MySQL, autentikasi/sesi pengguna, validasi input, aturan bisnis inventaris, dan jembatan JS API.
- `frontend/` hanya menangani tampilan, status antarmuka lokal, validasi UX form, dan pemanggilan metode backend melalui PyWebView JS API.

Hindari *over-engineering*. Jangan menerapkan pola *enterprise* yang berlebihan (seperti *event bus* kompleks, lapisan abstraksi berlebih, atau pemisahan modul yang tidak proporsional) untuk aplikasi inventaris sederhana.

Sedikit duplikasi yang jelas lebih baik daripada abstraksi yang salah atau terlalu rumit.

---

## 6. Standar PyWebView, React Vite, dan Jembatan JS API

Komunikasi antara frontend (React) dan backend (Python) **wajib 100% menggunakan PyWebView JS API** (`window.pywebview.api`).

Dilarang:

- Membuat endpoint REST API / HTTP
- Menggunakan `fetch()`, `axios`, atau permintaan HTTP lokal untuk berkomunikasi dengan backend Python
- Menjalankan server web backend terpisah di balik layar

### Aturan Jembatan PyWebView JS API

- Kelas API Python yang diekspos ke PyWebView bertindak sebagai lapisan antarmuka yang bersih dan terstruktur, mendelegasikan logika bisnis ke modul layanan di dalam `backend/`.
- Setiap metode JS API harus menerima dan mengembalikan tipe data yang aman untuk serialisasi JSON (seperti `dict`, `list`, `str`, `int`, `float`, `bool`, `None`).
- Konversi tipe data khusus MySQL/Python (seperti `datetime`, `date`, `Decimal`) ke format yang dapat diserialisasi sebelum dikembalikan ke frontend.
- Gunakan struktur respons yang konsisten di seluruh metode JS API, misalnya:

```python
{
    "sukses": True,
    "pesan": "Data barang berhasil disimpan.",
    "data": { ... }
}
```

atau saat gagal:

```python
{
    "sukses": False,
    "pesan": "Nama barang wajib diisi.",
    "galat": { ... }
}
```

### Aturan Frontend React Vite

- Frontend berjalan sebagai aplikasi SPA di dalam jendela desktop PyWebView (tanpa SSR, tanpa Server Components).
- Pemanggilan `window.pywebview.api` sebaiknya dibungkus melalui lapisan penghubung tipis di `frontend/` agar komponen UI tidak mengakses objek global `window.pywebview` secara tersebar dan mentah.
- Tangani kesiapan jembatan PyWebView (`pywebviewready`) dengan benar sebelum memanggil metode backend saat aplikasi pertama kali dimuat.
- Proyek ini dijalankan secara langsung melalui Python (`main.py`) dan tidak memerlukan konfigurasi *packaging* executable (`.exe`) kecuali diminta secara eksplisit di kemudian hari.

---

## 7. Standar Frontend, Styling, dan Desain

Implementasi frontend harus memprioritaskan:

- Aksesibilitas
- Responsivitas terhadap perubahan ukuran jendela desktop
- Performa
- Konsistensi visual
- Penggunaan ulang komponen (*reusability*)
- HTML semantik
- Batas komponen yang jelas
- Styling yang mudah dipelihara
- Desain interaksi yang terarah

Hindari komponen yang terlalu besar.

Ekstrak komponen ketika mewakili pola UI yang dapat digunakan ulang, pola berulang, atau fungsionalitas yang terisolasi secara bermakna.

Jangan memecah antarmuka sederhana menjadi terlalu banyak komponen kecil yang tidak perlu.

Pisahkan logika presentasi dari pemanggilan layanan/API kapan pun memungkinkan.

### Khusus Tailwind CSS

Tailwind CSS adalah sistem styling wajib untuk seluruh antarmuka aplikasi.

Seluruh styling statis wajib diimplementasikan menggunakan kelas utilitas Tailwind CSS.

Dilarang memperkenalkan:

- CSS Modules
- Sass
- SCSS
- Less
- Styled Components
- Emotion
- Pustaka CSS-in-JS
- File `.css` khusus per komponen
- Inline static styles
- Sistem styling eksternal lainnya

CSS global harus tetap minimal dan dibatasi hanya untuk kebutuhan tingkat aplikasi yang sah seperti:

- Import Tailwind
- Variabel CSS
- Token desain
- Definisi font
- Reset global bila diperlukan
- Perilaku dasar jendela/dokumen WebView

Jangan memindahkan styling komponen biasa ke dalam CSS global.

Utamakan utilitas Tailwind langsung di dalam komponen.

Ketika kombinasi kelas mulai berulang atau sulit dipelihara, ekstrak melalui komponen yang dapat digunakan ulang, varian bersama, atau utilitas proyek yang sudah ada alih-alih membuat file CSS tradisional.

Nilai arbitrer Tailwind harus digunakan secara hemat.

Utamakan token desain dan nilai tema Tailwind yang konsisten dibandingkan nilai arbitrer seperti:

```
w-[437px]
mt-[19px]
text-[17px]
```

kecuali desain benar-benar membutuhkannya.

### Pengecualian Style Runtime

Style yang dihasilkan pada waktu *runtime* hanya diperbolehkan jika secara teknis diperlukan oleh pustaka atau fungsionalitas seperti:

- Motion
- GSAP
- Three.js
- Rendering Canvas
- Interaksi berbasis kursor/pointer
- Nilai animasi yang berubah secara kontinu
- Transformasi atau dimensi yang dihitung saat *runtime*

Jangan menggunakan pengecualian ini sebagai jalan pintas untuk styling biasa.

Tampilan statis harus tetap dikendalikan oleh Tailwind CSS.

---

## 7.1 Kualitas Desain

Antarmuka harus terlihat terarah, modern, rapi, dan dirancang secara profesional.

Produk harus terasa seperti aplikasi desktop yang dirancang dengan matang, bukan template generik atau antarmuka hasil generasi otomatis.

Keputusan visual harus menjaga konsistensi pada:

- Tipografi
- Jarak dan spasi (*spacing*)
- Warna
- Garis tepi (*border*)
- Radius sudut
- Bayangan (*shadow*)
- Tata letak (*layout*)
- Gerakan (*motion*)
- Status interaktif
- Kepadatan komponen

Utamakan hierarki visual yang kuat dan desain yang terkendali dibandingkan dekorasi berlebihan.

Hindari pola desain stereotip hasil generasi AI seperti:

- Gradien berlebihan
- Efek cahaya (*glow*) berlebihan
- Kartu membulat berlebihan
- *Glassmorphism* yang tidak perlu
- Elemen dekoratif acak
- Bayangan berlebihan
- Kartu bersarang di dalam kartu tanpa tujuan struktural
- Tipografi besar yang tidak fungsional
- Tata letak dashboard generik tanpa penyesuaian konteks inventaris
- Elemen berbentuk pil berlebihan
- Animasi dekoratif yang mengganggu kegunaan

Desain modern tidak berarti menambahkan efek visual di mana-mana.

Setiap keputusan visual harus memiliki tujuan fungsional atau komposisional.

---

## 7.2 Sistem Komponen

Komponen yang dapat digunakan ulang sangat diutamakan ketika pola UI muncul berulang kali atau mewakili elemen dasar aplikasi.

Sebelum membuat komponen baru:

1. Periksa apakah komponen yang setara sudah ada di proyek.
2. Periksa apakah komponen bersama yang ada dapat diperluas secara bersih.
3. Periksa apakah komponen yang sesuai tersedia di pustaka UI yang disetujui proyek.
4. Hanya buat implementasi kustom baru jika benar-benar diperlukan.

Utamakan urutan berikut:

1. Komponen proyek yang sudah ada
2. Primitif UI bersama yang sudah ada
3. Komponen `shadcn/ui`
4. Primitif UI aksesibel tingkat rendah yang sudah digunakan proyek
5. Komponen kustom

`shadcn/ui` adalah sumber utama yang diutamakan untuk primitif UI aplikasi yang dapat digunakan ulang ketika komponen yang sesuai tersedia.

Contohnya meliputi:

- Dialog
- Menu dropdown
- Popover
- Tooltip
- Tab
- Accordion
- Kontrol pilihan (*Select*)
- Menu perintah (*Command menu*)
- Formulir
- Tabel data
- Drawer / Sheet
- Toast / Notifikasi
- Primitif navigasi

Jangan menggunakan tampilan bawaan `shadcn/ui` secara mentah tanpa menyesuaikannya dengan bahasa visual proyek.

`shadcn/ui` berfungsi menyediakan primitif struktural, bukan menentukan identitas visual produk secara membabi buta.

Hindari memperkenalkan banyak pustaka komponen yang memecahkan masalah yang sama.

Jangan mengusulkan pemasangan pustaka UI tambahan hanya karena satu komponen terasa lebih mudah diambil dari sana.

Jika ingin mengusulkan pustaka UI lain (wajib meminta izin pengguna terlebih dahulu), pastikan:

- Proyek belum menyediakan fungsionalitas yang setara.
- Bekerja secara alami dengan React dan Vite.
- Terintegrasi bersih dengan Tailwind CSS.
- Tidak memperkenalkan sistem styling yang bertentangan.
- Aktif dipelihara.
- Implementasi aksesibilitasnya dapat diandalkan.
- Biaya ukuran bundle dan *runtime*-nya wajar.

Pertahankan API komponen yang konsisten di seluruh proyek.

---

## 7.3 Arsitektur Komponen

Komponen yang dapat digunakan ulang harus dirancang berdasarkan tanggung jawab yang bermakna, bukan fragmen visual yang terlalu terpecah.

Contoh komponen bersama yang baik:

- Tombol
- Input
- Kontrol formulir
- Dialog
- Elemen navigasi
- Header halaman
- Status kosong (*empty state*)
- Tabel data inventaris
- Antarmuka pencarian dan filter
- Paginasi
- Indikator status stok
- Primitif tata letak bersama

Hindari membuat komponen untuk markup sepele yang tidak akan pernah digunakan ulang atau tidak memiliki isolasi logika yang bermakna.

Komponen harus mengekspos API yang jelas melalui props.

Hindari props boolean berlebihan seperti:

```
ukuranBesar
warnaBiru
sudutBulat
pakaiBayangan
modePadat
```

ketika sistem varian yang terstruktur dapat merepresentasikan status komponen dengan lebih baik.

Utamakan varian yang dapat diprediksi seperti:

```
varian="utama"
ukuran="kecil"
```

Simpan komponen khusus fitur di dalam folder fiturnya masing-masing.

Hanya pindahkan komponen ke direktori UI bersama apabila benar-benar digunakan lintas halaman atau fitur.

---

## 7.4 Animasi dan Motion

Gerakan (*motion*) merupakan bagian penting dari pengalaman produk dan harus digunakan secara terarah untuk meningkatkan kualitas persepsi, hierarki, kesinambungan, dan umpan balik interaksi.

Animasi harus terasa halus, modern, dan disengaja.

Kasus penggunaan animasi yang tepat meliputi:

- Transisi tampilan halaman
- Kemunculan dan penutupan elemen
- Transisi dialog dan modal
- Transisi menu
- Umpan balik navigasi
- Umpan balik hover dan klik
- Transisi tata letak
- Transisi status memuat (*loading*)
- Perubahan status visual

Jangan menganimasikan elemen hanya karena animasi tersedia.

Animasi tidak boleh membuat antarmuka menjadi lebih lambat, lebih sulit dipahami, atau lebih sulit digunakan dalam operasional inventaris sehari-hari.

---

## 7.5 Pustaka Animasi

Gunakan pustaka animasi sesuai kompleksitas interaksi dan selalu patuhi kebijakan meminta izin pengguna sebelum memasang pustaka baru.

### Motion

Motion diutamakan untuk animasi antarmuka berbasis React apabila sudah terpasang atau disetujui.

Gunakan untuk:

- Transisi komponen
- Animasi masuk dan keluar
- Animasi tata letak
- Status interaktif
- Gestur
- Gerakan UI skala kecil hingga menengah
- Transisi antar tampilan

Jangan menggunakan Motion apabila transisi CSS/Tailwind bawaan sudah memberikan solusi yang sama jelasnya dan lebih sederhana.

### GSAP

Gunakan GSAP hanya ketika animasi membutuhkan pengurutan (*sequencing*) atau kontrol lanjutan yang terlalu sulit dengan alat lebih sederhana.

Jangan mengusulkan GSAP untuk efek hover sederhana, *fade*, atau transisi dasar.

### Three.js

Gunakan Three.js hanya ketika rendering 3D atau pengalaman visual tingkat lanjut benar-benar meningkatkan fungsi antarmuka secara nyata.

Jangan menggunakan Three.js hanya agar tampilan terlihat mengesankan secara teknis.

Hindari adegan 3D berat ketika implementasi CSS, SVG, Canvas, atau Motion yang ringan dapat mencapai pengalaman pengguna yang sama.

Fitur Three.js harus diisolasi dan dimuat secara malas (*lazy loading*) agar tidak membebani tampilan lain.

---

## 7.6 Aksesibilitas Motion

Hormati preferensi pengurangan gerakan pengguna.

Animasi yang tidak esensial harus dikurangi atau dihapus ketika:

```
prefers-reduced-motion: reduce
```

aktif.

Jangan membuat informasi penting bergantung sepenuhnya pada animasi.

Hindari:

- Gerakan terus-menerus yang mengganggu fokus
- Paralaks berlebihan
- Gerakan kamera agresif
- Kedipan cepat
- Transisi lama yang menghalangi interaksi
- Gerakan yang mencegah interaksi langsung

Interaksi harus tetap dapat digunakan sepenuhnya meskipun animasi dinonaktifkan.

---

## 7.7 Performa Animasi

Animasi harus memprioritaskan properti `transform` dan `opacity` kapan pun memungkinkan.

Hindari menganimasikan properti yang memicu kalkulasi ulang tata letak (*layout*) atau pengecatan (*paint*) secara terus-menerus.

Berhati-hatilah terhadap:

- `width`
- `height`
- `top`
- `left`
- Filter blur besar
- Bayangan besar
- Backdrop filter yang kompleks

Jangan membuat loop animasi yang tidak terkendali.

Selalu bersihkan:

- Timeline GSAP
- Event listener
- Loop `requestAnimationFrame`
- Renderer, geometri, material, dan tekstur Three.js
- Observer

saat komponen dilepas (*unmount*).

Jangan pernah mengorbankan performa *runtime* demi animasi dekoratif.

---

## 7.8 Desain Responsif dan Konsistensi Visual

Sebagai aplikasi desktop, desain harus tetap rapi dan terarah di berbagai ukuran jendela layar:

- Ukuran jendela minimum desktop (misal saat jendela diperkecil atau layar *split-screen*)
- Layar laptop standar (seperti `1366×768`)
- Layar desktop standar (`1920×1080`)
- Monitor layar lebar (*ultrawide* / resolusi tinggi)

Desain responsif bukan sekadar memperkecil tampilan secara paksa.

Pertimbangkan bagaimana:

- Navigasi (misal sidebar yang dapat diciutkan)
- Hierarki konten
- Spasi
- Tipografi
- Kepadatan data tabel inventaris
- Kontrol aksi dan filter
- Animasi

harus beradaptasi saat jendela aplikasi diubah ukurannya (*resize*).

Efek visual berat dapat disederhanakan bila berdampak negatif pada kegunaan atau performa jendela WebView.

---

## 7.9 Ikon dan Aset Visual

Gunakan sistem ikon yang konsisten di seluruh aplikasi.

Utamakan pustaka ikon yang sudah digunakan oleh proyek.

Jangan mencampur beberapa pustaka ikon tanpa alasan yang jelas.

Ikon harus:

- Menggunakan ukuran yang konsisten
- Menggunakan ketebalan garis (*stroke*) yang konsisten
- Sejajar dengan teks secara rapi
- Memiliki label aksesibel jika maknanya tidak dijelaskan oleh teks di sekitarnya

Jangan menggunakan emoji sebagai pengganti ikon antarmuka profesional kecuali desain produk secara eksplisit memintanya.

Aset visual harus dioptimalkan secara tepat sesuai standar aset statis Vite.

---

## 7.10 Disiplin Dependensi Frontend

Pustaka frontend tidak boleh ditambahkan hanya karena terlihat menarik secara visual.

Ingat aturan wajib: **tanya dan minta izin pengguna terlebih dahulu sebelum memasang paket tambahan apa pun**.

Sebelum mengusulkan dependensi UI, animasi, visualisasi, atau interaksi, evaluasi:

- Alternatif yang sudah ada di repositori
- Ukuran bundle
- Biaya *runtime*
- Keaktifan pemeliharaan
- Aksesibilitas
- Kompatibilitas WebView / Chromium / Edge WebView2
- Kompatibilitas Vite dan React
- Kompatibilitas Tailwind CSS
- Dampak arsitektural jangka panjang

Hindari dependensi yang saling tumpang tindih.

Sebagai contoh, jangan mengusulkan beberapa pustaka berbeda untuk:

- Dialog
- Toast
- Ikon
- Animasi
- Formulir
- Dropdown
- Pengolahan tanggal

tanpa alasan arsitektural yang kuat.

Satu solusi yang konsisten jauh lebih baik dibandingkan beberapa solusi yang saling bersaing.

---

## Standar Git dan Kontrol Versi

Riwayat Git harus tetap bersih, mudah dibaca, mudah ditinjau, dan berguna untuk memahami perkembangan proyek.

Agen harus memperlakukan *commit* sebagai bagian dari kualitas rekayasa proyek.

### Otorisasi Commit

Jangan membuat *commit* atau melakukan *push* secara otomatis kecuali diminta secara eksplisit oleh pengguna.

Menyelesaikan penulisan kode tidak berarti mendapat izin untuk melakukan *commit* atau *push*.

Jangan pernah menjalankan perintah berikut tanpa instruksi eksplisit:

- `git commit`
- `git push`
- `git push --force`
- `git push --force-with-lease`
- `git reset --hard`
- Interactive rebase
- Penulisan ulang riwayat (*history rewriting*)
- Penghapusan branch
- Pembuatan tag

Operasi Git yang bersifat destruktif memerlukan persetujuan eksplisit dari pengguna.

### Ruang Lingkup Commit

Setiap *commit* harus mewakili satu perubahan logis yang koheren.

Utamakan *commit* atomik.

Jangan menggabungkan perubahan yang tidak saling berkaitan seperti:

- Pengembangan fitur dan refaktor yang tidak berhubungan
- Perubahan desain UI dan migrasi skema MySQL
- Perbaikan bug dan pembaruan dependensi
- Pemformatan ulang file yang tidak terkait
- Beberapa fitur independen sekaligus

Jika perubahan dapat ditinjau secara terpisah, umumnya harus di-*commit* secara terpisah.

Jangan memodifikasi file yang tidak terkait hanya agar *commit* terlihat lebih rapi.

### Tinjauan Sebelum Commit

Sebelum membuat *commit* apa pun, periksa status repositori terlebih dahulu.

Minimal tinjau:

```
git status
git diff
git diff --staged
```

Pastikan bahwa:

- Hanya file yang dimaksud yang disertakan.
- Tidak ada kode debug yang tertinggal.
- Tidak ada file sementara yang ikut terbawa.
- Tidak ada perubahan format yang tidak disengaja.
- Tidak ada modifikasi yang tidak terkait.
- Tidak ada informasi sensitif yang ikut terbawa.
- Tidak ada artefak hasil build yang disertakan kecuali memang sengaja dilacak.

Jangan pernah melakukan *stage* seluruh repositori secara membabi buta tanpa meninjau perubahannya terlebih dahulu.

### Rahasia dan File Sensitif

Jangan pernah melakukan *commit* pada:

- `.env`
- `.env.local`
- File konfigurasi produksi
- Kredensial database MySQL (user, password, host produksi)
- Kunci rahasia autentikasi / sesi
- Token akses atau API key
- Kunci privat
- Ekspor kredensial sementara

File `.env.example` boleh di-*commit* selama hanya berisi nilai *placeholder*.

Jika informasi sensitif ditemukan pada perubahan yang di-*stage*, hentikan proses *commit* dan hapus rahasia tersebut sebelum melanjutkan.

Jangan berasumsi menghapus rahasia di *commit* berikutnya akan menghapusnya dari riwayat Git.

### Gerbang Kualitas Commit

Sebelum melakukan *commit*, jalankan perintah validasi proyek yang relevan kapan pun tersedia.

Untuk frontend (di dalam direktori `frontend/`), minimal jalankan:

```
npm run lint
```

Apabila perubahan dapat memengaruhi kompilasi, bundling, dependensi, atau tampilan produksi, jalankan juga:

```
npm run build
```

Untuk backend Python, pastikan tidak ada kesalahan sintaks atau impor yang rusak (misalnya menjalankan pemeriksaan kompilasi Python seperti `python -m compileall main.py backend` atau pengujian otomatis jika tersedia).

Jangan membuat *commit* sambil secara sadar meninggalkan galat akibat perubahan yang dilakukan.

Jangan pernah mengklaim validasi berhasil kecuali perintah tersebut benar-benar dijalankan dan selesai tanpa galat.

### Format Pesan Commit

Gunakan bahasa Indonesia yang baik dan profesional untuk setiap pesan *commit*.

Pesan *commit* harus mengikuti konvensi *Conventional Commits*:

```
<tipe>(<ruang-lingkup-opsional>): <ringkasan>
```

Contoh:

```
feat(autentikasi): tambah alur masuk pengguna dengan sesi python
fix(inventaris): cegah pengurangan stok melebihi jumlah tersedia
refactor(database): pusatkan helper koneksi mysql
style(barang): rapikan tata letak tabel daftar barang
perf(laporan): kurangi kueri berulang saat memuat ringkasan stok
docs(readme): perbarui panduan konfigurasi mysql lokal
chore(dependensi): perbarui dependensi pengembangan frontend
```

Tipe *commit* yang diperbolehkan meliputi:

- `feat` — fungsionalitas baru
- `fix` — perbaikan bug
- `refactor` — restrukturisasi internal tanpa perubahan perilaku yang disengaja
- `perf` — peningkatan performa
- `style` — perubahan visual atau format yang tidak mengubah perilaku aplikasi
- `docs` — perubahan dokumentasi
- `test` — perubahan terkait pengujian
- `build` — perubahan sistem build atau dependensi
- `ci` — perubahan konfigurasi integrasi berkelanjutan
- `chore` — pekerjaan pemeliharaan
- `revert` — membatalkan *commit* sebelumnya

Gunakan tipe yang paling akurat.

### Aturan Pesan Commit

Ringkasan *commit* harus:

- Ringkas
- Menjelaskan perubahan aktual
- Menggunakan bahasa Indonesia profesional
- Menggunakan kata kerja aktif/imperatif bila memungkinkan
- Diawali huruf kecil setelah awalan tipe
- Menghindari tanda baca yang tidak perlu
- Menghindari kalimat yang samar

Utamakan:

```
feat(barang): tambah formulir tambah dan ubah barang
fix(autentikasi): tolak kata sandi kosong saat masuk
refactor(ui): ekstrak komponen tabel data inventaris
```

Hindari:

```
update
ubah file
perbaiki bug
fix final
sudah jalan
perubahan lain-lain
wip
tes
```

Jangan menyertakan emoji di pesan *commit* kecuali secara eksplisit diminta oleh konvensi repositori.

### Isi (Body) Commit

Gunakan isi (*body*) *commit* apabila alasan atau dampak perubahan tidak langsung terlihat dari ringkasan.

Isi *commit* harus menjelaskan:

- Mengapa perubahan diperlukan
- Keputusan implementasi penting
- Implikasi perilaku aplikasi
- Pertimbangan migrasi database
- Catatan kompatibilitas yang diketahui

Jangan mengulang ringkasan secara tidak perlu.

### Perubahan yang Memutus Kompatibilitas (Breaking Changes)

Perubahan besar yang memutus kompatibilitas harus diidentifikasi secara jelas.

Gunakan notasi *breaking change* Conventional Commits bila relevan:

```
feat(api)!: ubah struktur respons daftar barang pada jembatan pywebview
```

dan berikan penjelasan jelas di dalam isi *commit*.

Jangan pernah menyembunyikan *breaking change* di dalam *commit* biasa.

### Commit Dependensi

Perubahan dependensi harus disengaja dan telah mendapat persetujuan pengguna.

Jangan memperbarui dependensi yang tidak terkait saat mengerjakan tugas lain.

Saat dependensi ditambahkan, dihapus, atau diperbarui:

- Pastikan file kunci (`package-lock.json` / `requirements.txt`) diperbarui secara konsisten.
- Verifikasi bahwa dependensi benar-benar dibutuhkan.
- Hindari pembaruan paket lain yang tidak terkait.
- Verifikasi bahwa aplikasi tetap berjalan dan dapat di-build.
- Tinjau implikasi kompatibilitas yang relevan.

### Perubahan Database

Perubahan skema MySQL harus diisolasi atau mudah diidentifikasi kapan pun memungkinkan.

*Commit* terkait database tidak boleh berisi perubahan destruktif tanpa alasan yang jelas.

Jika terdapat file migrasi atau skrip SQL skema:

- Sertakan skrip SQL/migrasi yang diperlukan.
- Jaga agar migrasi bersifat deterministik.
- Jangan memodifikasi skrip migrasi yang sudah diterapkan secara sembarangan.
- Pastikan kode backend Python tetap kompatibel dengan perubahan skema.
- Komunikasikan secara jelas jika terdapat perilaku destruktif atau tidak dapat dibalikkan.

### File yang Dihasilkan Otomatis

Jangan melakukan *commit* pada file hasil generasi otomatis kecuali repositori memang sengaja melacaknya.

Jangan pernah melakukan *commit* pada:

- `frontend/node_modules/`
- `frontend/dist/`
- `__pycache__/`
- `*.pyc`
- `.venv/` atau direktori virtual environment Python
- Cache build lokal
- File sementara dan state sementara editor
- Keluaran debug / file log lokal

Patuhi `.gitignore` repositori.

### Keamanan Riwayat Repositori

Jangan pernah menulis ulang riwayat bersama tanpa izin eksplisit.

Hindari:

```
git push --force
git reset --hard
git clean -fd
git rebase -i
```

kecuali pengguna memintanya secara eksplisit dan memahami dampaknya.

Utamakan operasi Git yang aman dan dapat dibalikkan.

### Disiplin Push

Sebelum melakukan *push*:

1. Pastikan branch tujuan sudah benar.
2. Pastikan direktori kerja tidak memuat perubahan yang tidak disengaja.
3. Pastikan *commit* yang dimaksud sudah sesuai.
4. Pastikan validasi yang diperlukan telah selesai.
5. Pastikan tidak ada rahasia atau file sensitif yang ikut terbawa.

Jangan pernah melakukan *push* langsung ke branch yang tidak dimaksudkan.

Jangan pernah menggunakan *force push* demi kemudahan semata.

### Prinsip Git

Riwayat Git harus menjelaskan perkembangan proyek secara jelas.

Sebuah *commit* yang baik harus menjawab:

> Apa yang berubah, dan mengapa perubahan ini ada?

Utamakan sejumlah kecil *commit* yang bermakna dan koheren dibandingkan satu *commit* raksasa yang mencampur banyak hal atau puluhan *commit* kecil tanpa makna.

---

## 8. Desain Responsif Jendela Desktop

Seluruh antarmuka pengguna harus bekerja dengan baik pada berbagai ukuran jendela desktop, mulai dari jendela yang diperkecil hingga layar penuh beresolusi tinggi.

Jangan merancang tata letak hanya untuk satu resolusi tetap saja.

Hindari perbaikan responsif yang bersifat tambal sulam.

Tata letak harus beradaptasi secara alami menggunakan sistem tata letak CSS yang tepat seperti Flexbox dan Grid.

Cegah *horizontal overflow* pada halaman kecuali memang disengaja (misalnya kontainer tabel data yang dapat digulir secara horizontal).

---

## 9. Aksesibilitas

Aksesibilitas bersifat wajib.

Gunakan HTML semantik kapan pun memungkinkan.

Elemen interaktif harus:

- Dapat diakses menggunakan papan ketik (*keyboard*), mengingat ini aplikasi desktop
- Memiliki label yang jelas
- Menyediakan indikator fokus (*focus state*) yang terlihat jelas
- Menggunakan elemen HTML yang tepat
- Tidak bergantung pada warna semata untuk menyampaikan informasi (misal status stok menipis harus tetap disertai teks)

Utamakan elemen bawaan seperti `<button>`, `<input>`, dan `<label>` dibandingkan meniru perilakunya dengan elemen generik seperti `<div>`.

Gunakan atribut ARIA hanya ketika semantik HTML bawaan belum mencukupi.

---

## 10. Standar Database MySQL

**MySQL** diakses melalui pustaka **`mysql-connector-python`** sebagai database utama aplikasi.

Akses database **wajib 100% berada di sisi Python (`backend/`)**.

Jangan pernah mengekspos:

- Kredensial database
- Informasi koneksi MySQL
- Operasi administratif database
- Detail kueri sensitif atau pesan galat mentah MySQL

ke kode frontend React.

### Wajib Menggunakan Parameterized Queries

Gunakan *parameterized queries* dengan placeholder `%s` milik `mysql-connector-python` untuk semua nilai dinamis.

Jangan pernah menyusun SQL dengan penggabungan string atau *f-string* terhadap input yang tidak tepercaya.

Contoh yang benar:

```python
kueri = """
    SELECT id, kode_barang, nama_barang, jumlah_stok
    FROM barang
    WHERE id = %s
"""
kursor.execute(kueri, (id_barang,))
hasil = kursor.fetchone()
```

Hindari:

```python
kueri = f"SELECT * FROM barang WHERE id = '{id_barang}'"
kursor.execute(kueri)
```

### Praktik Kueri dan Manajemen Koneksi

- Pilih kolom yang diperlukan secara eksplisit kapan pun memungkinkan. Hindari `SELECT *` yang tidak perlu.
- Selalu tutup `cursor` dan `connection` dengan benar menggunakan blok `try / finally` atau *context manager* agar tidak terjadi kebocoran koneksi.
- Minimalkan jumlah *round trip*, kueri duplikat, pola kueri *N+1*, dan transfer data yang tidak perlu.
- Gunakan transaksi eksplisit (`koneksi.commit()` dan `koneksi.rollback()` saat terjadi pengecualian) ketika beberapa operasi harus berhasil atau gagal secara atomik—misalnya saat mencatat mutasi stok masuk/keluar sekaligus memperbarui jumlah stok barang.

---

## 11. Perubahan Skema Database

Perubahan skema MySQL harus dilakukan secara terencana dan memperhatikan kompatibilitas data yang sudah ada.

Jangan pernah:

- Menghapus tabel secara sembarangan
- Menghapus kolom tanpa memeriksa seluruh penggunaannya
- Menghancurkan data pengguna yang sudah ada
- Mengganti nama tabel atau kolom tanpa memeriksa seluruh referensi di `backend/`
- Mengubah batasan (*constraint*) penting tanpa memahami dampaknya

Gunakan tipe data dan konfigurasi MySQL yang tepat (misalnya `ENGINE=InnoDB`, `CHARSET=utf8mb4`, `INT`/`BIGINT`, `DECIMAL` untuk nominal harga agar tidak terjadi galat pembulatan *floating-point*, `TIMESTAMP`/`DATETIME`).

Untuk operasi destruktif, jelaskan risikonya secara terbuka kepada pengguna sebelum implementasi.

Skrip skema/migrasi harus deterministik dan dapat direproduksi.

---

## 12. Standar Backend Python dan JS API

Seluruh logika backend di `backend/` wajib memvalidasi setiap input yang masuk dari frontend melalui jembatan PyWebView JS API.

Jangan pernah mempercayai:

- Parameter argumen yang dikirim dari React
- ID data yang dikirim dari frontend
- Filter, pengurutan, atau nilai paginasi dari frontend
- Status pengguna yang diklaim oleh frontend

Validasikan seluruh data sebelum menjalankan logika bisnis atau operasi database MySQL.

Respons JS API harus menggunakan struktur yang konsisten dan mudah diproses oleh frontend.

Jangan pernah mengekspos:

- Traceback Python
- Galat mentah `mysql.connector.Error`
- Detail struktur tabel atau implementasi internal
- Rahasia atau variabel lingkungan

kepada pengguna di antarmuka React.

Catat (*log*) informasi teknis yang berguna di sisi Python sambil mengembalikan pesan galat berbahasa Indonesia yang aman dan mudah dipahami ke frontend.

---

## 12.1 Standar Validasi dan Batas Kepercayaan

Validasi harus diterapkan secara defensif di setiap batas kepercayaan.

Validasi di sisi frontend (React) hanya bertujuan meningkatkan pengalaman pengguna (UX).

Validasi di sisi backend (Python) bersifat **wajib** dan merupakan **sumber kebenaran otoritatif**.

### Validasi Harus Ada di Kedua Sisi

Ketika suatu nilai berasal dari atau dapat dipengaruhi oleh antarmuka frontend, validasi yang diterapkan di React harus juga ditegakkan secara independen di Python.

Jangan pernah berasumsi validasi React sudah cukup melindungi backend Python dan database MySQL.

Lapisan WebView/frontend tetap dapat dimanipulasi atau dipanggil di luar alur komponen normal (misalnya melalui DevTools WebView atau kesalahan status UI).

Oleh karena itu:

> Setiap batasan keamanan, integritas data, dan aturan bisnis wajib ditegakkan secara independen di sisi Python.

---

### Validasi Sisi Backend Python Bersifat Wajib

Sebelum menjalankan logika bisnis, kueri MySQL, mutasi stok, operasi autentikasi, atau keputusan otorisasi, validasikan seluruh parameter yang diterima metode JS API.

Termasuk di dalamnya:

- Data formulir login dan pendaftaran/pengelolaan akun
- Data barang (kode, nama, kategori, satuan, stok, harga, lokasi)
- Data transaksi masuk/keluar inventaris
- ID entitas
- Nilai pilihan tetap (*enum*)
- Parameter pencarian, filter, pengurutan, dan paginasi

Jangan pernah mempercayai suatu nilai hanya karena dikirim dari komponen React.

---

### Keselarasan Validasi

Aturan validasi frontend dan backend tidak boleh saling bertentangan.

Sebagai contoh, jika frontend membatasi:

```
Panjang nama barang: 2–100 karakter
```

maka backend Python wajib menegakkan batasan yang sama atau lebih ketat.

Jika frontend membatasi jenis mutasi hanya pada:

```
masuk
keluar
penyesuaian
```

maka backend Python wajib menolak secara independen setiap nilai di luar daftar tersebut.

Jika frontend membatasi jumlah data per halaman maksimal `100`, backend Python wajib menegakkan batas tersebut secara independen.

---

### Validasi Backend Harus Independen

Jangan pernah menerima nilai yang dikirim dari frontend seperti:

```
sudahValid: true
sudahMasuk: true
adalahAdmin: true
idPenggunaAktif: 1
```

sebagai bukti bahwa validasi atau autentikasi sudah terjadi.

Identitas pengguna yang sedang masuk dan hak aksesnya harus selalu diambil dari pengelola sesi internal di sisi Python.

---

### Validasi Struktur, Tipe, dan Makna

Validasi harus melampaui sekadar memeriksa apakah nilai ada atau tidak kosong.

Bila relevan, validasikan:

- Keberadaan nilai wajib
- Tipe data (string, integer, desimal, boolean)
- Format (misal format kode barang atau nama pengguna)
- Panjang minimum dan maksimum
- Rentang angka (misal stok tidak boleh negatif, harga tidak boleh negatif, jumlah keluar tidak melebihi stok saat ini)
- Nilai yang diizinkan
- Keberadaan relasi data di MySQL (misal kategori atau barang benar-benar ada)
- Hak akses pengguna terhadap operasi tersebut
- Aturan bisnis inventaris

---

### Normalisasi Secara Terarah

Lakukan normalisasi input hanya jika domain memang menghendakinya.

Contohnya:

- Menghapus spasi berlebih di awal/akhir teks (`strip()`)
- Menyeragamkan huruf besar pada kode barang bila memang menjadi aturan sistem
- Mengonversi teks pilihan ke bentuk kanonik

Jangan mengubah data pengguna secara diam-diam tanpa alasan yang jelas.

Validasi dan normalisasi adalah dua tanggung jawab berbeda. Setelah normalisasi, validasikan kembali nilai hasilnya bila relevan.

---

### Utamakan Allowlist Dibandingkan Blocklist

Ketika input harus termasuk dalam himpunan nilai terbatas, validasikan menggunakan *allowlist* eksplisit.

Utamakan:

```python
ARAH_URUTAN_DIIZINKAN = {"ASC", "DESC"}
KOLOM_URUTAN_DIIZINKAN = {"nama_barang", "jumlah_stok", "diperbarui_pada"}

if kolom_urutan not in KOLOM_URUTAN_DIIZINKAN:
    raise ValueError("Kolom pengurutan tidak valid.")
```

dibandingkan mencoba memblokir kata-kata berbahaya satu per satu.

Prinsip ini sangat krusial terutama untuk nama kolom pengurutan dinamis di SQL, arah pengurutan, status barang, peran pengguna, jenis transaksi, dan filter.

---

## 12.2 Standar Validasi Formulir Frontend

Formulir di frontend React harus menyediakan perilaku validasi yang terarah dan dikendalikan sepenuhnya oleh aplikasi.

Jangan mengandalkan tampilan validasi bawaan browser/WebView sebagai pengalaman pengguna utama.

Contoh pesan bawaan browser yang tidak boleh digunakan sebagai pengalaman akhir meliputi:

```
Please fill out this field.
Please match the requested format.
```

Umpan balik validasi harus menggunakan komponen UI dan bahasa visual milik proyek sendiri dalam bahasa Indonesia.

---

### Validasi Bawaan HTML

Atribut input HTML semantik tetap dianjurkan bila sesuai, seperti `type`, `autoComplete`, dan `inputMode`.

Namun, gelembung validasi bawaan browser tidak boleh menggantikan umpan balik validasi yang dikendalikan aplikasi.

Saat menerapkan validasi formulir kustom, gunakan strategi tingkat formulir yang sesuai seperti:

```jsx
<form noValidate onSubmit={tanganiKirim}>
```

dan tampilkan pesan galat melalui komponen milik aplikasi sendiri.

---

### Umpan Balik Validasi Kustom

Setiap pesan galat validasi yang ditampilkan kepada pengguna harus mengikuti sistem desain aplikasi.

Dilarang menggunakan:

- `alert()`
- `confirm()`
- Gelembung validasi bawaan browser
- Teks exception mentah dari Python atau MySQL
- Pesan `console.log` sebagai umpan balik pengguna
- Teks merah tanpa styling yang diletakkan sembarangan

Umpan balik validasi harus ditampilkan secara rapi di dekat kolom yang bermasalah kapan pun memungkinkan.

---

### Persyaratan Pesan Validasi

Pesan galat validasi harus:

- Jelas dan menggunakan bahasa Indonesia yang baik
- Ringkas
- Spesifik
- Aksesibel
- Konsisten secara visual
- Memberikan arahan perbaikan bila memungkinkan

Utamakan:

```
Nama barang harus terdiri dari 2–100 karakter.
```

dibandingkan:

```
Input tidak valid.
```

Utamakan:

```
Jumlah barang keluar tidak boleh melebihi stok tersedia (15).
```

dibandingkan:

```
Validasi gagal.
```

Jangan pernah membocorkan detail implementasi backend di dalam pesan validasi.

---

### Aksesibilitas Validasi

Kolom yang tidak valid harus mengekspose statusnya secara aksesibel menggunakan:

```
aria-invalid
aria-describedby
```

Pesan galat harus terhubung secara terprogram dengan input terkait.

Jangan menyampaikan galat hanya melalui warna, animasi, ikon, atau warna garis tepi saja; harus selalu ada penjelasan teks yang dapat dipahami.

---

### Waktu Penampilan Validasi

Jangan langsung menampilkan kesalahan secara agresif sebelum pengguna sempat mengisi formulir.

Pilih waktu validasi secara terarah:

- Saat formulir dikirim (*submit*)
- Saat fokus meninggalkan kolom (*blur*)
- Saat mengetik ulang setelah kolom tersebut sebelumnya sudah ditandai tidak valid

Hindari memunculkan daftar galat penuh segera saat formulir kosong pertama kali dibuka.

---

### Galat dari Backend Python

Validasi frontend tidak boleh mencoba menebak seluruh kegagalan backend.

Respons dari Python dapat menghasilkan kondisi seperti:

- Belum masuk (*unauthenticated*)
- Tidak memiliki izin (*unauthorized*)
- Data tidak ditemukan
- Duplikasi data (misal kode barang atau nama pengguna sudah terdaftar)
- Konflik stok (stok berubah saat transaksi berlangsung)
- Gangguan koneksi MySQL

Tangani respons tersebut secara eksplisit dan tampilkan umpan balik yang aman bagi pengguna.

---

### Aturan Bisnis Berada di Backend Python

Aturan bisnis harus selalu ditegakkan di sisi Python.

Contohnya meliputi:

- Keabsahan kredensial login pengguna
- Apakah sesi pengguna masih aktif
- Apakah pengguna memiliki izin mengubah atau menghapus data
- Apakah kode barang bersifat unik
- Apakah jumlah stok mencukupi untuk pengeluaran barang
- Apakah suatu kategori masih digunakan oleh barang sebelum dihapus

Frontend boleh mencerminkan aturan tersebut demi kenyamanan tampilan, tetapi tidak boleh menjadi satu-satunya penjaga aturan.

---

### Batasan Database sebagai Perlindungan Tambahan

Manfaatkan batasan (*constraint*) MySQL untuk menjaga integritas data kapan pun memungkinkan:

- `NOT NULL`
- `UNIQUE`
- `CHECK` (misal `jumlah_stok >= 0`)
- `FOREIGN KEY`
- Tipe kolom yang sesuai

Validasi aplikasi tidak menggantikan batasan database, dan batasan database tidak menggantikan validasi aplikasi.

---

### Prinsip Kegagalan Validasi

Input yang tidak valid harus gagal secara aman (*fail safely*).

Jangan pernah:

- Melanjutkan proses dengan data yang hanya tervalidasi sebagian
- Mengabaikan kolom sensitif yang tidak valid secara diam-diam
- Mengganti nilai tak terduga dengan nilai default berhak istimewa
- Melakukan mutasi database MySQL sebelum seluruh validasi wajib berhasil

---

### Model Batas Kepercayaan Akhir

Gunakan model kepercayaan berlapis berikut:

```
Validasi Frontend (React)
        ↓
Pengalaman Pengguna (UX)

Validasi Backend (Python)
        ↓
Keamanan + Kebenaran Logika Bisnis

Otorisasi (Sesi Python)
        ↓
Penegakan Hak Akses

Batasan Database (MySQL)
        ↓
Integritas Data
```

Lapisan-lapisan ini saling melengkapi dan tidak saling menggantikan.

Frontend bukanlah batas keamanan. Backend Python harus selalu memperlakukan setiap pemanggilan JS API secara defensif.

---

## 13. Autentikasi dan Otorisasi

Aplikasi memiliki fitur **login**. Autentikasi dan otorisasi harus diperlakukan secara terpisah.

Autentikasi menjawab:

> Siapa pengguna yang sedang masuk?

Otorisasi menjawab:

> Apakah pengguna ini diizinkan melakukan tindakan tersebut?

### Aturan Autentikasi & Sesi Desktop

- Verifikasi login **wajib 100% dilakukan di sisi Python (`backend/`)**.
- Kata sandi **tidak boleh** disimpan dalam bentuk teks biasa (*plaintext*) di MySQL. Wajib gunakan *hashing* kata sandi yang kuat dan *salt* unik per pengguna (utamakan algoritma aman dari pustaka standar Python seperti `hashlib.scrypt` atau `hashlib.pbkdf2_hmac` dengan perbandingan konstan `hmac.compare_digest`, kecuali pustaka tambahan telah disetujui pengguna).
- Status sesi pengguna yang sedang login dikelola sepenuhnya di memori/pengelola sesi backend Python—bukan ditentukan oleh state React atau `localStorage`.
- Saat keluar (*logout*), bersihkan state sesi di backend Python terlebih dahulu sebelum mengarahkan tampilan frontend kembali ke halaman masuk.
- Setiap metode PyWebView JS API selain metode publik (seperti login atau cek status sesi) **wajib** memeriksa keberadaan sesi aktif (dan peran/hak akses bila berlaku) di sisi Python sebelum menjalankan operasi apa pun.

Jangan pernah mengandalkan:

- Menu yang disembunyikan di React
- Tombol yang dinonaktifkan di React
- Pengalihan tampilan di frontend
- Pemeriksaan peran yang hanya dilakukan di JavaScript

sebagai mekanisme keamanan.

---

## 14. Keamanan

Kode yang sensitif terhadap keamanan harus mengikuti pengaturan bawaan yang konservatif.

Jangan pernah menuliskan secara langsung (*hardcode*):

- Kata sandi
- Kredensial database MySQL
- Kunci rahasia aplikasi
- Token atau kunci privat

Gunakan variabel lingkungan untuk konfigurasi sensitif.

Jangan pernah mengirimkan nilai konfigurasi sensitif atau kredensial ke bundle frontend React.

Perlakukan seluruh input pengguna sebagai data yang tidak tepercaya.

Perhatikan celah keamanan umum termasuk:

- SQL Injection (wajib *parameterized queries* MySQL)
- Cross-Site Scripting (XSS) di dalam WebView (hindari `dangerouslySetInnerHTML`)
- Broken Access Control (wajib cek sesi & izin di setiap metode JS API Python)
- Path Traversal (jika menangani ekspor/impor file lokal)
- Kebocoran informasi (galat mentah database/traceback Python)

Jangan pernah melemahkan kontrol keamanan hanya agar fitur cepat berjalan.

---

## 15. Variabel Lingkungan

Konfigurasi spesifik lingkungan (terutama koneksi MySQL seperti host, port, nama database, pengguna, dan kata sandi) disimpan di variabel lingkungan.

Jangan pernah melakukan *commit* file `.env` yang berisi rahasia asli.

Saat memperkenalkan variabel lingkungan wajib:

1. Gunakan nama yang deskriptif (misalnya `DB_HOST`, `DB_PORT`, `DB_NAMA`, `DB_PENGGUNA`, `DB_KATA_SANDI`).
2. Dokumentasikan tujuannya di `.env.example` (hanya dengan *placeholder*).
3. Gagal secara jelas dan informatif jika variabel kritis tidak tersedia.
4. Jangan pernah mencetak nilainya ke log atau konsol.

---

## 16. Kualitas Kode

Kode Python maupun JavaScript harus dioptimalkan untuk keterbacaan dan kemudahan pemeliharaan.

Utamakan:

- Nama yang jelas dan bermakna
- Fungsi kecil dengan tanggung jawab terfokus
- Pengembalian awal (*early return*)
- Alur kontrol yang eksplisit
- Perilaku yang dapat diprediksi
- Kedalaman blok bersarang (*nesting*) yang minimal

Hindari:

- Kode satu baris yang terlalu rumit
- Percabangan bersarang terlalu dalam
- Fungsi raksasa
- Efek samping tersembunyi
- Angka ajaib (*magic numbers*) tanpa konstanta jelas
- Singkatan yang ambigu
- Abstraksi prematur

Penamaan harus mengomunikasikan maksud secara jelas.

Utamakan:

```python
def ambil_barang_berdasarkan_id(id_barang):
```

dibandingkan:

```python
def ambil_data(x):
```

Utamakan:

```javascript
const sudahMasuk = true;
```

dibandingkan:

```javascript
const flag = true;
```

---

## 17. Ketegasan Kualitas

Perlakukan peringatan (*warning*) dan perilaku mencurigakan secara serius.

Jangan pernah secara sadar meninggalkan:

- Impor yang rusak atau tidak terpakai
- Kode mati (*dead code*)
- Variabel yang tidak digunakan
- Implementasi duplikat
- Log debug (`print()` atau `console.log()` sementara)
- Solusi tambal sulam sementara
- Kode lama yang hanya dikomentari
- Logika *placeholder*
- Kegagalan diam-diam (*silent failures*)

Sebuah fitur belum selesai hanya karena skenario normal (*happy path*) berjalan.

Selalu pertimbangkan:

- Input tidak valid
- Data kosong (*empty state*)
- Status memuat (*loading state*)
- Sesi tidak valid atau belum login
- Koneksi MySQL terputus atau gagal
- Data duplikat atau stok tidak mencukupi
- Data tidak ditemukan

---

## 18. Penanganan Galat

Galat harus ditangani secara terarah dan eksplisit.

Jangan pernah menelan pengecualian secara diam-diam.

Hindari di Python:

```python
try:
    simpan_barang(data)
except Exception:
    pass
```

Hindari di JavaScript:

```javascript
try {
    await simpanBarang(data);
} catch (galat) {}
```

Setiap galat harus:

- Ditangani secara lokal dengan tepat, atau
- Ditransformasikan menjadi respons galat domain yang jelas, atau
- Dicatat (*log*) di sisi Python dan dikembalikan sebagai pesan aman bagi pengguna.

Pesan galat untuk pengguna harus jelas dan berbahasa Indonesia tanpa membocorkan detail teknis sensitif.

---

## 19. Komentar

Kode harus terutama menjelaskan dirinya sendiri melalui struktur dan penamaan yang baik.

Komentar harus menjelaskan **mengapa**, bukan mengulang **apa** yang jelas-jelas dilakukan kode.

Hindari komentar seperti:

```python
# Ambil daftar barang
daftar_barang = ambil_semua_barang()
```

Komentar yang berguna menjelaskan batasan domain, alasan keputusan teknis tertentu, perilaku khusus PyWebView/MySQL, atau kasus tepi yang tidak langsung terlihat.

Jangan menghasilkan komentar berlebihan.

---

## 20. Performa

Jangan melakukan optimasi prematur, tetapi hindari implementasi yang jelas tidak efisien.

Perhatikan:

- Jumlah kueri MySQL (hindari kueri di dalam perulangan)
- Indeks kolom yang sering dicari atau dijadikan filter
- Tidak memblokir jendela UI PyWebView secara tidak perlu
- Ukuran bundle Vite
- Render ulang (*re-render*) yang tidak perlu di React
- Pemanggilan JS API yang berulang secara sia-sia

Jangan pernah memindahkan logika bisnis atau pengolahan data berat ke frontend hanya demi kemudahan.

---

## 21. Kode Bersama

Sebelum membuat kode bersama (*shared*), pastikan kode tersebut benar-benar digunakan ulang di beberapa tempat.

Kandidat kode bersama yang baik:

- Pengelola koneksi dan transaksi MySQL (`backend/`)
- Helper validasi dan normalisasi (`backend/`)
- Pengelola sesi autentikasi (`backend/`)
- Primitif UI umum dan pembungkus pemanggilan JS API (`frontend/`)
- Utilitas pemformatan (misal format mata uang Rupiah dan tanggal Indonesia)

Hindari membuat file utilitas generik yang menampung fungsi-fungsi tidak saling berhubungan.

---

## 22. Organisasi File dan Folder

Tempatkan file sesuai tanggung jawabnya dengan tetap mematuhi struktur utama repositori:

```
.
├── main.py         # Entry point desktop PyWebView
├── backend/        # Seluruh kode Python: database, autentikasi, validasi, layanan, jembatan API
└── frontend/       # Seluruh kode React + Vite: komponen UI, halaman, pembungkus API, aset
```

Jangan membuat direktori tambahan yang tidak memiliki tujuan arsitektural jelas.

Utamakan struktur yang datar, sederhana, dan mudah ditebak dibandingkan struktur berjenjang terlalu dalam yang berlebihan untuk aplikasi inventaris sederhana.

Kode yang saling terkait harus berada berdekatan.

---

## 23. Aturan Refaktor

Jangan melakukan refaktor berskala besar yang tidak terkait saat sedang mengerjakan fitur atau perbaikan yang terfokus.

Lakukan refaktor hanya bila diperlukan untuk:

- Menghilangkan duplikasi yang bermakna
- Meningkatkan keterbacaan dan kemudahan pemeliharaan
- Menyelesaikan masalah arsitektural nyata
- Memungkinkan implementasi fitur yang diminta secara aman

Pertahankan perilaku yang sudah ada kecuali perubahan perilaku memang diminta secara eksplisit.

Sebelum mengubah modul bersama, periksa seluruh pemanggilnya di `backend/` maupun `frontend/`.

---

## 24. Kode yang Sudah Ada

Sebelum menulis kode baru:

1. Periksa implementasi yang sudah ada di `main.py`, `backend/`, dan `frontend/`.
2. Pahami arsitektur serta konvensi yang sudah berjalan.
3. Cari utilitas, helper database, metode JS API, dan komponen UI yang sudah ada.
4. Gunakan kembali fungsionalitas yang sudah tersedia secara tepat.

Jangan membuat sistem ganda hanya karena tidak memeriksa kode yang sudah ada terlebih dahulu.

Ikuti pola yang sudah berjalan kecuali pola tersebut jelas keliru atau tugas secara eksplisit meminta perubahannya.

---

## 25. Perilaku Agen

Sebelum melakukan perubahan bermakna, agen harus memahami:

- Apa yang diminta pengguna
- File mana saja yang terdampak (`main.py`, `backend/`, `frontend/`)
- Arsitektur dan konvensi yang sudah ada
- Dependensi yang terpasang (ingat: jangan install paket baru tanpa izin)
- Implikasi keamanan dan autentikasi
- Implikasi skema dan kueri MySQL
- Potensi regresi pada fitur lain

Jangan langsung menerapkan solusi pertama yang terlintas tanpa mempertimbangkan kesederhanaan dan ketepatannya.

Pilih solusi paling sederhana yang tetap benar, aman, dan mudah dipelihara.

Jika persyaratan masih ambigu dan memengaruhi arsitektur atau perilaku aplikasi secara signifikan, tanyakan klarifikasi kepada pengguna terlebih dahulu alih-alih mengarang kebutuhan sendiri.

---

## 26. Disiplin Ruang Lingkup

Hanya ubah bagian yang diperlukan untuk menyelesaikan tugas yang diminta.

Dilarang:

- Mendesain ulang halaman yang tidak terkait
- Mengganti nama file yang tidak terkait
- Mengubah kontrak metode PyWebView JS API yang tidak terkait
- Memformat ulang seluruh repositori
- Mengganti atau memasang pustaka tanpa izin
- Mengubah struktur tabel MySQL yang tidak terkait
- Melakukan perubahan arsitektur tanpa alasan yang jelas

Pastikan setiap perubahan tetap terfokus dan mudah ditinjau.

---

## 27. Verifikasi

Sebelum menyatakan pekerjaan selesai, lakukan pemeriksaan kualitas yang relevan.

Untuk perubahan frontend (di direktori `frontend/`), jalankan bila tersedia:

```
npm run lint
```

dan bila memengaruhi build atau produksi:

```
npm run build
```

Untuk perubahan backend Python (`main.py` dan `backend/`), jalankan pemeriksaan sintaks/kompilasi (misal `python -m compileall main.py backend`) serta pengujian yang tersedia.

Jangan pernah mengklaim pemeriksaan berhasil kecuali perintah tersebut benar-benar dijalankan dan lulus.

Jika verifikasi tidak dapat dijalankan di lingkungan saat ini, sampaikan hal tersebut secara jujur dan jelas kepada pengguna.

Selesaikan setiap galat yang timbul akibat perubahan sebelum menganggap tugas tuntas.

---

## 28. Dokumentasi

Dokumentasi harus ringkas, akurat, dan bermanfaat.

Perbarui dokumentasi apabila perubahan memengaruhi:

- Langkah instalasi dan menjalankan aplikasi (`main.py` & `frontend/`)
- Variabel lingkungan dan konfigurasi MySQL
- Arsitektur atau kontrak PyWebView JS API
- Skema database MySQL
- Alur kerja pengembangan

Jangan membuat file dokumentasi tambahan yang tidak diperlukan untuk detail implementasi sepele.

---

## 29. Standar Bahasa

Seluruh konten proyek **wajib menggunakan bahasa Indonesia yang baik, jelas, dan profesional**.

Aturan ini berlaku untuk:

- Kode sumber (nama modul, fungsi, metode, variabel, kelas, dan komponen)
- Identifikasi database MySQL (nama tabel, kolom, dan batasan)
- Komentar kode
- Dokumentasi proyek
- Pesan galat dan pesan validasi
- Seluruh teks antarmuka pengguna (UI)
- Pesan dan kunci respons jembatan PyWebView JS API
- Pesan *commit* Git

Pengecualian hanya berlaku untuk:

- Kata kunci sintaks bahasa pemrograman, SQL, dan framework (`def`, `return`, `const`, `useState`, `SELECT`, `WHERE`, dsb.)
- Nama API, properti, atau kelas bawaan pustaka pihak ketiga (seperti `window.pywebview.api`, `mysql.connector`, `aria-invalid`, kelas utilitas Tailwind CSS)
- Awalan tipe konvensi *Conventional Commits* (`feat`, `fix`, `refactor`, `style`, `docs`, `chore`, dsb.)

Jangan mencampurkan istilah bahasa Inggris secara tidak perlu pada teks UI, pesan galat, nama fitur, komentar, maupun identifikasi domain apabila padanan bahasa Indonesianya jelas dan lazim digunakan.

---

## 30. Urutan Prioritas

Ketika keputusan rekayasa saling bertentangan, gunakan urutan prioritas berikut:

1. Kebenaran (*Correctness*)
2. Keamanan (*Security*)
3. Integritas data (*Data integrity*)
4. Kemudahan pemeliharaan (*Maintainability*)
5. Kesederhanaan & konsistensi arsitektur
6. Aksesibilitas
7. Performa
8. Kenyamanan pengembang (*Developer experience*)
9. Kecepatan implementasi

Jangan pernah mengorbankan kebenaran, keamanan, atau integritas data demi mempercepat penulisan kode.

---

## 31. Prinsip Akhir

Setiap perubahan harus menjadikan repositori setidaknya sama mudah dipeliharanya seperti sebelumnya—atau lebih baik.

Jangan berfokus menghasilkan kode sebanyak mungkin.

Berfokuslah menghasilkan kode sesedikit dan sesederhana mungkin yang tetap **benar, aman, mudah dipahami, dan mudah dipelihara** untuk menyelesaikan kebutuhan Aplikasi Sistem Inventaris ini.

Saat ragu, utamakan rekayasa yang eksplisit, sederhana, dan dapat diprediksi dibandingkan kerumitan yang berlebihan.