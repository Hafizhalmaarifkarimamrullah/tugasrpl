/* --- script_my_events.js (FULL VERSION WITH EXPORT) --- */

// 1. CEK LOGIN (KEAMANAN)
const userId = localStorage.getItem('user_id');
if (!userId) {
    alert("Silakan login terlebih dahulu.");
    window.location.href = 'login.html';
}

// 2. JALANKAN FUNGSI SAAT HALAMAN SIAP
document.addEventListener('DOMContentLoaded', loadMyEvents);

// --- FUNGSI 1: LOAD DAFTAR EVENT SAYA ---
async function loadMyEvents() {
    const container = document.getElementById('myEventsContainer');
    
    try {
        console.log("Menghubungi api_my_events.php...");

        // Panggil API
        const response = await fetch('api_my_events.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: userId })
        });
        
        // Cek Status HTTP
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();

        // Jika API Mengembalikan Sukses
        if (result.status === 'success') {
            const events = result.data;

            // Jika belum pernah buat event
            if (events.length === 0) {
                container.innerHTML = `
                    <div class="glass-card" style="grid-column: 1/-1; text-align: center;">
                        <h3>Kamu belum membuat event.</h3>
                        <p style="margin-top:10px;">
                            <a href="create_event.html" style="color: #ffd700; text-decoration: underline;">Buat event pertamamu sekarang!</a>
                        </p>
                    </div>`;
                return;
            }

            // Render Kartu Event
            let html = '';
            events.forEach(ev => {
                // Tentukan Warna & Teks Status
                let statusClass = 'status-pending';
                let statusText = 'Menunggu Verifikasi';
                
                if (ev.status === 'verified') {
                    statusClass = 'status-verified';
                    statusText = 'Terbit (Verified)';
                } else if (ev.status === 'rejected') {
                    statusClass = 'status-rejected';
                    statusText = 'Ditolak Admin';
                }

                // Format Tanggal
                const dateObj = new Date(ev.tanggal);
                const dateStr = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

                html += `
                <div class="glass-card event-card">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
                        <h3 style="margin:0; font-size: 1.1rem; width: 60%;">${ev.nama_event}</h3>
                        <span class="${statusClass}" style="text-align:right;">${statusText}</span>
                    </div>
                    
                    <div class="date" style="font-size:13px; margin-bottom:15px; color:rgba(255,255,255,0.8); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">
                        <div><i class="far fa-calendar"></i> ${dateStr}</div>
                        <div><i class="fas fa-map-marker-alt"></i> ${ev.lokasi}</div>
                    </div>

                    <!-- Kotak Jumlah Pendaftar -->
                    <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px; margin-bottom: 15px; display: flex; justify-content: space-around; align-items: center;">
                        <div style="text-align: center;">
                            <div style="font-size: 24px; font-weight: bold;">${ev.total_peserta}</div>
                            <div style="font-size: 11px; opacity: 0.8;">Pendaftar</div>
                        </div>
                        <div style="border-left: 1px solid rgba(255,255,255,0.2); height: 30px;"></div>
                        <div style="text-align: center;">
                            <div style="font-size: 24px; font-weight: bold;">${ev.kapasitas}</div>
                            <div style="font-size: 11px; opacity: 0.8;">Kapasitas</div>
                        </div>
                    </div>

                    <!-- Tombol Lihat Peserta -->
                    <button onclick="showParticipants(${ev.id}, '${ev.nama_event}')" class="btn-detail" style="background: #fff; color: #333; font-weight: bold; width: 100%; border: none;">
                        <i class="fas fa-users"></i> Lihat & Export
                    </button>
                </div>
                `;
            });
            container.innerHTML = html;

        } else {
            throw new Error(result.message || 'Gagal memuat data');
        }

    } catch (error) {
        console.error("ERROR LENGKAP:", error);
        container.innerHTML = `
            <div style="color: white; text-align: center; grid-column: 1/-1; background: rgba(255,0,0,0.2); padding: 20px; border-radius: 10px;">
                <h3><i class="fas fa-exclamation-triangle"></i> Terjadi Kesalahan</h3>
                <p>Gagal menghubungkan ke server API.</p>
                <small>Pastikan file <b>api_my_events.php</b> ada di folder yang sama.</small>
            </div>`;
    }
}

