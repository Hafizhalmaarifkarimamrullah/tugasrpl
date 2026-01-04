<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

// Ambil input JSON
$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

// Pastikan ID ada dan valid, serta Nama dan Jurusan terisi
if (empty($data['id']) || !is_numeric($data['id']) || empty($data['nama']) || empty($data['jurusan'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Data tidak lengkap atau ID tidak valid!']);
    exit();
}

try {
    $id = (int)$data['id']; // Pastikan jadi integer untuk keamanan
    $nama = htmlspecialchars(trim($data['nama']));
    $jurusan = htmlspecialchars(trim($data['jurusan']));
    
    // Logika Update Password
    if (!empty($data['password'])) {
        // Jika user mengisi password baru, kita hash dan update kolom password
        $password_hash = password_hash($data['password'], PASSWORD_DEFAULT);
        $sql = "UPDATE users SET nama_lengkap = ?, jurusan = ?, password = ? WHERE id = ?";
        $params = [$nama, $jurusan, $password_hash, $id];
    } else {
        // Jika password kosong, jangan update kolom password (pakai password lama)
        $sql = "UPDATE users SET nama_lengkap = ?, jurusan = ? WHERE id = ?";
        $params = [$nama, $jurusan, $id];
    }

    $stmt = $pdo->prepare($sql);
    $execute = $stmt->execute($params);

    if ($execute) {
        // Berhasil update
        echo json_encode([
            'status' => 'success', 
            'message' => 'Profil berhasil diperbarui!',
            'data' => ['nama' => $nama] // Kirim nama baru untuk update tampilan frontend
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Gagal mengeksekusi query update.']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
}
?>