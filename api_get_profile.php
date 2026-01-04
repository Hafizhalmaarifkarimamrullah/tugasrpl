<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

if (empty($data['id'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'ID User tidak ditemukan']);
    exit();
}

try {
    // Ambil data user (kecuali password)
    $stmt = $pdo->prepare("SELECT id, nim, nama_lengkap, email, jurusan FROM users WHERE id = ?");
    $stmt->execute([$data['id']]);
    $user = $stmt->fetch();

    if ($user) {
        echo json_encode(['status' => 'success', 'data' => $user]);
    } else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'User tidak ditemukan']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>