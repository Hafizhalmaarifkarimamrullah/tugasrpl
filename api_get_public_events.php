<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once 'koneksi.php';

try {
    // PERUBAHAN: Tambahkan kolom 'total_peserta' dengan menghitung dari tabel registrations
    $sql = "SELECT events.*, users.nama_lengkap as pembuat,
            (SELECT COUNT(*) FROM event_registrations WHERE event_id = events.id) as total_peserta
            FROM events 
            JOIN users ON events.pembuat_id = users.id 
            WHERE events.status = 'verified' 
            AND events.tanggal >= CURDATE() 
            ORDER BY events.tanggal ASC";
            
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