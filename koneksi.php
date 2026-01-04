<?php
// ==========================================
// KONFIGURASI DATABASE
// ==========================================

// Host: Alamat server database. Kalau di laptop sendiri (XAMPP), isi 'localhost'.
$host = 'localhost';

// Nama Database: Sesuaikan dengan nama database yang Anda buat di phpMyAdmin.
// Contoh di sini kita pakai 'db_event_kampus' sesuai langkah sebelumnya.
$db_name = 'db_event_kampus';

// Username: Default XAMPP adalah 'root'.
$username = 'root';

// Password: Default XAMPP biasanya KOSONG (tanda kutip kosong '').
// Jika Anda pakai MAMP (Mac), biasanya passwordnya 'root'.
$password = '';

try {
    // ==========================================
    // MEMBUAT KONEKSI (PDO)
    // ==========================================
    
    // Data Source Name (DSN): String aturan koneksi.
    $dsn = "mysql:host=$host;dbname=$db_name;charset=utf8mb4";
    
    // Membuat objek PDO baru (Membuka pintu koneksi).
    $pdo = new PDO($dsn, $username, $password);

    // ==========================================
    // PENGATURAN OPSI KONEKSI
    // ==========================================

    // 1. Mode Error: Exception
    // Agar jika ada error SQL, PHP langsung lapor (muncul pesan error), tidak diam saja.
    // Sangat penting untuk debugging (mencari kesalahan).
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 2. Default Fetch Mode: Associative Array
    // Agar saat ambil data, hasilnya berbentuk array dengan nama kolom.
    // Contoh: $data['nama'], bukan $data[0].
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // 3. Matikan Emulasi Prepared Statement
    // Agar fitur keamanan SQL Injection benar-benar ditangani oleh MySQL, bukan simulasi PHP.
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    // (Opsional) Uncomment baris bawah ini jika ingin mengetes koneksi di browser
    // echo "Koneksi Database Berhasil!";

} catch(PDOException $e) {
    // ==========================================
    // JIKA KONEKSI GAGAL
    // ==========================================
    
    // Tangkap error-nya, dan matikan program (die).
    // Tampilkan pesan error agar kita tahu salahnya di mana (misal: password salah).
    die("Koneksi Gagal: " . $e->getMessage());
}
?>