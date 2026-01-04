<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

// Validasi
if (empty($data['event_id']) || empty($data['user_id'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Data tidak lengkap']);
    exit();
}

try {
    // 1. Cek apakah sudah pernah daftar?
    $check = $pdo->prepare("SELECT id FROM event_registrations WHERE event_id = ? AND user_id = ?");
    $check->execute([$data['event_id'], $data['user_id']]);
    
    if ($check->rowCount() > 0) {
        http_response_code(409); // Conflict
        echo json_encode(['status' => 'error', 'message' => 'Anda sudah terdaftar di event ini!']);
        exit();
    }

    // 2. Cek Kapasitas (Opsional, tapi bagus ada)
    $eventCheck = $pdo->prepare("SELECT kapasitas, (SELECT COUNT(*) FROM event_registrations WHERE event_id = ?) as total_peserta FROM events WHERE id = ?");
    $eventCheck->execute([$data['event_id'], $data['event_id']]);
    $eventData = $eventCheck->fetch();

    if ($eventData && $eventData['total_peserta'] >= $eventData['kapasitas']) {
        echo json_encode(['status' => 'error', 'message' => 'Maaf, kuota event sudah penuh!']);
        exit();
    }

    // 3. Masukkan Data Pendaftaran
    $sql = "INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)";
    $stmt = $pdo->prepare($sql);
    $execute = $stmt->execute([$data['event_id'], $data['user_id']]);

    if ($execute) {
        echo json_encode([
            'status' => 'success', 
            'message' => 'Berhasil mendaftar! Tiket telah disimpan.'
        ]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
}
?>