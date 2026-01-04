<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

// PERBAIKAN: Pastikan yang dicek adalah event_id, BUKAN user_id
if (empty($data['event_id'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Event ID diperlukan']);
    exit();
}

try {
    // Join tabel registrations dengan users untuk dapat nama peserta
    $sql = "SELECT users.nama_lengkap, users.nim, users.jurusan, event_registrations.registered_at 
            FROM event_registrations 
            JOIN users ON event_registrations.user_id = users.id 
            WHERE event_registrations.event_id = ? 
            ORDER BY event_registrations.registered_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$data['event_id']]);
    
    $participants = $stmt->fetchAll();

    echo json_encode([
        'status' => 'success',
        'data' => $participants
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}