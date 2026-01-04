<?php
// ==========================================
// 1. CONFIGURATION & HEADERS
// ==========================================
// Memulai sesi (Penting agar server "ingat" user sudah login)
session_start();

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// ==========================================
// 2. KONEKSI DATABASE
// ==========================================
require_once 'koneksi.php';

// ==========================================
// 3. MENANGKAP DATA JSON
// ==========================================
$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

// ==========================================
// 4. VALIDASI INPUT
// ==========================================
if (empty($data['email']) || empty($data['password'])) {
    http_response_code(400); // Bad Request
    echo json_encode([
        'status' => 'error', 
        'message' => 'Email dan Password wajib diisi!'
    ]);
    exit();
}

$email = trim($data['email']);
$password_input = $data['password'];

try {
    // ==========================================
    // 5. CARI USER BERDASARKAN EMAIL
    // ==========================================
    // Kita ambil semua data user termasuk password hash-nya
    $sql = "SELECT * FROM users WHERE email = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$email]);
    
    $user = $stmt->fetch();

    // ==========================================
    // 6. VERIFIKASI LOGIN
    // ==========================================
    
    // Cek 1: Apakah email ditemukan?
    if ($user) {
        // Cek 2: Apakah password cocok dengan hash di database?
        // password_verify(password_mentah, password_acak_dari_db)
        if (password_verify($password_input, $user['password'])) {
            
            // --- LOGIN SUKSES ---
            
            // Simpan data penting ke SESSION server (Opsional, untuk keamanan web)
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['user_nama'] = $user['nama_lengkap'];

            http_response_code(200); // OK
            echo json_encode([
                'status' => 'success',
                'message' => 'Login Berhasil!',
                'data' => [
                    'id' => $user['id'],
                    'nim' => $user['nim'],
                    'nama' => $user['nama_lengkap'],
                    'email' => $user['email'],
                    'role' => $user['role'], // Penting untuk redirect (Admin/Mahasiswa)
                    'jurusan' => $user['jurusan']
                    // CATATAN: Jangan pernah kirim balik password hash!
                ]
            ]);
            
        } else {
            // Password Salah
            http_response_code(401); // Unauthorized
            echo json_encode([
                'status' => 'error', 
                'message' => 'Password salah!'
            ]);
        }
    } else {
        // Email Tidak Ditemukan
        http_response_code(404); // Not Found
        echo json_encode([
            'status' => 'error', 
            'message' => 'Email tidak terdaftar!'
        ]);
    }

} catch (PDOException $e) {
    // Error Database
    http_response_code(500); 
    echo json_encode([
        'status' => 'error', 
        'message' => 'Database Error: ' . $e->getMessage()
    ]);
}
?>