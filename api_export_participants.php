<?php
require_once 'koneksi.php';

// Gunakan GET agar bisa diakses lewat Link / Window Open
if (empty($_GET['event_id'])) {
    die("Event ID tidak ditemukan.");
}

$event_id = $_GET['event_id'];

try {
    // 1. Ambil Nama Event (untuk nama file)
    $stmtEvent = $pdo->prepare("SELECT nama_event FROM events WHERE id = ?");
    $stmtEvent->execute([$event_id]);
    $event = $stmtEvent->fetch();
    $nama_event = $event ? preg_replace('/[^a-zA-Z0-9]/', '_', $event['nama_event']) : 'Event';

    // 2. Ambil Daftar Peserta
    $sql = "SELECT users.nama_lengkap, users.nim, users.jurusan, users.email, event_registrations.registered_at 
            FROM event_registrations 
            JOIN users ON event_registrations.user_id = users.id 
            WHERE event_registrations.event_id = ? 
            ORDER BY users.nama_lengkap ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $participants = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Set Header agar Browser menganggap ini file download CSV
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=Peserta_' . $nama_event . '.csv');

    // 4. Buat File CSV
    $output = fopen('php://output', 'w');

    // Tulis Baris Judul (Header Kolom)
    fputcsv($output, ['No', 'Nama Lengkap', 'NIM', 'Jurusan', 'Email', 'Tanggal Daftar']);

    // Tulis Data Peserta
    $no = 1;
    foreach ($participants as $row) {
        fputcsv($output, [
            $no++, 
            $row['nama_lengkap'], 
            $row['nim'], 
            $row['jurusan'], 
            $row['email'], 
            $row['registered_at']
        ]);
    }

    fclose($output);
    exit();

} catch (PDOException $e) {
    echo "Database Error: " . $e->getMessage();
}
?>