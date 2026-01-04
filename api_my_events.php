<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

require_once 'koneksi.php';

$json_input = file_get_contents("php://input");
$data = json_decode($json_input, true);

if (empty($data['user_id'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'User ID diperlukan']);
    exit();
}

try {
    // Ambil event yang dibuat oleh user ini
    $sql = "SELECT events.*, 
            (SELECT COUNT(*) FROM event_registrations WHERE event_id = events.id) as total_peserta
            FROM events 
            WHERE pembuat_id = ? 
            ORDER BY created_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$data['user_id']]);
    
    $events = $stmt->fetchAll();

    echo json_encode([
        'status' => 'success',
        'data' => $events
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>