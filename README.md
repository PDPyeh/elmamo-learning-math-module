# ELMAMO Backend

Backend ini disiapkan untuk aplikasi Android Flutter dengan struktur data yang mengikuti diagram di folder ini: `users`, `moduls`, `ringkasans`, dan `progres`.

## Struktur Folder

```text
backend/
  package.json
  .env.example
  src/
    app.js
    server.js
    config/
    controllers/
    data/
    middleware/
    routes/
    services/
    utils/
```

## Setup Backend

1. Masuk ke folder backend.

   ```bash
   cd backend
   ```

2. Install dependency.

   ```bash
   npm install
   ```

3. Copy file environment.

   ```bash
   copy .env.example .env
   ```

4. Jalankan backend.

   ```bash
   npm run dev
   ```

Backend akan jalan di `http://localhost:3000` secara default.

## Environment

Isi `.env` dengan nilai seperti ini:

```env
PORT=3000
JWT_SECRET=your-super-secret-key
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/elmamo?retryWrites=true&w=majority&appName=ELMAMO
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
```

Kalau `GEMINI_API_KEY` kosong, backend tetap jalan dan ringkasan AI akan pakai fallback sederhana.

MongoDB direkomendasikan pakai Atlas. MongoDB Compass adalah client GUI untuk terhubung ke MongoDB (Atlas/lokal), jadi backend tetap butuh MongoDB server yang aktif.

Kalau kamu sambung lewat Compass, pakai connection string yang sama seperti di `MONGODB_URI`.

Contoh Atlas:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/elmamo?retryWrites=true&w=majority&appName=ELMAMO
```

Contoh lokal (kalau tidak pakai Atlas):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/elmamo
```

Kalau pakai Atlas, isi `MONGODB_URI` dengan connection string dari MongoDB Atlas.

## Endpoint Utama

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### User

- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id/role`
- `DELETE /api/users/:id`

### Modul

- `GET /api/modules`
- `GET /api/modules/:id`
- `POST /api/modules`
- `PATCH /api/modules/:id`
- `DELETE /api/modules/:id`

### Ringkasan

- `GET /api/modules/:moduleId/ringkasan`
- `PUT /api/modules/:moduleId/ringkasan`
- `POST /api/modules/:moduleId/ringkasan/generate`

### Progres

- `GET /api/progress`
- `POST /api/progress`
- `PATCH /api/progress/:id/read`

## Setup Flutter Frontend

Di Flutter, backend ini bisa dipakai lewat package `http` atau `dio`.

### 1. Tambahkan dependency

```yaml
dependencies:
  flutter:
    sdk: flutter
  http: ^1.2.2
```

### 2. Tentukan base URL

Kalau pakai Android Emulator, URL backend lokal biasanya:

```dart
const String baseUrl = 'http://10.0.2.2:3000/api';
```

Kalau pakai device fisik, ganti dengan IP laptop/PC di jaringan yang sama, misalnya:

```dart
const String baseUrl = 'http://192.168.1.10:3000/api';
```

### 3. Simpan token login

Setelah login, simpan token JWT dari response dan kirim di header:

```dart
headers: {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer $token',
}
```

### 4. Alur frontend yang disarankan

- Login / register lewat endpoint auth.
- Ambil daftar modul dari `/modules`.
- Tampilkan detail modul dan ringkasan AI.
- Saat siswa membuka modul, kirim progres ke `/progress`.
- Untuk menu admin, panggil endpoint user management.

## Data Awal

Saat pertama kali dijalankan, backend akan membuat data seed sederhana ke MongoDB supaya API langsung bisa dites.

- Admin: `admin@elamamo.local`
- Guru: `guru@elamamo.local`
- Siswa: `siswa@elamamo.local`
- Password seed: `password123`

## Catatan

Diagram UML ada di:

- `classdiagram.puml`
- `erd.puml`
- `usecase.puml`
