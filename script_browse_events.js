/* --- script_browse_events.js (VERSI KUOTA OTOMATIS) --- */

// 1. CEK LOGIN
const userId = localStorage.getItem('user_id');
if (!userId) {
    alert("Silakan login terlebih dahulu.");
    window.location.href = 'login.html';
}

// 2. LOAD EVENTS SAAT HALAMAN DIBUKA
document.addEventListener('DOMContentLoaded', loadEvents);

async function loadEvents() {
    const container = document.getElementById('eventsContainer');
    
    try {
        // Panggil API Get Public Events
        const response = await fetch('api_get_public_events.php');
        const result = await response.json();

        if (response.status === 200) {
            const events = result.data;

            // Jika tidak ada event sama sekali
            if (events.length === 0) {
                container.innerHTML = `
                    <div class="glass-card" style="grid-column: 1/-1; text-align: center;">
                        <h3>Belum ada event aktif</h3>
                        <p>Cek lagi nanti ya!</p>
                    </div>`;
                return;
            }

            // Render Kartu Event
            let html = '';
            events.forEach(ev => {
                // Cek Poster (Pakai default jika kosong)
                const posterSrc = ev.poster ? `uploads/${ev.poster}` : 'https://via.placeholder.com/400x200?text=No+Image';
                
                // Format Tanggal ke Bahasa Indonesia
                const dateObj = new Date(ev.tanggal);
                const dateStr = dateObj.toLocaleDateString('id-ID', { 
                    day: 'numeric', month: 'long', year: 'numeric' 
                });

                // --- LOGIKA HITUNG KUOTA ---
                const kapasitas = parseInt(ev.kapasitas);
                const terisi = parseInt(ev.total_peserta);
                const sisa = kapasitas - terisi;
                const isFull = sisa <= 0;

                // Tentukan Tampilan Tombol & Status
                let buttonHtml = '';
                let statusHtml = '';

                if (isFull) {
                    // Jika Penuh: Tombol Mati
                    buttonHtml = `
                        <button class="btn-detail" style="background: rgba(255,255,255,0.2); color: #ccc; cursor: not-allowed; border: 1px solid #555;" disabled>
                            <i class="fas fa-ban"></i> Kuota Penuh
                        </button>`;
                    statusHtml = `<span style="color: #ff4d4d; font-weight: bold; font-size: 12px;">(Habis)</span>`;
                } else {
                    // Jika Masih Ada Slot: Tombol Hidup
                    buttonHtml = `
                        <button onclick="joinEvent(${ev.id}, '${ev.nama_event}')" class="btn-detail" style="background: #fff; color: #333; font-weight: bold;">
                            Daftar Sekarang
                        </button>`;
                    statusHtml = `<span style="color: #76ff03; font-size: 12px; font-weight: bold;">Tersisa ${sisa} slot</span>`;
                }

                // Hitung Persentase Progress Bar
                const percent = Math.min((terisi / kapasitas) * 100, 100);
                const progressColor = isFull ? '#ff4d4d' : '#76ff03';

                html += `
                <div class="glass-card event-card">
                    <img src="${posterSrc}" class="poster-img" alt="Poster">
                    
                    <div class="event-content">
                        <h3>${ev.nama_event} <i class="fas fa-check-circle badge-verified" title="Verified"></i></h3>
                        
                        <div class="date" style="color: #ffd700; margin-bottom: 5px;">
                            <i class="far fa-calendar-alt"></i> ${dateStr}
                        </div>

                        <!-- Info Lokasi & Sisa Kuota -->
                        <div style="font-size: 13px; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: center;">
                            <span><i class="fas fa-map-marker-alt"></i> ${ev.lokasi}</span>
                            ${statusHtml}
                        </div>

                        <!-- Progress Bar Visual -->
                        <div style="width: 100%; background: rgba(255,255,255,0.2); height: 6px; border-radius: 3px; margin-bottom: 15px; overflow: hidden;">
                            <div style="width: ${percent}%; background: ${progressColor}; height: 100%;"></div>
                        </div>

                        <p class="desc" style="font-size: 14px; opacity: 0.8; line-height: 1.4;">
                            ${ev.deskripsi ? ev.deskripsi.substring(0, 80) + (ev.deskripsi.length > 80 ? '...' : '') : 'Tidak ada deskripsi.'}
                        </p>
                        
                        <div style="font-size: 12px; margin-top: 10px; opacity: 0.6;">
                            <i class="fas fa-user"></i> Oleh: ${ev.pembuat}
                        </div>
                    </div>

                    <div class="event-footer">
                        ${buttonHtml}
                    </div>
                </div>
                `;
            });
            container.innerHTML = html;

        } else {
            container.innerHTML = `<div style="color: white; grid-column: 1/-1; text-align: center;">Gagal memuat data server.</div>`;
        }

    } catch (error) {
        console.error(error);
        container.innerHTML = `<div style="color: white; grid-column: 1/-1; text-align: center;">Error koneksi server.</div>`;
    }
}

// 3. FUNGSI DAFTAR EVENT
async function joinEvent(eventId, eventName) {
    // Konfirmasi SweetAlert
    const confirm = await Swal.fire({
        title: 'Daftar Event?',
        text: `Apakah Anda yakin ingin mendaftar di "${eventName}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Ya, Daftar!',
        cancelButtonText: 'Batal'
    });

    if (!confirm.isConfirmed) return;

    try {
        // Kirim request ke API Join
        const response = await fetch('api_join_event.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                event_id: eventId, 
                user_id: userId 
            })
        });

        const result = await response.json();

        if (response.status === 200) { 
            // SUKSES
            Swal.fire({
                icon: 'success',
                title: 'Berhasil Mendaftar!',
                text: 'Tiket Anda telah tersimpan.',
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                loadEvents(); // Reload halaman agar kuota berkurang realtime
            });

        } else if (response.status === 409) { 
            // SUDAH DAFTAR
            Swal.fire({
                icon: 'warning',
                title: 'Sudah Terdaftar',
                text: 'Anda sudah terdaftar di event ini sebelumnya.',
            });
        } else {
            // ERROR LAIN (Misal Penuh dari sisi server)
            Swal.fire('Gagal', result.message, 'error');
        }

    } catch (error) {
        Swal.fire('Error', 'Gagal menghubungi server', 'error');
        console.error(error);
    }
}