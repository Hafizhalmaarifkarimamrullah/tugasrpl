<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once 'koneksi.php';

try {
    // Ambil event pending + Nama Mahasiswa pembuatnya
    $sql = "SELECT events.*, users.nama_lengkap as pembuat, users.jurusan 
            FROM events 
            JOIN users ON events.pembuat_id = users.id 
            WHERE events.status = 'pending' 
            ORDER BY events.created_at ASC"; // Yang lama di atas
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    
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