// --- VARIABEL GLOBAL UNTUK EXPORT ---
let currentParticipants = [];
let currentEventName = "";

// --- FUNGSI 2: MODAL PESERTA ---
const modal = document.getElementById('participantModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const exportArea = document.getElementById('exportArea');
const btnCSV = document.getElementById('btnExportCSV');
const btnPDF = document.getElementById('btnExportPDF');

function closeModal() {
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target == modal) {
        closeModal();
    }
}

async function showParticipants(eventId, eventName) {
    modal.style.display = 'flex'; // Munculkan Modal
    modalTitle.innerText = `Peserta: ${eventName}`;
    modalBody.innerHTML = '<div style="text-align:center; padding: 20px;"><i class="fas fa-spinner fa-spin"></i> Mengambil data...</div>';
    exportArea.style.display = 'none'; // Sembunyikan tombol export dulu

    currentEventName = eventName; // Simpan nama event untuk judul PDF

    try {
        const response = await fetch('api_get_participants.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: eventId })
        });

        const result = await response.json();

        if (response.status === 200) {
            currentParticipants = result.data; // Simpan data ke variabel global

            if (currentParticipants.length === 0) {
                modalBody.innerHTML = '<p style="text-align:center; color:#777; padding: 20px;">Belum ada yang mendaftar di event ini.</p>';
                return;
            }

            // Ada peserta -> Munculkan tombol export
            exportArea.style.display = 'flex';

            // Setup Klik Tombol CSV
            btnCSV.onclick = () => {
                window.location.href = `api_export_participants.php?event_id=${eventId}`;
            };

            // Setup Klik Tombol PDF
            btnPDF.onclick = () => {
                generatePDF();
            };

            // Render List HTML
            let listHtml = '<ul class="participant-list">';
            currentParticipants.forEach((p, index) => {
                listHtml += `
                <li class="participant-item">
                    <div class="p-info">
                        <span class="p-name">${index + 1}. ${p.nama_lengkap}</span>
                        <span class="p-jurusan">${p.jurusan} <small style="color:#aaa;">(${p.nim})</small></span>
                    </div>
                    <span class="p-date"><i class="far fa-clock"></i> ${p.registered_at.substring(0, 10)}</span>
                </li>`;
            });
            listHtml += '</ul>';
            modalBody.innerHTML = listHtml;

        } else {
            modalBody.innerHTML = `<p style="color:red; text-align:center;">${result.message}</p>`;
        }

    } catch (error) {
        console.error(error);
        modalBody.innerHTML = '<p style="color:red; text-align:center;">Gagal mengambil data peserta.</p>';
    }
}

// --- FUNGSI 3: GENERATE PDF (CLIENT SIDE) ---
function generatePDF() {
    // Pastikan library jsPDF sudah dimuat di HTML
    if (!window.jspdf) {
        alert("Library PDF belum dimuat. Cek koneksi internet.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Judul PDF
    doc.setFontSize(16);
    doc.text(`Daftar Peserta: ${currentEventName}`, 14, 20);
    
    doc.setFontSize(10);
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);

    // Siapkan data untuk tabel
    const tableData = currentParticipants.map((p, index) => [
        index + 1,
        p.nama_lengkap,
        p.nim,
        p.jurusan,
        p.registered_at.substring(0, 10)
    ]);

    // Buat Tabel Otomatis
    doc.autoTable({
        head: [['No', 'Nama Lengkap', 'NIM', 'Jurusan', 'Tgl Daftar']],
        body: tableData,
        startY: 35,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [40, 167, 69] } // Warna Hijau
    });

    // Simpan File
    doc.save(`Peserta_${currentEventName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}