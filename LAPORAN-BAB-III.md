# BAB III — IMPLEMENTASI

**Final Project Praktikum Pemrograman Berorientasi Objek**
**SIMPustaka — Library Management System**

| | |
|---|---|
| Kelompok | 9 |
| Anggota | Putri Norma Yunita (3125521010), Andharu Raffi (3125521011) |
| Program Studi | D3 Teknik Informatika PSDKU Lamongan |
| Institusi | Politeknik Elektronika Negeri Surabaya |

---

## Daftar Isi

- [3.1 Lingkungan Pengembangan](#31-lingkungan-pengembangan)
- [3.2 Struktur Program](#32-struktur-program)
- [3.3 Implementasi Class dan Object](#33-implementasi-class-dan-object)
- [3.4 Implementasi Encapsulation](#34-implementasi-encapsulation)
- [3.5 Implementasi Inheritance](#35-implementasi-inheritance)
- [3.6 Implementasi Polymorphism](#36-implementasi-polymorphism)
- [3.7 Implementasi Abstraction](#37-implementasi-abstraction)
- [3.8 Implementasi Exception Handling dan Collection](#38-implementasi-exception-handling-dan-collection)
- [3.9 Rekapitulasi Penerapan Konsep OOP](#39-rekapitulasi-penerapan-konsep-oop)
- [3.10 Temuan Minor dan Catatan Implementasi](#310-temuan-minor-dan-catatan-implementasi)
- [Lampiran A — Daftar Berkas Program](#lampiran-a--daftar-berkas-program)
- [Lampiran B — Kode Sumber Lengkap Kelas Inti](#lampiran-b--kode-sumber-lengkap-kelas-inti)

> **Catatan pembacaan.** Setiap potongan kode pada bab ini dikutip **verbatim**
> dari berkas sumber, disertai lokasi `berkas:baris`. Nomor baris dapat berubah
> bila kode disunting; yang menjadi acuan adalah nama berkas dan nama method.

---
## 3.1 Lingkungan Pengembangan

### 3.1.1 Perangkat Keras

Pengembangan dan pengujian dilakukan pada **dua perangkat** yang digunakan
masing-masing anggota kelompok.

| Komponen | Perangkat 1 | Perangkat 2 |
|---|---|---|
| Pemilik | Andharu Raffi (3125521011) | Putri Norma Yunita (3125521010) |
| Jenis | Laptop | Laptop |
| Sistem operasi | Windows 11 (build 26200) | Windows 11 |
| Prosesor | Intel Core i5-13450HX | — |
| Memori (RAM) | 11,7 GB | — |
| Penyimpanan | SSD | — |
| Layar | 15,6 inci | — |
| Peran dalam pengembangan | Pengembangan backend, frontend, dan pengujian | Penyusunan laporan dan pengujian fungsional |

> **Catatan:** sel pada kolom *Perangkat 2* yang bertanda "—" agar dilengkapi
> sesuai perangkat yang benar-benar digunakan anggota kedua sebelum laporan
> dikumpulkan.

### 3.1.2 Perangkat Lunak

| Komponen | Spesifikasi |
|---|---|
| JDK | Eclipse Temurin 25.0.5.1 (kode ditargetkan ke Java 25) |
| Build tool backend | Maven 3.9.9 melalui Maven Wrapper (`mvnw`) |
| Runtime frontend | Node.js 24.15.0, npm 11.12.1 |
| Editor | Visual Studio Code |
| Browser pengujian | Chromium |
| Sistem operasi pengembangan | Windows 11 |

Maven Wrapper (`mvnw` / `mvnw.cmd`) disertakan di dalam repositori sehingga
proyek dapat dibangun tanpa memasang Maven secara global. Wrapper mengunduh
versi Maven yang sama di mesin mana pun, sehingga hasil build konsisten.

### 3.1.3 Teknologi dan Library

**Backend — Java 25 + Spring Boot 3.5.5**

**Lokasi:** `backend/pom.xml:1-49`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.5.5</version>
        <relativePath/>
    </parent>

    <groupId>id.pens</groupId>
    <artifactId>simpustaka</artifactId>
    <version>1.0.0</version>
    <name>SIMPustaka</name>
    <description>Library Management System - Praktikum Pemrograman Berorientasi Objek</description>

    <properties>
        <java.version>25</java.version>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

Baris 21 menetapkan `<java.version>25</java.version>` sehingga kode dikompilasi
dengan bahasa Java 25. Tiga dependensi
yang dipakai:

| Dependensi | Fungsi dalam sistem |
|---|---|
| `spring-boot-starter-web` | Menyediakan HTTP server (Tomcat tertanam) dan konversi JSON |
| `spring-boot-starter-validation` | Memvalidasi bentuk data masuk (`@NotBlank`, `@Min`) pada DTO |
| `spring-boot-starter-test` | JUnit 5 + AssertJ untuk 18 unit test |

`spring-boot-maven-plugin` pada baris 43–46 diperlukan agar `mvnw package`
menghasilkan **executable jar**. Tanpa plugin ini, `java -jar` gagal dengan
pesan `no main manifest attribute`.

**Frontend — React 19 + Vite 7**

**Lokasi:** `frontend/package.json:1-20`

```json
{
  "name": "simpustaka-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port 5174 --strictPort",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-router-dom": "^7.9.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^5.0.2",
    "vite": "^7.1.5"
  }
}
```

Perhatikan `"dev": "vite --port 5174 --strictPort"`. Port 5173 pada mesin
pengembangan dipakai proyek lain, sehingga port digeser ke 5174. Opsi
`--strictPort` membuat Vite **gagal** alih-alih diam-diam berpindah port —
ini mencegah kebingungan saat menguji karena alamat yang dibuka tidak sesuai.

### 3.1.4 Konfigurasi Aplikasi

**Lokasi:** `backend/src/main/resources/application.yml:1-17`

```yaml
server:
  port: 8080

spring:
  application:
    name: SIMPustaka

# Lokasi berkas data permanen (File Handling). Bisa diubah lewat environment
# variable SIMPUSTAKA_DATA_DIRECTORY / SIMPUSTAKA_DATA_FILE.
simpustaka:
  data:
    directory: ${SIMPUSTAKA_DATA_DIRECTORY:./data}
    file: ${SIMPUSTAKA_DATA_FILE:perpustakaan.csv}

logging:
  level:
    id.pens.simpustaka: INFO
```

Baris 12–13 memakai sintaks `${NAMA_VARIABEL:nilai-bawaan}`. Artinya lokasi
berkas data dapat dipindahkan tanpa mengubah kode, cukup dengan mengeset
environment variable `SIMPUSTAKA_DATA_DIRECTORY`. Nilai bawaannya `./data`,
relatif terhadap direktori kerja saat aplikasi dijalankan.

**Lokasi:** `frontend/vite.config.js:1-19`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy /api ke backend Java (Spring Boot) agar frontend dan backend
// dapat dijalankan terpisah tanpa konfigurasi CORS tambahan.
export default defineConfig({
  plugins: [react()],
  server: {
    // 5173 dipakai repo GovConnect utama. SIMPustaka dipatok di 5174.
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
```

Blok `proxy` meneruskan setiap permintaan `/api` dari port 5174 ke backend di
port 8080. Konsekuensinya, browser melihat seluruh permintaan berasal dari
origin yang sama sehingga **tidak diperlukan konfigurasi CORS**. Frontend cukup
memanggil path relatif `/api/books`, bukan `http://localhost:8080/api/books`.

### 3.1.5 Cara Menjalankan

| Proses | Perintah | Port |
|---|---|---|
| Backend | `cd backend` lalu `.\mvnw.cmd spring-boot:run` (PowerShell) | 8080 |
| Frontend | `cd frontend` lalu `npm install` kemudian `npm run dev` | 5174 |
| Pengujian | `cd backend` lalu `.\mvnw.cmd test` | — |

Keduanya harus berjalan bersamaan. Bila backend mati, frontend menampilkan
galat proxy `ECONNREFUSED` pada setiap permintaan `/api`.

---
## 3.2 Struktur Program

### 3.2.1 Struktur Folder

```
SIMPustaka/
├── backend/                              Aplikasi Java (Spring Boot)
│   ├── mvnw, mvnw.cmd, pom.xml           Maven Wrapper + konfigurasi build
│   ├── data/perpustakaan.csv             Berkas data permanen (dibuat otomatis)
│   └── src/
│       ├── main/
│       │   ├── java/id/pens/simpustaka/
│       │   │   ├── SIMPustakaApplication.java   Titik masuk aplikasi
│       │   │   ├── domain/                       Kelas entitas (OOP murni)
│       │   │   │   ├── Book.java
│       │   │   │   ├── Member.java               abstract class
│       │   │   │   ├── Student.java              extends Member
│       │   │   │   ├── Lecturer.java             extends Member
│       │   │   │   ├── Loan.java
│       │   │   │   └── MemberType.java           enum
│       │   │   ├── data/                         Lapisan penyimpanan
│       │   │   │   ├── DataManager.java          interface
│       │   │   │   ├── FileDataManager.java      implements DataManager
│       │   │   │   └── LibrarySnapshot.java
│       │   │   ├── manager/                      Logika bisnis
│       │   │   │   ├── LibraryManager.java
│       │   │   │   └── LibraryStats.java
│       │   │   ├── dto/                          Kontrak data JSON (10 berkas)
│       │   │   ├── exception/                    Exception khusus (3 berkas)
│       │   │   └── web/                          REST controller (5 berkas)
│       │   └── resources/application.yml
│       └── test/java/id/pens/simpustaka/
│           └── LibraryManagerTest.java           18 unit test
│
├── frontend/                             Antarmuka React
│   ├── package.json, vite.config.js
│   └── src/
│       ├── App.jsx, main.jsx, styles.css
│       ├── components/                   10 komponen (Select, SortHeader, ...)
│       ├── lib/                          api.js, format.js, hooks.js, sort.js
│       └── pages/                        7 halaman
│
├── README.md                             Petunjuk menjalankan
├── BAHAN-BELAJAR.md                      Materi tanya jawab
└── PROGRESS-PLAN.md                      Status kepatuhan terhadap instruksi
```

Jumlah berkas: **30 berkas Java**, **19 berkas JSX**, **4 berkas JS**.

### 3.2.2 Pembagian Lapisan dan Tanggung Jawab

Program dibagi menjadi enam lapisan. Setiap lapisan hanya bergantung pada
lapisan di bawahnya, tidak pernah sebaliknya.

| Lapisan | Paket | Tanggung jawab | Contoh isi |
|---|---|---|---|
| 1. Antarmuka | `frontend/src` | Menampilkan data, menerima input petugas | `BooksPage.jsx`, `Select.jsx` |
| 2. Web | `web/` | Menerima HTTP, memetakan ke pemanggilan manager | `BookController` |
| 3. Kontrak data | `dto/` | Bentuk JSON permintaan dan respons | `BookRequest`, `DtoMapper` |
| 4. Logika bisnis | `manager/` | Aturan, validasi, koleksi data | `LibraryManager` |
| 5. Entitas | `domain/` | Data dan perilaku objek | `Book`, `Member`, `Loan` |
| 6. Penyimpanan | `data/` | Baca dan tulis berkas permanen | `FileDataManager` |

**Bukti pemisahan lapisan:** paket `domain/` **tidak meng-import satu pun kelas
Spring**. Berkas `Book.java` hanya mengimpor `ValidationException`. Konsekuensinya,
seluruh kelas entitas dapat dipakai ulang pada aplikasi desktop (Java Swing),
aplikasi konsol, atau framework lain tanpa perubahan.

### 3.2.3 Alur Permintaan dari Antarmuka ke Berkas Data

Sebagai contoh, ketika petugas menekan tombol "Catat Peminjaman":

```
BooksPage/LoansPage.jsx  →  lib/api.js (fetch POST /api/loans)
        ↓ HTTP JSON
LoanController.borrow()  →  menerima LoanRequest, memanggil manager
        ↓
LibraryManager.borrowBook()  →  validasi 5 tahap, membuat objek Loan
        ↓
Loan (constructor)  →  menghitung dueDate dari kategori anggota
        ↓
Book.decreaseStock(), Member.addActiveLoan()
        ↓
FileDataManager.saveData()  →  tulis perpustakaan.csv secara atomik
        ↓
DtoMapper.toLoan()  →  LoanResponse (JSON)  →  frontend menampilkan notifikasi
```

Pemisahan ini membuat setiap lapisan punya **satu alasan untuk berubah**:
perubahan aturan denda hanya menyentuh `domain/`, perubahan format berkas hanya
menyentuh `data/`, perubahan tampilan hanya menyentuh `frontend/`.

---
## 3.3 Implementasi Class dan Object

### 3.3.1 Daftar Kelas Inti

Instruksi menetapkan minimal **5 kelas yang saling berinteraksi**. Sistem ini
memiliki **9 kelas inti** ditambah kelas pendukung.

| No | Kelas | Jenis | Peran |
|---|---|---|---|
| 1 | `Book` | class | Merepresentasikan koleksi buku beserta stok |
| 2 | `Member` | **abstract class** | Kerangka umum anggota perpustakaan |
| 3 | `Student` | class | Anggota kategori Mahasiswa |
| 4 | `Lecturer` | class | Anggota kategori Dosen |
| 5 | `Loan` | class | Transaksi peminjaman dan pengembalian |
| 6 | `MemberType` | **enum** | Pembatas kategori anggota |
| 7 | `LibraryManager` | class | Pusat operasional dan validasi |
| 8 | `DataManager` | **interface** | Kontrak penyimpanan data |
| 9 | `FileDataManager` | class | Implementasi penyimpanan berbasis berkas |

Kelas pendukung: `LibrarySnapshot` (hasil muat data), `LibraryStats` (ringkasan
dasbor), 10 kelas DTO, 3 kelas exception, dan 5 controller.

### 3.3.2 Kelas `Book`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Book.java:11-17`

```java
public class Book {

    private String id;
    private String title;
    private String author;
    private String category;
    private int stock;
```

Kelas `Book` mendeklarasikan lima atribut dengan tipe yang sesuai domain:
`id` dan `title` sebagai `String`, `stock` sebagai `int`. Perhatikan bahwa
**seluruh atribut bersifat `private`** — ini titik masuk pembahasan
Encapsulation pada subbab 3.4.

Konstruktor menerima seluruh data yang dibutuhkan sekaligus, sehingga objek
`Book` tidak pernah berada dalam keadaan setengah jadi:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Book.java:19-25`

```java
    public Book(String id, String title, String author, String category, int stock) {
        setId(id);
        setTitle(title);
        setAuthor(author);
        setCategory(category);
        setStock(stock);
    }
```

Konstruktor tidak menyalin nilai mentah. Ia memanggil `setId`, `setTitle`,
`setAuthor`, `setCategory`, dan `setStock` yang masing-masing melakukan
validasi. Akibatnya aturan validasi hanya ditulis **satu kali** dan berlaku baik
saat objek dibuat maupun saat diubah kemudian.

### 3.3.3 Kelas `Loan` — Objek yang Menghitung Dirinya Sendiri

`Loan` adalah contoh terkuat bagaimana object tidak sekadar menjadi wadah data.
Konstruktornya **menghitung** tanggal jatuh tempo dari kategori anggotanya:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Loan.java:39-57`

```java
    public Loan(String id, Member member, Book book, LocalDate loanDate) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID transaksi wajib diisi");
        }
        if (member == null) {
            throw new ValidationException("Anggota transaksi wajib diisi");
        }
        if (book == null) {
            throw new ValidationException("Buku transaksi wajib diisi");
        }
        this.id = id.trim();
        this.member = member;
        this.book = book;
        this.loanDate = requireDate(loanDate, "Tanggal peminjaman");
        this.dueDate = this.loanDate.plusDays(member.getLoanPeriodDays());
        this.status = STATUS_BORROWED;
        this.fine = 0L;
        this.lateDays = 0;
    }
```

Baris 53 adalah inti desainnya:

```java
this.dueDate = this.loanDate.plusDays(member.getLoanPeriodDays());
```

Nilai `dueDate` **tidak pernah dikirim dari luar**. Ia dihitung dari
`member.getLoanPeriodDays()`, yang karena polymorphism bernilai 7 untuk
`Student` dan 14 untuk `Lecturer`. Konsekuensinya:

- mustahil membuat transaksi Mahasiswa dengan jatuh tempo 14 hari;
- frontend tidak perlu tahu aturan durasi pinjam;
- aturan hanya hidup di satu tempat, yaitu kelas kategorinya.

Baris 40–48 menunjukkan **constructor dengan parameter** sekaligus validasi
awal: objek menolak dibuat bila `id` kosong, `member` null, atau `book` null.

### 3.3.4 Interaksi Antar Objek

Objek-objek saling merujuk membentuk relasi yang sesuai Class Diagram:

```
LibraryManager
   ├── ArrayList<Book>    ──── mengelola ───→  Book
   ├── ArrayList<Member>  ──── mengelola ───→  Member ←─ Student
   │                                              └──── Lecturer
   ├── ArrayList<Loan>    ──── mencatat  ───→  Loan
   │                                              ├── merujuk → Book
   │                                              └── melakukan → Member
   └── DataManager        ──── menyimpan ───→  FileDataManager
```

`Loan` tidak menyimpan salinan data anggota; ia menyimpan **referensi objek**
`Member` dan `Book`. Karena itu ketika stok buku berubah, seluruh transaksi yang
merujuk buku tersebut langsung melihat nilai terbaru tanpa sinkronisasi manual.

---
## 3.4 Implementasi Encapsulation

Encapsulation berarti data tidak dapat diubah dari luar tanpa melewati aturan
yang ditetapkan pemilik data. Pada SIMPustaka ini diterapkan dalam tiga tingkat.

### 3.4.1 Tingkat 1 — Atribut `private`

Seluruh atribut `Book` bersifat `private` (subbab 3.3.2, baris 13–17). Tidak ada
kode di luar kelas `Book` yang dapat menulis `book.stock = -5`. Satu-satunya
jalan adalah method yang telah disediakan.

### 3.4.2 Tingkat 2 — Setter yang Memvalidasi

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Book.java:78-86`

```java
    }

    /** Mengubah jumlah stok secara keseluruhan (tidak boleh negatif). */
    public void setStock(int stock) {
        if (stock < 0) {
            throw new ValidationException("Stok buku tidak boleh negatif");
        }
        this.stock = stock;
    }
```

Setter ini bukan pembungkus kosong. Baris 79–81 menolak nilai negatif dan
melempar `ValidationException`. Jadi meskipun pemanggil adalah controller,
manager, atau nanti aplikasi desktop, aturan "stok tidak boleh negatif"
**tidak bisa dilewati**.

Perhatikan juga `getId()` tanpa pasangan `setId()` publik. ID buku sengaja
tidak dapat diubah setelah objek dibuat, karena ID adalah identitas yang
dirujuk transaksi. Setter privatnya hanya dipanggil dari konstruktor.

### 3.4.3 Tingkat 3 — Method Perilaku, Bukan Sekadar Getter/Setter

Bentuk encapsulation yang lebih tinggi adalah menyediakan **operasi bermakna**,
bukan hanya membuka-tutup field. Stok tidak diubah dengan `setStock(stock - 1)`
dari luar, melainkan melalui operasi yang punya makna bisnis:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Book.java:89-94`

```java
    public void decreaseStock() {
        if (stock <= 0) {
            throw new ValidationException("Stok buku \"" + title + "\" habis, buku tidak tersedia");
        }
        this.stock--;
    }
```

`decreaseStock()` memeriksa ketersediaan sebelum mengurangi. Pemanggil tidak
perlu tahu bahwa stok tidak boleh di bawah nol — objek yang menjaganya. Ini
membuat `LibraryManager.borrowBook()` cukup memanggil satu method, tanpa
menulis ulang pemeriksaan.

### 3.4.4 Kombinasi `private` dan `protected` pada `Member`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:20-26`

```java
public abstract class Member {

    protected final String id;
    protected String name;
    /** Nomor identitas keanggotaan: NIM untuk Mahasiswa, NIP untuk Dosen. */
    protected String identityNumber;
    private final Set<String> activeLoanIds = new LinkedHashSet<>();
```

Kelas ini memakai dua tingkat akses secara sengaja:

| Atribut | Akses | Alasan |
|---|---|---|
| `id` | `protected final` | Perlu dibaca kelas anak, tidak boleh berubah setelah dibuat |
| `name` | `protected` | Kelas anak boleh mengakses, perubahan tetap lewat `setName()` |
| `identityNumber` | `protected` | Sama seperti `name` |
| `activeLoanIds` | `private final` | **Tidak boleh** disentuh kelas anak; hanya lewat `addActiveLoan()` / `removeActiveLoan()` |

`activeLoanIds` adalah contoh encapsulation paling ketat: kelas turunan pun
tidak bisa menambah atau menghapus isinya secara langsung. Mereka harus memakai
method yang tersedia, sehingga kuota peminjaman tidak dapat dimanipulasi diam-diam
dari kelas anak.

---
## 3.5 Implementasi Inheritance

### 3.5.1 Hirarki Pewarisan

Instruksi menetapkan minimal satu hubungan pewarisan. Sistem ini memiliki
**dua**, keduanya dari satu kelas induk yang sama:

```
                ┌──────────────────────┐
                │  Member (abstract)   │
                │  id, name, identity  │
                │  activeLoanIds       │
                │  calculateFine()     │
                └──────────┬───────────┘
                           │ extends
              ┌────────────┴────────────┐
              │                         │
     ┌────────▼────────┐      ┌─────────▼────────┐
     │    Student      │      │    Lecturer      │
     │ kuota 3, 7 hari │      │ kuota 5, 14 hari │
     │ Rp1.000/hari    │      │ Rp2.000/hari     │
     └─────────────────┘      └──────────────────┘
```

### 3.5.2 Kelas Induk — Konstruktor dan Pewarisan ke Anak

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:28-35`

```java
    protected Member(String id, String name, String identityNumber) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID anggota wajib diisi");
        }
        this.id = id.trim();
        setName(name);
        setIdentityNumber(identityNumber);
    }
```

Konstruktor `Member` bersifat `protected`, bukan `public`. Ini disengaja:
`Member` adalah kelas abstrak, sehingga tidak boleh ada objek `Member` langsung.
Kata kunci `protected` membuat konstruktor hanya dapat dipanggil dari kelas
turunan melalui `super(...)`.

Perhatikan baris 33–34: konstruktor memanggil `setName()` dan
`setIdentityNumber()`, bukan menugaskan nilai mentah. Validasi tetap berjalan
walaupun objek dibuat lewat kelas anak.

### 3.5.3 Kelas Anak — `Student`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Student.java:1-39`

```java
package id.pens.simpustaka.domain;

/**
 * Anggota kategori Mahasiswa.
 *
 * <p>Menerapkan <b>Inheritance</b> dari {@link Member} dan <b>Polymorphism</b> melalui
 * Method Overriding pada aturan sirkulasi: kuota 3 buku, durasi pinjam 7 hari,
 * denda Rp1.000 per hari keterlambatan.</p>
 */
public class Student extends Member {

    public static final int LOAN_QUOTA = 3;
    public static final int LOAN_PERIOD_DAYS = 7;
    public static final long FINE_RATE_PER_DAY = 1_000L;

    public Student(String id, String name, String nim) {
        super(id, name, nim);
    }

    @Override
    public MemberType getType() {
        return MemberType.STUDENT;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
}
```

Perhatikan tiga hal yang **tidak** ditulis ulang di kelas ini:

1. Atribut `id`, `name`, `identityNumber`, `activeLoanIds` — diwarisi dari `Member`.
2. Method `calculateFine()`, `addActiveLoan()`, `removeActiveLoan()`,
   `getActiveLoanCount()`, `getRemainingQuota()` — diwarisi utuh.
3. Validasi nama dan identitas — dijalankan oleh konstruktor induk lewat
   `super(id, name, nim)` pada baris 15.

Yang ditulis hanya yang memang **berbeda**: tiga konstanta dan empat method
override. Inilah manfaat inheritance — kode umum ditulis sekali.

### 3.5.4 Kelas Anak — `Lecturer`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Lecturer.java:1-39`

```java
package id.pens.simpustaka.domain;

/**
 * Anggota kategori Dosen.
 *
 * <p>Menerapkan <b>Inheritance</b> dari {@link Member} dan <b>Polymorphism</b> melalui
 * Method Overriding pada aturan sirkulasi: kuota 5 buku, durasi pinjam 14 hari,
 * denda Rp2.000 per hari keterlambatan.</p>
 */
public class Lecturer extends Member {

    public static final int LOAN_QUOTA = 5;
    public static final int LOAN_PERIOD_DAYS = 14;
    public static final long FINE_RATE_PER_DAY = 2_000L;

    public Lecturer(String id, String name, String nip) {
        super(id, name, nip);
    }

    @Override
    public MemberType getType() {
        return MemberType.LECTURER;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
}
```

Bentuk `Lecturer` identik dengan `Student`; yang berbeda hanya nilai konstantanya.
Keduanya sama-sama 39 baris. Ini menunjukkan bahwa struktur pewarisan bekerja
konsisten: menambah kategori baru berarti menyalin pola yang sudah ada dan
mengubah tiga angka, bukan menulis ulang seluruh logika anggota.

### 3.5.5 Rekapitulasi: Diwarisi versus Ditimpa

| Anggota kelas | `Member` | `Student` | `Lecturer` |
|---|---|---|---|
| `id`, `name`, `identityNumber` | didefinisikan | diwarisi | diwarisi |
| `activeLoanIds` | didefinisikan | diwarisi | diwarisi |
| Konstruktor | didefinisikan (`protected`) | memanggil `super` | memanggil `super` |
| `getType()` | **abstrak** | override → `STUDENT` | override → `LECTURER` |
| `getLoanQuota()` | **abstrak** | override → `3` | override → `5` |
| `getLoanPeriodDays()` | **abstrak** | override → `7` | override → `14` |
| `getFineRatePerDay()` | **abstrak** | override → `1.000` | override → `2.000` |
| `calculateFine()` | konkret | diwarisi | diwarisi |
| `addActiveLoan()` | konkret | diwarisi | diwarisi |

---
## 3.6 Implementasi Polymorphism

### 3.6.1 Kontrak di Kelas Induk

Polymorphism dimulai dari kontrak: kelas induk menyatakan **apa** yang harus
bisa dilakukan anggota, tanpa menentukan **bagaimana**.

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:63-77`

```java
    // ---------------------------------------------------------------------
    // Method abstrak — aturan sirkulasi berbeda per kategori (Polymorphism)
    // ---------------------------------------------------------------------

    /** Kode kategori anggota yang disimpan pada berkas data (STUDENT / LECTURER). */
    public abstract MemberType getType();

    /** Kuota maksimal buku yang boleh dipinjam bersamaan. */
    public abstract int getLoanQuota();

    /** Durasi peminjaman dalam hari, dipakai untuk menghitung jatuh tempo (FR-05). */
    public abstract int getLoanPeriodDays();

    /** Tarif denda keterlambatan per hari (FR-07). */
    public abstract long getFineRatePerDay();
```

Empat method di atas tidak memiliki isi (`;` bukan `{ }`). Setiap kelas turunan
**wajib** mengimplementasikannya. Kompiler Java akan menolak kompilasi bila ada
kelas turunan yang melewatkan salah satunya.

### 3.6.2 Method Overriding di Kelas Turunan

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Student.java:20-38`

```java
    @Override
    public MemberType getType() {
        return MemberType.STUDENT;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
```

Anotasi `@Override` bukan hiasan. Ia memerintahkan kompiler memeriksa bahwa
method yang ditulis benar-benar menimpa method induk. Bila nama atau tanda
tangannya salah ketik, kompilasi gagal — kesalahan tertangkap sebelum program
dijalankan.

`Lecturer.java` memiliki bentuk yang persis sama dengan nilai berbeda
(subbab 3.5.4). Perbandingan langsung keduanya:

| Method | `Student` mengembalikan | `Lecturer` mengembalikan |
|---|---|---|
| `getType()` | `MemberType.STUDENT` | `MemberType.LECTURER` |
| `getLoanQuota()` | `3` | `5` |
| `getLoanPeriodDays()` | `7` | `14` |
| `getFineRatePerDay()` | `1_000L` | `2_000L` |

### 3.6.3 Bukti Polymorphism — Pemanggil Tidak Perlu Tahu Tipe Objek

Inilah bagian yang membedakan polymorphism sesungguhnya dari sekadar pewarisan.
Pada `LibraryManager.borrowBook()`, pemeriksaan kuota ditulis **satu kali** dan
bekerja untuk kedua kategori:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/manager/LibraryManager.java:300-304`

```java
        if (member.getActiveLoanCount() >= member.getLoanQuota()) {
            throw new ValidationException("Kuota peminjaman " + member.getCategoryLabel() + " tercapai (maksimal "
                    + member.getLoanQuota() + " buku). Anggota " + member.getName()
                    + " masih meminjam " + member.getActiveLoanCount() + " buku");
        }
```

Perhatikan yang **tidak ada** di baris tersebut: tidak ada `if (member instanceof
Student)`, tidak ada `switch (member.getType())`, tidak ada tabel tarif. Variabel
`member` bertipe `Member` (kelas abstrak), dan pemanggilan `getLoanQuota()`
otomatis mengarah ke implementasi yang benar bergantung objek sebenarnya.

Bila petugas meminjamkan kepada Mahasiswa, pesan galatnya berbunyi
"Kuota peminjaman **Mahasiswa** tercapai (maksimal **3** buku)". Untuk Dosen
menjadi "Kuota peminjaman **Dosen** tercapai (maksimal **5** buku)" — dari
**satu baris kode yang sama**.

### 3.6.4 Perbandingan: Dengan dan Tanpa Polymorphism

| Aspek | Tanpa polymorphism | Dengan polymorphism (dipakai) |
|---|---|---|
| Cek kuota | `if (member instanceof Student) return 3; else return 5;` | `member.getLoanQuota()` |
| Hitung denda | Percabangan tipe di setiap tempat denda dihitung | `member.calculateFine(hari)` |
| Tambah kategori baru | Mengubah **semua** percabangan di seluruh program | Membuat satu kelas baru |
| Risiko lupa | Tinggi — satu percabangan terlewat = bug senyap | Nol — kompiler menolak kelas yang tidak lengkap |

### 3.6.5 Method Konkret yang Ikut Berpolimorfisme

`calculateFine()` didefinisikan **sekali** di kelas induk, tetapi hasilnya
berbeda karena memanggil method abstrak di dalamnya:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:113-118`

```java
    public long calculateFine(int lateDays) {
        if (lateDays <= 0) {
            return 0L;
        }
        return getFineRatePerDay() * lateDays;
    }
```

Baris 117 memanggil `getFineRatePerDay()` — method abstrak. Ketika `calculateFine()`
dijalankan pada objek `Student`, pemanggilan itu mengarah ke `Student.getFineRatePerDay()`
(Rp1.000). Pada objek `Lecturer` mengarah ke Rp2.000.

Pola ini disebut **Template Method**: kerangka algoritma (kalikan tarif dengan
jumlah hari) ditulis di induk, sedangkan satu langkah yang bervariasi diserahkan
ke kelas anak. Hasilnya, rumus denda hanya ada di satu tempat sehingga tidak
mungkin berbeda antar kategori.

---
## 3.7 Implementasi Abstraction

Instruksi menetapkan minimal satu abstract class **atau** interface. Sistem ini
memakai **keduanya**, untuk dua kebutuhan yang berbeda.

### 3.7.1 Abstract Class — `Member`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:20-26`

```java
public abstract class Member {

    protected final String id;
    protected String name;
    /** Nomor identitas keanggotaan: NIM untuk Mahasiswa, NIP untuk Dosen. */
    protected String identityNumber;
    private final Set<String> activeLoanIds = new LinkedHashSet<>();
```

`Member` adalah abstract class karena dua alasan:

1. **Tidak boleh ada anggota tanpa kategori.** Di perpustakaan ini, setiap
   anggota pasti Mahasiswa atau Dosen. Membuat objek `Member` langsung berarti
   anggota tanpa aturan sirkulasi — keadaan yang tidak masuk akal.
2. **Perlu berbagi state dan kode.** `Member` menyimpan `id`, `name`,
   `identityNumber`, dan `activeLoanIds`, serta menyediakan method konkret
   `calculateFine()`. Interface tidak dapat menyimpan field instance.

Kata kunci `abstract` pada deklarasi kelas membuat `new Member(...)` menjadi
galat kompilasi.

### 3.7.2 Interface — `DataManager`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/data/DataManager.java:1-24`

```java
package id.pens.simpustaka.data;

import id.pens.simpustaka.domain.Book;
import id.pens.simpustaka.domain.Loan;
import id.pens.simpustaka.domain.Member;

import java.util.List;

/**
 * Kontrak penyimpanan dan pembacaan data permanen (FR-09 dan FR-10).
 *
 * <p>Merupakan bentuk <b>Abstraction</b> pada lapisan penyimpanan: kelas
 * {@link id.pens.simpustaka.manager.LibraryManager} hanya bergantung pada interface
 * ini, sehingga mekanisme penyimpanan (File Handling maupun database lokal) dapat
 * diganti tanpa mengubah logika bisnis.</p>
 */
public interface DataManager {

    /** Menyimpan seluruh data buku, anggota, dan transaksi secara permanen. */
    void saveData(List<Book> books, List<Member> members, List<Loan> loans);

    /** Membaca kembali data yang tersimpan; mengembalikan data kosong bila belum ada berkas. */
    LibrarySnapshot loadData();
}
```

Interface ini hanya berisi **janji**, tanpa implementasi dan tanpa state. Ia
mendefinisikan bahwa apa pun yang mengaku sebagai penyimpan data harus bisa
melakukan dua hal: menyimpan dan memuat.

Manfaatnya terlihat pada `LibraryManager`, yang hanya bergantung pada tipe
`DataManager`:

```java
public LibraryManager(DataManager dataManager) {
    this.dataManager = dataManager;
}
```

`LibraryManager` tidak tahu — dan tidak perlu tahu — apakah data disimpan ke
berkas teks, database MySQL, atau layanan awan. Inilah **Dependency Inversion**:
modul kebijakan (logika bisnis) tidak bergantung pada modul detail (cara
menyimpan), melainkan pada abstraksi.

### 3.7.3 Kelas yang Mengimplementasikan Interface

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/data/FileDataManager.java:38-46`

```java
public class FileDataManager implements DataManager {

    private static final String SEP = ";";
    private static final String HEADER_BOOK = "[BOOK]";
    private static final String HEADER_MEMBER = "[MEMBER]";
    private static final String HEADER_LOAN = "[LOAN]";

    private final Path dataDirectory;
    private final String fileName;
```

Baris 38 menyatakan `implements DataManager`. Kompiler memaksa kelas ini
menyediakan `saveData()` dan `loadData()`; bila salah satu tidak ada, kompilasi
gagal.

Untuk mengganti penyimpanan ke database, cukup membuat kelas baru:

```java
public class DatabaseDataManager implements DataManager { ... }
```

lalu mengubah satu titik pendaftaran bean. `LibraryManager` dan seluruh kelas
domain **tidak perlu disentuh sama sekali**.

### 3.7.4 Mengapa Dua Bentuk Berbeda, Bukan Salah Satu Saja

| Aspek | Abstract class `Member` | Interface `DataManager` |
|---|---|---|
| Hubungan | *is-a* — `Student` **adalah** `Member` | *can-do* — `FileDataManager` **dapat** menyimpan data |
| State | Menyimpan field (`id`, `name`, `activeLoanIds`) | Tidak menyimpan apa pun |
| Kode konkret | Ada (`calculateFine()`) | Tidak ada |
| Pewarisan ganda | Tidak bisa (Java hanya satu induk) | Bisa banyak interface |
| Alasan dipilih | Butuh berbagi data dan perilaku | Butuh kontrak yang dapat dipenuhi banyak kelas |

Kesimpulan: abstract class dipakai ketika ada **warisan data**, interface dipakai
ketika yang dibutuhkan hanya **kesepakatan perilaku**.

---
## 3.8 Implementasi Exception Handling dan Collection

### 3.8.1 Hirarki Exception yang Dirancang Sendiri

Sistem tidak melempar `Exception` generik. Ada tiga jenis kesalahan yang
dibedakan karena **penanganannya berbeda**:

| Exception | Arti | Kode HTTP | Contoh pemicu |
|---|---|---|---|
| `ValidationException` | Input tidak valid atau aturan bisnis dilanggar | 400 | Stok negatif, kuota penuh, ID duplikat |
| `NotFoundException` | Data yang diminta tidak ada | 404 | `GET /api/books/TIDAK-ADA` |
| `DataAccessException` | Gagal baca/tulis berkas, berkas rusak | 500 | Berkas data tidak dapat ditulis |

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/exception/ValidationException.java:1-18`

```java
package id.pens.simpustaka.exception;

/**
 * Exception untuk kesalahan validasi input pengguna (FR-11).
 *
 * <p>Dilempar ketika data yang dimasukkan tidak memenuhi aturan bisnis, misalnya
 * field kosong, duplikasi ID, stok habis, atau kuota peminjaman terlampaui.</p>
 */
public class ValidationException extends RuntimeException {

    public ValidationException(String message) {
        super(message);
    }

    public ValidationException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

Ketiganya mewarisi `RuntimeException`, artinya **unchecked exception**. Alasannya:
penanganan dipusatkan pada satu titik (`ApiExceptionHandler`), sehingga memaksa
setiap method menulis `throws` hanya menambah kode tanpa menambah keamanan.

### 3.8.2 Blok `try-catch` pada Operasi Berkas

Titik paling rawan dalam sistem adalah penulisan berkas. Kegagalan di sini harus
ditangkap agar aplikasi tidak berhenti mendadak:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/data/FileDataManager.java:97-108`

```java
        Path target = getDataFile();
        Path temp = target.resolveSibling(fileName + ".tmp");
        try {
            Files.createDirectories(dataDirectory);
            Files.writeString(temp, out.toString(), StandardCharsets.UTF_8);
            Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new DataAccessException("Gagal menyimpan data ke " + target.toAbsolutePath(), e);
        } catch (UncheckedIOException e) {
            throw new DataAccessException("Gagal menyimpan data ke " + target.toAbsolutePath(), e.getCause());
        }
    }
```

Tiga hal penting pada blok di atas:

1. **Baris 98** — data ditulis ke berkas sementara `perpustakaan.csv.tmp` lebih
   dulu, bukan langsung ke berkas asli.
2. **Baris 102** — `Files.move(..., REPLACE_EXISTING)` baru mengganti berkas asli
   setelah penulisan sementara selesai. Bila proses mati di tengah penulisan,
   berkas lama tetap utuh. Teknik ini disebut **atomic write**.
3. **Baris 103–107** — dua jenis `IOException` ditangkap dan diterjemahkan
   menjadi `DataAccessException`, dengan exception asli disimpan sebagai `cause`
   (parameter kedua) agar informasi teknis tidak hilang.

### 3.8.3 Penanganan Terpusat

Daripada menulis `try-catch` di setiap controller, kesalahan ditangani di satu
kelas dengan anotasi `@RestControllerAdvice`:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/web/ApiExceptionHandler.java:28-45`

```java
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(ValidationException e) {
        return body(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", e.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(NotFoundException e) {
        return body(HttpStatus.NOT_FOUND, "NOT_FOUND", e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleBeanValidation(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
```

Setiap `@ExceptionHandler` memetakan satu jenis exception ke satu status HTTP
dan satu kode kesalahan. Frontend menerima bentuk yang selalu sama:

```json
{
  "timestamp": "2026-11-15T12:40:54.557Z",
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "Kuota peminjaman Mahasiswa tercapai (maksimal 3 buku)"
}
```

Karena `message` ditulis dalam bahasa Indonesia dan bersifat informatif, frontend
dapat menampilkannya langsung kepada petugas tanpa penerjemahan tambahan.

### 3.8.4 Collection Framework — `ArrayList`

Instruksi mewajibkan penggunaan Collection Framework. Sistem menyimpan seluruh
data pada tiga `ArrayList`:

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/manager/LibraryManager.java:43-45`

```java
    private final ArrayList<Book> books = new ArrayList<>();
    private final ArrayList<Member> members = new ArrayList<>();
    private final ArrayList<Loan> loans = new ArrayList<>();
```

`ArrayList` dipilih karena operasi terbanyak adalah **membaca** (menampilkan
daftar, mencari) dan **menambah di akhir**, sementara penghapusan di tengah
jarang terjadi. Untuk pola akses seperti itu, `ArrayList` memberikan akses
indeks O(1) dan iterasi yang cepat dengan memori lebih hemat dibanding `LinkedList`.

Perbandingan pertimbangan pemilihan:

| Struktur | Akses indeks | Sisip/hapus tengah | Urutan terjaga | Dipakai? |
|---|---|---|---|---|
| `ArrayList` | O(1) | O(n) | Ya | **Ya** |
| `LinkedList` | O(n) | O(1) | Ya | Tidak — akses lambat, memori lebih besar |
| `HashMap` | O(1) by key | O(1) | Tidak | Tidak — urutan tidak terjaga |

### 3.8.5 Pemanfaatan Collection untuk Pencarian

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/manager/LibraryManager.java:213-228`

```java
    public synchronized List<Book> searchBooks(String keyword) {
        String needle = normalize(keyword);
        if (needle.isEmpty()) {
            return getBooks();
        }
        List<Book> result = new ArrayList<>();
        for (Book book : books) {
            if (contains(book.getId(), needle)
                    || contains(book.getTitle(), needle)
                    || contains(book.getAuthor(), needle)
                    || contains(book.getCategory(), needle)) {
                result.add(book);
            }
        }
        return result;
    }
```

Method ini menunjukkan tiga hal:

1. **Iterasi `for-each`** atas `ArrayList` (baris 219) — bentuk idiomatik Java
   untuk menjelajah koleksi.
2. **Penanganan kata kunci kosong** (baris 215–217) — bila petugas mengosongkan
   kotak pencarian, seluruh data dikembalikan, bukan hasil kosong.
3. **Pencocokan multi-field** — pencarian mencakup ID, judul, penulis, dan
   kategori sekaligus, sehingga petugas tidak perlu memilih kolom lebih dulu.

Hasil ditampung pada `ArrayList` baru (baris 218) sehingga koleksi asli tidak
berubah saat pencarian dilakukan.

### 3.8.6 Pemanfaatan Collection untuk Pengurutan

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/manager/LibraryManager.java:269-274`

```java
    public synchronized List<Loan> getLoanHistory() {
        List<Loan> history = new ArrayList<>(loans);
        history.sort(Comparator.comparing(Loan::getLoanDate).reversed()
                .thenComparing(Loan::getId, Comparator.reverseOrder()));
        return history;
    }
```

Baris 270 menyalin koleksi lebih dulu (`new ArrayList<>(loans)`) sebelum
mengurutkan. Ini penting: mengurutkan koleksi asli akan mengubah urutan data
internal, padahal riwayat hanya perlu ditampilkan terurut. Salinan melindungi
keadaan asli.

Baris 271–272 memakai `Comparator` berantai: urutkan berdasarkan tanggal pinjam
menurun (terbaru di atas), dan bila tanggalnya sama, urutkan berdasarkan ID
menurun sebagai penentu kedua. Tanpa penentu kedua, urutan antar-transaksi
pada hari yang sama tidak stabil.

---
## 3.9 Rekapitulasi Penerapan Konsep OOP

| No | Konsep | Ketentuan instruksi | Implementasi | Lokasi bukti |
|---|---|---|---|---|
| 1 | Class dan Object | Min. 5 class berinteraksi | 9 kelas inti | `domain/`, `data/`, `manager/` |
| 2 | Constructor | Dengan parameter | 4 konstruktor berparameter | `Book.java:19`, `Loan.java:39`, `Member.java:28` |
| 3 | Encapsulation | Atribut private + getter/setter | Semua field `private`/`protected`, setter tervalidasi | `Book.java:11-17`, `Book.java:78-86` |
| 4 | Inheritance | Min. 1 pewarisan | 2 pewarisan dari `Member` | `Student.java:10`, `Lecturer.java:10` |
| 5 | Polymorphism | Overriding / interface polimorfik | 8 `@Override` + pemanggilan tanpa cek tipe | `Member.java:63-77`, `Student.java:20-38`, `LibraryManager.java:300` |
| 6 | Abstraction | Min. 1 abstract class / interface | Keduanya | `Member.java:20`, `DataManager.java:17` |
| 7 | Exception Handling | try-catch + penanganan sesuai | 3 exception khusus, 6 blok `try`, handler terpusat | `FileDataManager.java:97-108`, `ApiExceptionHandler.java:28-45` |
| 8 | Collection | ArrayList / Collection Framework | 3 `ArrayList` + `Comparator` | `LibraryManager.java:43-45`, `:213-228`, `:269-274` |
| 9 | File Handling | Simpan & baca data | Tulis atomik + baca tervalidasi | `FileDataManager.java:60-108`, `:111-209` |

Seluruh sembilan konsep terpenuhi. Tidak ada konsep yang ditambahkan hanya untuk
memenuhi syarat tanpa fungsi nyata — setiap konsep menutup masalah yang muncul
dalam studi kasus perpustakaan.

---

## 3.10 Temuan Minor dan Catatan Implementasi

Bagian ini mencatat hal yang **belum ideal**, agar pembaca tidak menilai bab ini
sebagai klaim kesempurnaan.

| No | Temuan | Dampak | Rencana perbaikan |
|---|---|---|---|
| 1 | `LibraryManager` memakai `synchronized` untuk keamanan thread, tetapi bila aplikasi dijalankan lebih dari satu instans, penguncian antar-proses tidak berlaku | Aman untuk satu instans; tidak aman untuk klaster | Pindah ke database dengan transaksi |
| 2 | Seluruh data ditulis ulang setiap ada perubahan | Untuk 100 buku tidak terasa; untuk puluhan ribu akan lambat | Tulis inkremental atau gunakan database |
| 3 | Pencarian `searchBooks()` bersifat linear O(n) | Cukup untuk skala perpustakaan, melambat bila data sangat besar | Tambah indeks `Map<String, Book>` |
| 4 | Bila berkas data rusak, aplikasi berjalan dengan koleksi kosong | Data di memori hilang, meski berkas asli tetap ada | Tambah pencadangan otomatis sebelum menimpa |
| 5 | Kelas `Loan` menyimpan `lateDays` dan `fine` meski dapat dihitung ulang | Redundansi kecil, tetapi mempercepat pembacaan riwayat | Pertahankan; sudah divalidasi saat memuat berkas |

Catatan: temuan nomor 1–3 berada di luar batasan masalah yang ditetapkan
(penyimpanan lokal, satu petugas), sehingga tidak diimplementasikan pada versi ini.

---
## Lampiran A — Daftar Berkas Program

### A.1 Berkas Backend (Java)

Total **30 berkas**, 1.891 baris kode.

| Berkas | Baris | Peran |
|---|---|---|
| `SIMPustakaApplication.java` | 42 | Titik masuk aplikasi; memuat data tersimpan saat aplikasi siap |
| `data/DataManager.java` | 24 | Interface kontrak penyimpanan data |
| `data/FileDataManager.java` | 251 | Implementasi penyimpanan berbasis berkas teks |
| `data/LibrarySnapshot.java` | 47 | Wadah immutable hasil pembacaan berkas |
| `domain/Book.java` | 115 | Entitas buku: id, judul, penulis, kategori, stok |
| `domain/Lecturer.java` | 39 | Anggota Dosen: kuota 5, 14 hari, Rp2.000/hari |
| `domain/Loan.java` | 167 | Transaksi peminjaman; menghitung jatuh tempo dan denda |
| `domain/Member.java` | 129 | Abstract class anggota; kontrak aturan sirkulasi |
| `domain/MemberType.java` | 45 | Enum kategori anggota (STUDENT, LECTURER) |
| `domain/Student.java` | 39 | Anggota Mahasiswa: kuota 3, 7 hari, Rp1.000/hari |
| `dto/BookRequest.java` | 30 | DTO permintaan tambah/ubah buku + anotasi validasi |
| `dto/BookResponse.java` | 11 | DTO respons data buku |
| `dto/DtoMapper.java` | 64 | Pemetaan objek domain ke DTO respons |
| `dto/LoanRequest.java` | 18 | DTO permintaan pencatatan peminjaman |
| `dto/LoanResponse.java` | 22 | DTO respons data transaksi |
| `dto/MemberRequest.java` | 25 | DTO permintaan tambah/ubah anggota |
| `dto/MemberResponse.java` | 17 | DTO respons data anggota + aturan kategorinya |
| `dto/MemberRuleResponse.java` | 12 | DTO aturan sirkulasi per kategori |
| `dto/ReturnRequest.java` | 10 | DTO permintaan pencatatan pengembalian |
| `dto/StatsResponse.java` | 19 | DTO ringkasan statistik |
| `exception/DataAccessException.java` | 19 | Exception kegagalan penyimpanan/pembacaan |
| `exception/NotFoundException.java` | 9 | Exception data tidak ditemukan |
| `exception/ValidationException.java` | 18 | Exception input tidak valid / aturan dilanggar |
| `manager/LibraryManager.java` | 396 | Logika bisnis, validasi, dan koleksi ArrayList |
| `manager/LibraryStats.java` | 12 | Record ringkasan statistik dasbor |
| `web/ApiExceptionHandler.java` | 80 | Penanganan kesalahan terpusat (@RestControllerAdvice) |
| `web/BookController.java` | 64 | Endpoint REST data buku |
| `web/DashboardController.java` | 24 | Endpoint REST statistik dasbor |
| `web/LoanController.java` | 65 | Endpoint REST transaksi peminjaman/pengembalian |
| `web/MemberController.java` | 78 | Endpoint REST data anggota |

### A.2 Berkas Frontend

Total **19 berkas JSX** dan **4 berkas JS**.

| Berkas | Peran |
|---|---|
| `src/main.jsx` | Titik masuk React, memasang router |
| `src/App.jsx` | Kerangka aplikasi: sidebar, topbar, routing |
| `src/styles.css` | Sistem desain (token warna, tipografi, animasi) |
| `src/lib/api.js` | Seluruh pemanggilan HTTP ke backend + kelas `ApiError` |
| `src/lib/format.js` | Format tanggal Indonesia dan Rupiah |
| `src/lib/sort.js` | Hook `useSortable` untuk pengurutan tabel |
| `src/lib/hooks.js` | `useCountUp` (animasi angka), `useDeferredLoading` |
| `src/components/Select.jsx` | Combobox kustom dengan pencarian dan navigasi keyboard |
| `src/components/SearchCommand.jsx` | Pencarian global pada topbar |
| `src/components/SortHeader.jsx` | Sel kepala tabel yang dapat diurutkan |
| `src/components/BookCard.jsx` | Kartu buku untuk tampilan galeri |
| `src/components/ViewToggle.jsx` | Tombol beralih tabel/galeri |
| `src/components/Skeleton.jsx` | Placeholder saat data dimuat |
| `src/components/StatusBadge.jsx` | Label status transaksi |
| `src/components/Alert.jsx` | Kotak pesan sukses/galat |
| `src/components/PageHeader.jsx` | Judul dan deskripsi halaman |
| `src/components/Icons.jsx` | Kumpulan ikon SVG |
| `src/pages/DashboardPage.jsx` | Ringkasan statistik |
| `src/pages/BooksPage.jsx` | Pengelolaan data buku (tabel + galeri) |
| `src/pages/MembersPage.jsx` | Pengelolaan data anggota |
| `src/pages/SearchPage.jsx` | Pencarian data buku dan anggota |
| `src/pages/LoansPage.jsx` | Transaksi peminjaman |
| `src/pages/ReturnsPage.jsx` | Transaksi pengembalian |
| `src/pages/HistoryPage.jsx` | Riwayat transaksi |

### A.3 Berkas Konfigurasi dan Data

| Berkas | Peran |
|---|---|
| `backend/pom.xml` | Konfigurasi Maven dan dependensi |
| `backend/src/main/resources/application.yml` | Port server dan lokasi berkas data |
| `backend/mvnw`, `backend/mvnw.cmd` | Maven Wrapper |
| `backend/data/perpustakaan.csv` | Berkas data permanen (dibuat otomatis) |
| `frontend/package.json` | Dependensi dan skrip npm |
| `frontend/vite.config.js` | Port dev server dan proxy `/api` |
| `backend/src/test/java/.../LibraryManagerTest.java` | 18 unit test aturan bisnis |

---

## Lampiran B — Kode Sumber Lengkap Kelas Inti

Lampiran ini memuat kode utuh kelas-kelas yang menjadi inti penerapan OOP,
sehingga bab ini dapat dibaca tanpa membuka repositori.

### B.1 `Book.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Book.java:1-115`

```java
package id.pens.simpustaka.domain;

import id.pens.simpustaka.exception.ValidationException;

/**
 * Kelas Book merepresentasikan koleksi buku perpustakaan.
 *
 * <p>Menerapkan Encapsulation: seluruh atribut bersifat private dan hanya dapat
 * diakses/diubah melalui getter, setter, serta method stok yang tervalidasi.</p>
 */
public class Book {

    private String id;
    private String title;
    private String author;
    private String category;
    private int stock;

    public Book(String id, String title, String author, String category, int stock) {
        setId(id);
        setTitle(title);
        setAuthor(author);
        setCategory(category);
        setStock(stock);
    }

    public Book(Book other) {
        this(other.id, other.title, other.author, other.category, other.stock);
    }

    public String getId() {
        return id;
    }

    /** ID buku tidak dapat diubah setelah dibuat; perubahan data lain melalui setter. */
    private void setId(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID buku wajib diisi");
        }
        this.id = id.trim();
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new ValidationException("Judul buku wajib diisi");
        }
        this.title = title.trim();
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        if (author == null || author.isBlank()) {
            throw new ValidationException("Penulis buku wajib diisi");
        }
        this.author = author.trim();
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        if (category == null || category.isBlank()) {
            throw new ValidationException("Kategori buku wajib diisi");
        }
        this.category = category.trim();
    }

    public int getStock() {
        return stock;
    }

    /** Mengubah jumlah stok secara keseluruhan (tidak boleh negatif). */
    public void setStock(int stock) {
        if (stock < 0) {
            throw new ValidationException("Stok buku tidak boleh negatif");
        }
        this.stock = stock;
    }

    /** Mengurangi stok sebanyak satu saat buku dipinjam. */
    public void decreaseStock() {
        if (stock <= 0) {
            throw new ValidationException("Stok buku \"" + title + "\" habis, buku tidak tersedia");
        }
        this.stock--;
    }

    /** Menambah stok sebanyak satu saat buku dikembalikan. */
    public void increaseStock() {
        this.stock++;
    }

    /** Ketersediaan buku untuk ditampilkan pada daftar katalog (FR-01). */
    public boolean isAvailable() {
        return stock > 0;
    }

    public String stockLabel() {
        return isAvailable() ? "Tersedia" : "Habis";
    }

    @Override
    public String toString() {
        return "Book{id='" + id + "', title='" + title + "', author='" + author
                + "', category='" + category + "', stock=" + stock + '}';
    }
}
```

### B.2 `Member.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Member.java:1-129`

```java
package id.pens.simpustaka.domain;

import id.pens.simpustaka.exception.ValidationException;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Kelas abstrak Member — induk dari seluruh kategori anggota perpustakaan.
 *
 * <p>Menerapkan <b>Abstraction</b> melalui method abstrak {@link #getLoanQuota()},
 * {@link #getLoanPeriodDays()}, dan {@link #getFineRatePerDay()} yang wajib
 * diimplementasikan oleh setiap kategori anggota. Menerapkan <b>Encapsulation</b>
 * dengan atribut private/protected dan akses melalui getter/setter tervalidasi.</p>
 *
 * <p>Kategori anggota bersifat tetap sesuai batasan masalah: hanya Student (Mahasiswa)
 * dan Lecturer (Dosen).</p>
 */
public abstract class Member {

    protected final String id;
    protected String name;
    /** Nomor identitas keanggotaan: NIM untuk Mahasiswa, NIP untuk Dosen. */
    protected String identityNumber;
    private final Set<String> activeLoanIds = new LinkedHashSet<>();

    protected Member(String id, String name, String identityNumber) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID anggota wajib diisi");
        }
        this.id = id.trim();
        setName(name);
        setIdentityNumber(identityNumber);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new ValidationException("Nama anggota wajib diisi");
        }
        this.name = name.trim();
    }

    public String getIdentityNumber() {
        return identityNumber;
    }

    public void setIdentityNumber(String identityNumber) {
        if (identityNumber == null || identityNumber.isBlank()) {
            throw new ValidationException("Nomor identitas anggota wajib diisi");
        }
        this.identityNumber = identityNumber.trim();
    }

    // ---------------------------------------------------------------------
    // Method abstrak — aturan sirkulasi berbeda per kategori (Polymorphism)
    // ---------------------------------------------------------------------

    /** Kode kategori anggota yang disimpan pada berkas data (STUDENT / LECTURER). */
    public abstract MemberType getType();

    /** Kuota maksimal buku yang boleh dipinjam bersamaan. */
    public abstract int getLoanQuota();

    /** Durasi peminjaman dalam hari, dipakai untuk menghitung jatuh tempo (FR-05). */
    public abstract int getLoanPeriodDays();

    /** Tarif denda keterlambatan per hari (FR-07). */
    public abstract long getFineRatePerDay();

    // ---------------------------------------------------------------------
    // Perilaku umum anggota
    // ---------------------------------------------------------------------

    /** Jumlah buku yang sedang dipinjam dan belum dikembalikan. */
    public int getActiveLoanCount() {
        return activeLoanIds.size();
    }

    public Set<String> getActiveLoanIds() {
        return Collections.unmodifiableSet(activeLoanIds);
    }

    public void addActiveLoan(String loanId) {
        if (loanId == null || loanId.isBlank()) {
            throw new ValidationException("ID transaksi wajib diisi");
        }
        activeLoanIds.add(loanId);
    }

    public void removeActiveLoan(String loanId) {
        activeLoanIds.remove(loanId);
    }

    public int getRemainingQuota() {
        return Math.max(0, getLoanQuota() - getActiveLoanCount());
    }

    /**
     * Menghitung denda keterlambatan berdasarkan tarif kategori anggota.
     *
     * @param lateDays jumlah hari keterlambatan (0 bila tidak terlambat)
     * @return total denda rupiah
     */
    public long calculateFine(int lateDays) {
        if (lateDays <= 0) {
            return 0L;
        }
        return getFineRatePerDay() * lateDays;
    }

    /** Label kategori untuk ditampilkan pada antarmuka pengguna. */
    public String getCategoryLabel() {
        return getType().getLabel();
    }

    @Override
    public String toString() {
        return "Member{id='" + id + "', name='" + name + "', type=" + getType() + '}';
    }
}
```

### B.3 `Student.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Student.java:1-39`

```java
package id.pens.simpustaka.domain;

/**
 * Anggota kategori Mahasiswa.
 *
 * <p>Menerapkan <b>Inheritance</b> dari {@link Member} dan <b>Polymorphism</b> melalui
 * Method Overriding pada aturan sirkulasi: kuota 3 buku, durasi pinjam 7 hari,
 * denda Rp1.000 per hari keterlambatan.</p>
 */
public class Student extends Member {

    public static final int LOAN_QUOTA = 3;
    public static final int LOAN_PERIOD_DAYS = 7;
    public static final long FINE_RATE_PER_DAY = 1_000L;

    public Student(String id, String name, String nim) {
        super(id, name, nim);
    }

    @Override
    public MemberType getType() {
        return MemberType.STUDENT;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
}
```

### B.4 `Lecturer.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Lecturer.java:1-39`

```java
package id.pens.simpustaka.domain;

/**
 * Anggota kategori Dosen.
 *
 * <p>Menerapkan <b>Inheritance</b> dari {@link Member} dan <b>Polymorphism</b> melalui
 * Method Overriding pada aturan sirkulasi: kuota 5 buku, durasi pinjam 14 hari,
 * denda Rp2.000 per hari keterlambatan.</p>
 */
public class Lecturer extends Member {

    public static final int LOAN_QUOTA = 5;
    public static final int LOAN_PERIOD_DAYS = 14;
    public static final long FINE_RATE_PER_DAY = 2_000L;

    public Lecturer(String id, String name, String nip) {
        super(id, name, nip);
    }

    @Override
    public MemberType getType() {
        return MemberType.LECTURER;
    }

    @Override
    public int getLoanQuota() {
        return LOAN_QUOTA;
    }

    @Override
    public int getLoanPeriodDays() {
        return LOAN_PERIOD_DAYS;
    }

    @Override
    public long getFineRatePerDay() {
        return FINE_RATE_PER_DAY;
    }
}
```

### B.5 `Loan.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/domain/Loan.java:1-167`

```java
package id.pens.simpustaka.domain;

import id.pens.simpustaka.exception.ValidationException;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Kelas Loan merepresentasikan transaksi peminjaman buku.
 *
 * <p>Menyimpan ID transaksi, data anggota, data buku, tanggal peminjaman,
 * tanggal jatuh tempo, tanggal pengembalian aktual, denda, serta status
 * pengembalian. Tanggal jatuh tempo ditentukan otomatis dari kategori anggota
 * (FR-05) dan denda dihitung otomatis saat pengembalian (FR-07).</p>
 *
 * <p>Nilai jatuh tempo serta tarif denda diambil dari objek {@link Member},
 * sehingga perilaku berbeda antara Student dan Lecturer terjadi secara
 * dinamis melalui Polymorphism.</p>
 */
public class Loan {

    public static final String STATUS_BORROWED = "BORROWED";
    public static final String STATUS_RETURNED = "RETURNED";

    private final String id;
    private final Member member;
    private final Book book;
    private final LocalDate loanDate;
    private final LocalDate dueDate;
    private LocalDate returnDate;
    private long fine;
    private int lateDays;
    private String status;

    /**
     * Membuat transaksi peminjaman baru. Tanggal jatuh tempo dihitung otomatis
     * sebesar durasi peminjaman kategori anggota.
     */
    public Loan(String id, Member member, Book book, LocalDate loanDate) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID transaksi wajib diisi");
        }
        if (member == null) {
            throw new ValidationException("Anggota transaksi wajib diisi");
        }
        if (book == null) {
            throw new ValidationException("Buku transaksi wajib diisi");
        }
        this.id = id.trim();
        this.member = member;
        this.book = book;
        this.loanDate = requireDate(loanDate, "Tanggal peminjaman");
        this.dueDate = this.loanDate.plusDays(member.getLoanPeriodDays());
        this.status = STATUS_BORROWED;
        this.fine = 0L;
        this.lateDays = 0;
    }

    /** Konstruktor untuk memuat kembali transaksi yang sudah ada dari penyimpanan. */
    public Loan(String id, Member member, Book book, LocalDate loanDate, LocalDate returnDate,
                long fine, int lateDays, String status) {
        this(id, member, book, loanDate);
        if (returnDate != null) {
            if (returnDate.isBefore(this.loanDate)) {
                throw new ValidationException("Tanggal pengembalian tidak boleh sebelum tanggal peminjaman");
            }
            this.returnDate = returnDate;
        }
        this.fine = Math.max(0L, fine);
        this.lateDays = Math.max(0, lateDays);
        this.status = STATUS_RETURNED.equalsIgnoreCase(status) ? STATUS_RETURNED : STATUS_BORROWED;
    }

    private static LocalDate requireDate(LocalDate value, String label) {
        if (value == null) {
            throw new ValidationException(label + " wajib diisi");
        }
        return value;
    }

    public String getId() {
        return id;
    }

    public Member getMember() {
        return member;
    }

    public Book getBook() {
        return book;
    }

    public LocalDate getLoanDate() {
        return loanDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public LocalDate getReturnDate() {
        return returnDate;
    }

    public long getFine() {
        return fine;
    }

    public int getLateDays() {
        return lateDays;
    }

    public String getStatus() {
        return status;
    }

    public boolean isReturned() {
        return STATUS_RETURNED.equals(status);
    }

    /** Menghitung jumlah hari keterlambatan relatif terhadap tanggal jatuh tempo. */
    public int calculateLateDays(LocalDate referenceDate) {
        LocalDate checked = requireDate(referenceDate, "Tanggal pengembalian");
        long days = ChronoUnit.DAYS.between(dueDate, checked);
        return days > 0 ? (int) days : 0;
    }

    /**
     * Memproses pengembalian buku: mencatat tanggal kembali, menghitung denda,
     * dan mengubah status transaksi.
     *
     * @return besaran denda keterlambatan dalam rupiah
     */
    public long processReturn(LocalDate dateReturned) {
        if (isReturned()) {
            throw new ValidationException("Transaksi " + id + " sudah dikembalikan sebelumnya");
        }
        LocalDate checked = requireDate(dateReturned, "Tanggal pengembalian");
        if (checked.isBefore(loanDate)) {
            throw new ValidationException("Tanggal pengembalian tidak boleh sebelum tanggal peminjaman");
        }
        this.returnDate = checked;
        this.lateDays = calculateLateDays(checked);
        this.fine = member.calculateFine(this.lateDays);
        this.status = STATUS_RETURNED;
        return this.fine;
    }

    /** Jumlah hari keterlambatan bila tanggal acuan melewati jatuh tempo (tanpa mengubah data). */
    public int previewLateDays(LocalDate referenceDate) {
        return calculateLateDays(referenceDate);
    }

    public void markReturnedOnRestore(LocalDate dateReturned, long fine, int lateDays) {
        this.returnDate = dateReturned;
        this.fine = Math.max(0L, fine);
        this.lateDays = Math.max(0, lateDays);
        this.status = STATUS_RETURNED;
    }

    @Override
    public String toString() {
        return "Loan{id='" + id + "', member='" + member.getId() + "', book='" + book.getId()
                + "', loanDate=" + loanDate + ", dueDate=" + dueDate + ", returnDate=" + returnDate
                + ", fine=" + fine + ", status='" + status + "'}";
    }
}
```

### B.6 `DataManager.java`

**Lokasi:** `backend/src/main/java/id/pens/simpustaka/data/DataManager.java:1-24`

```java
package id.pens.simpustaka.data;

import id.pens.simpustaka.domain.Book;
import id.pens.simpustaka.domain.Loan;
import id.pens.simpustaka.domain.Member;

import java.util.List;

/**
 * Kontrak penyimpanan dan pembacaan data permanen (FR-09 dan FR-10).
 *
 * <p>Merupakan bentuk <b>Abstraction</b> pada lapisan penyimpanan: kelas
 * {@link id.pens.simpustaka.manager.LibraryManager} hanya bergantung pada interface
 * ini, sehingga mekanisme penyimpanan (File Handling maupun database lokal) dapat
 * diganti tanpa mengubah logika bisnis.</p>
 */
public interface DataManager {

    /** Menyimpan seluruh data buku, anggota, dan transaksi secara permanen. */
    void saveData(List<Book> books, List<Member> members, List<Loan> loans);

    /** Membaca kembali data yang tersimpan; mengembalikan data kosong bila belum ada berkas. */
    LibrarySnapshot loadData();
}
```

### B.7 Catatan Kelengkapan Lampiran

Kelas `FileDataManager.java` (251 baris) dan `LibraryManager.java` (396 baris)
tidak dimuat utuh karena panjangnya, namun bagian terpentingnya telah dikutip
pada subbab 3.6.3, 3.7.3, 3.8.2, 3.8.5, dan 3.8.6. Kode lengkap seluruh berkas
tersedia di dalam repositori proyek pada folder `backend/src/main/java/`.

---

*Bab ini disusun berdasarkan kode sumber yang benar-benar dijalankan dan diuji
(18 unit test lulus), bukan berdasarkan rancangan di atas kertas.*
