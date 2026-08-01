# Taskly - Modern Full-Stack Todo Application

Taskly adalah aplikasi manajemen tugas (Todo App) full-stack yang modern, responsif, dan aman. Dibangun dengan Django di backend dan Vanilla JavaScript (ES6+) di frontend, Taskly dirancang untuk membantu pengguna mengorganisir tugas harian dengan kategori, prioritas, tenggat waktu, dan pengingat alarm secara real-time.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/Python-3.10+-green.svg)
![Django](https://img.shields.io/badge/Django-6.0-092E20.svg)

---

 Fitur Utama

- Autentikasi Aman: Login/Register tradisional dan Google OAuth2 (Social Auth).
- Manajemen Kategori: Buat, edit, dan hapus kategori tugas dengan kode warna kustom.
- Sistem Alarm & Notifikasi: Notifikasi browser native yang muncul tepat waktu saat tenggat waktu tiba.
- Lampiran File: Mendukung upload dan penghapusan file attachment pada setiap tugas.
- Dark/Light Mode: Tampilan yang nyaman di mata dengan transisi tema yang mulus.
- Fully Responsive: Tampilan optimal di Desktop, Tablet, dan Mobile.
- SPA Feel: Interaksi cepat tanpa reload halaman penuh menggunakan Fetch API.

---

 Tech Stack

- Backend: Django 6.0, Django REST Framework (DRF), SQLite
- Frontend: Vanilla JavaScript (ES6+ Modules), HTML5, CSS3 (Custom Properties)
- Autentikasi: Django Sessions, DRF Token Authentication, `social-auth-app-django` (Google OAuth2)
- Deployment: PythonAnywhere, Gunicorn

---

Tampilan Aplikasi

Landing Page (Halaman Depan)
Halaman utama sebelum login dengan informasi fitur dan tombol CTA.

| Desktop | Mobile |
| :---: | :---: |
| ![Landing Desktop](https://github.com/user-attachments/assets/21e1903a-02a2-481a-92ab-535f25a09dd5) | ![Landing Mobile](https://github.com/user-attachments/assets/209870df-f7dd-4720-8b7c-c48d10f0ad61) |

---

Dashboard (Setelah Login)
Halaman utama setelah login dengan daftar tugas, statistik, dan fitur manajemen.

| Desktop | Mobile |
| :---: | :---: |
| ![Dashboard Desktop](https://github.com/user-attachments/assets/1fff88e0-d8db-4f91-9473-a0680b1359ff) | ![Dashboard Mobile](https://github.com/user-attachments/assets/b1c1f7aa-2f89-49c9-9fe9-c5ca8318c664) |

---

 Cara Menjalankan Secara Lokal (Development)

Ikuti langkah-langkah berikut untuk menjalankan aplikasi ini di komputer Anda:

1. Clone Repository
```bash
git clone https://github.com/pelangiramadhani123-max/taskly-todo-app.git
cd taskly-todo-app

2. Buat dan Aktifkan Virtual Environment
```bash
python -m venv venv

# Untuk Windows:
venv\Scripts\activate

# Untuk Mac/Linux:
source venv/bin/activate

3. Install Dependencies
```bash
cd myproject
pip install -r requirements.txt

4. Konfigurasi Environment Variables

Buat file baru bernama .env di dalam folder myproject/, lalu isi dengan variabel berikut:
# Django Settings
SECRET_KEY=your-django-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Google OAuth2 (Dapatkan dari Google Cloud Console)
SOCIAL_AUTH_GOOGLE_OAUTH2_KEY=your-google-client-id
SOCIAL_AUTH_GOOGLE_OAUTH2_SECRET=your-google-client-secret

# Email SMTP (Gunakan App Password Gmail)
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-16-digit-app-password

5. Jalankan Migrasi Database & Server
Aplikasi akan berjalan di: http://127.0.0.1:8000
