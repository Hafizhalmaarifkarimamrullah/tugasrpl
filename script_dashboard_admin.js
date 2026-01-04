/* --- script_dashboard_admin.js --- */

// 1. CEK KEAMANAN ADMIN
const userId = localStorage.getItem('user_id');
const userRole = localStorage.getItem('user_role');
const userName = localStorage.getItem('user_nama');

if (!userId || userRole !== 'admin') {
    alert("Akses Ditolak! Halaman ini khusus Admin.");
    window.location.href = 'login.html';
}

// Tampilkan Nama Admin
document.getElementById('adminNameDisplay').innerText = userName;

// 2. FUNGSI LOGOUT
function logout() {
    Swal.fire({
        title: 'Keluar?',
        text: "Sesi admin akan diakhiri.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Ya, Keluar'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
    });
}

// 3. LOAD DATA PENGAJUAN (PENDING)
document.addEventListener('DOMContentLoaded', loadPendingEvents);

async function loadPendingEvents() {
    const container = document.getElementById('pendingList');
    
    try {
        const response = await fetch('api_admin_get_pending.php');
        const result = await response.json();

        if (response.status === 200) {
            const events = result.data;
            
            // Jika tidak ada data
            if (events.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-check-circle" style="font-size: 40px; margin-bottom: 15px;"></i><br>
                        Tidak ada pengajuan event baru saat ini.
                    </div>`;
                return;
            }

            // Render Card
            let html = '';
            events.forEach(ev => {
                // Cek ada poster gak?
                const posterHtml = ev.poster 
                    ? `<img src="uploads/${ev.poster}" class="poster-thumb" alt="Poster">` 
                    : '';

                html += `
                <div class="approval-card">
                    <div class="card-header">
                        <span class="user-badge"><i class="fas fa-user"></i> ${ev.pembuat}</span>
                        <span>${ev.jurusan || 'Mahasiswa'}</span>
                    </div>
                    
                    ${posterHtml}
                    
                    <div class="card-body">
                        <h3>${ev.nama_event}</h3>
                        <div class="meta">
                            <span><i class="far fa-calendar"></i> ${ev.tanggal}</span>
                            <span><i class="fas fa-map-marker-alt"></i> ${ev.lokasi}</span>
                        </div>
                        <div class="desc">
                            ${ev.deskripsi || 'Tidak ada deskripsi.'}
                        </div>
                    </div>

                    <div class="action-buttons">
                        <button onclick="updateStatus(${ev.id}, 'verified')" class="btn-action btn-approve">
                            <i class="fas fa-check"></i> Terima
                        </button>
                        <button onclick="updateStatus(${ev.id}, 'rejected')" class="btn-action btn-reject">
                            <i class="fas fa-times"></i> Tolak
                        </button>
                    </div>
                </div>
                `;
            });
            container.innerHTML = html;

        } else {
            container.innerHTML = '<div class="empty-state">Gagal memuat data.</div>';
        }

    } catch (error) {
        console.error(error);
        container.innerHTML = '<div class="empty-state">Error koneksi server.</div>';
    }
}

// 4. FUNGSI UPDATE STATUS
async function updateStatus(eventId, action) {
    const actionText = action === 'verified' ? 'Menerima' : 'Menolak';
    
    // Konfirmasi dulu
    const confirm = await Swal.fire({
        title: `Konfirmasi`,
        text: `Yakin ingin ${actionText} event ini?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: action === 'verified' ? '#28a745' : '#d33',
        confirmButtonText: 'Ya, Lanjutkan'
    });

    if (!confirm.isConfirmed) return;

    // Kirim ke API
    try {
        const response = await fetch('api_admin_action.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_id: eventId, action: action })
        });

        const result = await response.json();

        if (response.status === 200) {
            Swal.fire('Berhasil!', result.message, 'success');
            loadPendingEvents(); // Reload list agar kartu yang diproses hilang
        } else {
            Swal.fire('Gagal', result.message, 'error');
        }

    } catch (error) {
        Swal.fire('Error', 'Gagal koneksi server', 'error');
    }
}