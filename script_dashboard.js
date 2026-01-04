/* --- script_dashboard.js --- */

// 1. CEK KEAMANAN (SESSION CHECK)
const role = localStorage.getItem('user_role');
const nama = localStorage.getItem('user_nama');

if (!role) {
    // Jika tidak ada data login, lempar ke login page
    window.location.href = 'login.html';
} else if (role !== 'mahasiswa') {
    // Jika role bukan mahasiswa, tolak akses
    alert("Anda bukan Mahasiswa!");
    window.location.href = 'login.html';
}

// 2. JALANKAN FUNGSI SAAT HALAMAN SIAP
document.addEventListener('DOMContentLoaded', () => {
    // Tampilkan Nama User di Pojok Kanan
    const nameDisplay = document.getElementById('userNameDisplay');
    if (nama) {
        // Potong nama jika terlalu panjang agar rapi
        nameDisplay.innerText = nama.length > 15 ? nama.substring(0, 15) + '...' : nama;
    }

    // Load Event Terdekat (Ambil dari Database)
    loadDashboardEvents();
});

// 3. FUNGSI LOAD EVENT TERDEKAT (CUMA 2)
async function loadDashboardEvents() {
    const container = document.getElementById('dashboardEventContainer');
    
    try {
        // Panggil API (API yang sama dengan halaman browse)
        const response = await fetch('api_get_public_events.php');
        const result = await response.json();

        if (response.status === 200) {
            const events = result.data;

            // Jika tidak ada data event sama sekali
            if (events.length === 0) {
                container.innerHTML = `
                    <div class="glass-card" style="grid-column: 1/-1; text-align: center; padding: 20px;">
                        <p>Belum ada event yang tersedia saat ini.</p>
                    </div>`;
                return;
            }

            // AMBIL HANYA 2 EVENT PERTAMA (slice array)
            const topEvents = events.slice(0, 2); 

            let html = '';
            topEvents.forEach(ev => {
                // Format Tanggal ke Bahasa Indonesia
                const dateObj = new Date(ev.tanggal);
                const dateStr = dateObj.toLocaleDateString('id-ID', { 
                    day: 'numeric', month: 'long', year: 'numeric' 
                });

                // Hitung Sisa Kuota (Untuk Badge Status)
                const sisa = parseInt(ev.kapasitas) - parseInt(ev.total_peserta);
                const isFull = sisa <= 0;
                
                // Tentukan Badge (Merah jika penuh, Hijau jika ada)
                const statusBadge = isFull 
                    ? '<span style="color: #ff4d4d; font-size: 11px; font-weight: bold;">(Penuh)</span>' 
                    : `<span style="color: #76ff03; font-size: 11px;">(Sisa ${sisa})</span>`;

                html += `
                <div class="glass-card event-card">
                    <h3>${ev.nama_event}</h3>
                    
                    <p class="date" style="margin-bottom: 5px;">
                        <i class="far fa-calendar"></i> ${dateStr}
                    </p>
                    
                    <div style="font-size: 13px; margin-bottom: 15px; display: flex; justify-content: space-between;">
                        <span><i class="fas fa-map-marker-alt"></i> ${ev.lokasi}</span>
                        ${statusBadge}
                    </div>

                    <p class="desc">
                        ${ev.deskripsi ? ev.deskripsi.substring(0, 60) + '...' : 'Tidak ada deskripsi.'}
                    </p>
                    
                    <!-- Tombol Detail mengarah ke halaman Browse Events untuk daftar -->
                    <a href="browse_events.html" class="btn-detail" style="text-decoration: none; display: block; text-align: center;">
                        Lihat Detail
                    </a>
                </div>
                `;
            });
            container.innerHTML = html;

        } else {
            container.innerHTML = '<div style="color: white;">Gagal memuat data.</div>';
        }

    } catch (error) {
        console.error(error);
        container.innerHTML = '<div style="color: white;">Error koneksi server.</div>';
    }
}

// 4. FUNGSI LOGOUT
function logout() {
    Swal.fire({
        title: 'Yakin ingin keluar?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Ya, Keluar',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            // Hapus data sesi di browser
            localStorage.clear();
            // Arahkan kembali ke halaman login
            window.location.href = 'login.html';
        }
    });
}