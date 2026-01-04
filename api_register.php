<?php
// ==========================================
// BAGIAN 1: KONFIGURASI HEADER (SURAT JALAN)
// ==========================================

// Memberitahu browser/client bahwa data yang dikirim adalah teks JSON, bukan HTML biasa.
header('Content-Type: application/json; charset=utf-8');

// Mengizinkan API ini diakses dari website/aplikasi mana saja (Cross-Origin Resource Sharing).
// Tanda '*' artinya semua boleh akses. Nanti di production bisa diganti nama domain spesifik.
header('Access-Control-Allow-Origin: *');

// Memberitahu bahwa API ini hanya boleh menerima metode POST (Kiriman Data).
header('Access-Control-Allow-Methods: POST');

// ==========================================
// BAGIAN 2: KONEKSI DATABASE
// ==========================================

// Memanggil file koneksi.php agar script ini bisa ngobrol sama database MySQL.
// require_once artinya "Wajib ada, kalau tidak ada, stop program".
require_once 'koneksi.php'; 

// ==========================================
// BAGIAN 3: MENANGKAP DATA MASUK
// ==========================================

// Mengambil data mentah (raw input) yang dikirim oleh Client (Postman/Android/React).
// Kita pakai "php://input" karena data dikirim dalam format JSON, bukan Form-Data biasa.
$json_input = file_get_contents("php://input");

// Menerjemahkan teks JSON menjadi Array PHP agar bisa diolah kodingan kita.
// true artinya diubah jadi Associative Array.
$data = json_decode($json_input, true);

// ==========================================
// BAGIAN 4: VALIDASI INPUT (PENGECEKAN)
// ==========================================

// Mengecek apakah ada kotak isian yang kosong?
if (
    empty($data['nim']) ||      // Apakah NIM kosong?
    empty($data['nama']) ||     // Apakah Nama kosong?
    empty($data['email']) ||    // Apakah Email kosong?
    empty($data['password']) || // Apakah Password kosong?
    empty($data['jurusan'])     // Apakah Jurusan kosong?
) {
    // Jika ada yang kosong, kirim kode HTTP 400 (Bad Request).
    http_response_code(400); 
    
    // Matikan program (exit) dan kirim pesan error ke user.
    echo json_encode(['status' => 'error', 'message' => 'Semua kolom wajib diisi!']);
    exit();
}

// ==========================================
// BAGIAN 5: SANITASI DATA (PEMBERSIHAN)
// ==========================================

// htmlspecialchars: Mencegah user nakal memasukkan kode HTML/Script (XSS Attack).
// trim: Menghapus spasi tidak sengaja di depan/belakang teks.
$nim = htmlspecialchars(trim($data['nim']));
$nama = htmlspecialchars(trim($data['nama']));
$jurusan = htmlspecialchars(trim($data['jurusan']));

// filter_var: Memastikan format email benar (ada @ dan .com/dll) dan membersihkan karakter aneh.
$email = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);

// Password tidak perlu disanitasi karena nanti akan di-hash (diacak).
$password_raw = $data['password'];

try {
    // ==========================================
    // BAGIAN 6: LOGIKA BISNIS (CEK DUPLIKASI)
    // ==========================================

    // Menyiapkan query SQL untuk cek apakah NIM atau Email sudah dipakai orang lain?
    // Tanda tanya (?) adalah teknik Prepared Statement (Mencegah SQL Injection).
    $sql_cek = "SELECT id FROM users WHERE nim = ? OR email = ?";
    $stmt_cek = $pdo->prepare($sql_cek);
    
    // Jalankan query dengan memasukkan data nim dan email ke tanda tanya tadi.
    $stmt_cek->execute([$nim, $email]);

    // Jika baris yang ditemukan lebih dari 0, berarti data sudah ada.
    if ($stmt_cek->rowCount() > 0) {
        http_response_code(409); // Kode HTTP 409 artinya Conflict (Data bentrok).
        echo json_encode(['status' => 'error', 'message' => 'NIM atau Email sudah terdaftar!']);
        exit(); // Stop program.
    }

    // ==========================================
    // BAGIAN 7: KEAMANAN PASSWORD (HASHING)
    // ==========================================

    // INI SANGAT PENTING! Jangan simpan password "rahasia123" ke database.
    // Ubah jadi kode acak (hash) contoh: $2y$10$eXampleHasH...
    // PASSWORD_DEFAULT artinya biarkan PHP memilih algoritma enkripsi terkuat saat ini (Bcrypt).
    $password_hash = password_hash($password_raw, PASSWORD_DEFAULT);

    // ==========================================
    // BAGIAN 8: SIMPAN KE DATABASE
    // ==========================================

    // Query INSERT untuk memasukkan data baru.
    // Kolom 'role' kita paksa isi 'mahasiswa' (Hardcode) agar user tidak bisa jadi admin sendiri.
    $sql_insert = "INSERT INTO users (nim, nama_lengkap, jurusan, email, password, role) VALUES (?, ?, ?, ?, ?, 'mahasiswa')";
    
    $stmt = $pdo->prepare($sql_insert);
    
    // Eksekusi simpan data.
    $execute = $stmt->execute([$nim, $nama, $jurusan, $email, $password_hash]);

    // Jika berhasil disimpan...
    if ($execute) {
        http_response_code(201); // Kode HTTP 201 artinya Created (Berhasil dibuat).
        
        // Kirim balasan JSON sukses ke user.
        echo json_encode([
            'status' => 'success',
            'message' => 'Registrasi Mahasiswa Berhasil!',
            'data' => [
                'nim' => $nim,
                'nama' => $nama
                // Password jangan dikirim balik!
            ]
        ]);
    }

} catch (PDOException $e) {
    // ==========================================
    // BAGIAN 9: ERROR HANDLING (JIKA SERVER ERROR)
    // ==========================================
    
    // Jika koneksi putus atau query salah ketik, masuk ke sini.
    http_response_code(500); // Kode HTTP 500 artinya Internal Server Error.
    echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
}
?>