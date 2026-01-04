<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

// Validasi
if (empty($data['event_id']) || empty($data['action'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Data tidak lengkap']);
    exit();
}

$valid_actions = ['verified', 'rejected'];
if (!in_array($data['action'], $valid_actions)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Status tidak valid']);
    exit();
}

try {
    // Update Status
    $sql = "UPDATE events SET status = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $execute = $stmt->execute([$data['action'], $data['event_id']]);

    if ($execute) {
        echo json_encode([
            'status' => 'success', 
            'message' => 'Status event berhasil diubah menjadi ' . $data['action']
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Gagal update database']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
}
?>