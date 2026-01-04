<?php
// ==========================================
// 1. HEADER CONFIG
// ==========================================
// Izinkan akses dari mana saja (CORS)
header('Access-Control-Allow-Origin: *');
// Izinkan metode POST
header('Access-Control-Allow-Methods: POST');
// (PENTING) Jangan set Content-Type: application/json secara eksplisit di sini
// karena responsenya JSON, tapi request-nya adalah Multipart/Form-Data.

// ==========================================
// 2. KONEKSI DATABASE
// ==========================================
require_once 'koneksi.php';

// ==========================================
// 3. VALIDASI REQUEST METHOD
// ==========================================
// Pastikan yang masuk adalah POST request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['status' => 'error', 'message' => 'Metode request harus POST']);
    exit();
}

// ==========================================
// 4. AMBIL DATA DARI POST (BUKAN JSON)
// ==========================================
// Karena ada file upload, data dikirim lewat FormData, jadi masuk ke $_POST
$nama_event = $_POST['nama_event'] ?? '';
$tanggal    = $_POST['tanggal'] ?? '';
$lokasi     = $_POST['lokasi'] ?? '';
$kapasitas  = $_POST['kapasitas'] ?? '';
$deskripsi  = $_POST['deskripsi'] ?? '';
$pembuat_id = $_POST['pembuat_id'] ?? '';

// ==========================================
// 5. VALIDASI INPUT DASAR
// ==========================================
if (empty($nama_event) || empty($tanggal) || empty($lokasi) || empty($kapasitas) || empty($pembuat_id)) {
    http_response_code(400); // Bad Request
    echo json_encode(['status' => 'error', 'message' => 'Semua kolom wajib diisi (kecuali deskripsi)!']);
    exit();
}

// ==========================================
// 6. PROSES UPLOAD GAMBAR (POSTER)
// ==========================================
$poster_name = null; // Default null jika user tidak upload gambar

// Cek apakah ada file 'poster' yang dikirim dan tidak error
if (isset($_FILES['poster']) && $_FILES['poster']['error'] === UPLOAD_ERR_OK) {
    
    // Ambil info file
    $file_tmp   = $_FILES['poster']['tmp_name'];
    $file_name  = $_FILES['poster']['name'];
    $file_size  = $_FILES['poster']['size'];
    $file_type  = $_FILES['poster']['type'];
    
    // Ambil ekstensi file (misal: jpg, png)
    $ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
    
    // Daftar ekstensi yang diperbolehkan
    $allowed_ext = ['jpg', 'jpeg', 'png', 'webp'];

    // Validasi 1: Cek Ekstensi
    if (!in_array($ext, $allowed_ext)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP']);
        exit();
    }

    // Validasi 2: Cek Ukuran (Maksimal 2MB = 2 * 1024 * 1024 bytes)
    if ($file_size > 2 * 1024 * 1024) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Ukuran gambar terlalu besar! Maksimal 2MB.']);
        exit();
    }

    // Persiapan Simpan File
    // Buat nama file baru yang unik agar tidak bentrok (timestamp + random id)
    $poster_name = time() . '_' . uniqid() . '.' . $ext;
    
    // Tentukan folder tujuan
    $upload_dir = 'uploads/';

    // Cek apakah folder uploads ada? Jika tidak, buat folder baru
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }

    // Pindahkan file dari folder sementara (tmp) ke folder uploads
    if (!move_uploaded_file($file_tmp, $upload_dir . $poster_name)) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Gagal mengupload gambar ke server']);
        exit();
    }
}

// ==========================================
// 7. SIMPAN KE DATABASE
// ==========================================
try {
    // Query Insert
    // Status default kita set 'pending' agar dimoderasi admin dulu
    $sql = "INSERT INTO events (nama_event, tanggal, lokasi, deskripsi, kapasitas, pembuat_id, status, poster) 
            VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)";
    
    $stmt = $pdo->prepare($sql);
    
    // Eksekusi Query
    $execute = $stmt->execute([
        $nama_event,
        $tanggal,
        $lokasi,
        $deskripsi,
        $kapasitas,
        $pembuat_id,
        $poster_name // Nama file gambar (atau null)
    ]);

    if ($execute) {
        http_response_code(201); // Created
        echo json_encode([
            'status' => 'success', 
            'message' => 'Event berhasil diajukan! Menunggu verifikasi Admin.',
            'data' => [
                'id' => $pdo->lastInsertId(),
                'poster' => $poster_name
            ]
        ]);
    }

} catch (PDOException $e) {
    // Error Database
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
}
?>