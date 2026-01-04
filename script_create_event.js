/* --- script_create_event.js --- */

// 1. CEK OTENTIKASI (Wajib Login Dulu)
const userId = localStorage.getItem('user_id');
const userRole = localStorage.getItem('user_role');

if (!userId || userRole !== 'mahasiswa') {
    // Jika belum login atau bukan mahasiswa, tendang ke login
    Swal.fire({
        icon: 'warning',
        title: 'Akses Ditolak',
        text: 'Silakan login sebagai Mahasiswa terlebih dahulu.',
        confirmButtonText: 'Ke Halaman Login'
    }).then(() => {
        window.location.href = 'login.html';
    });
}

// 2. LOGIKA UPLOAD GAMBAR & PREVIEW
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('poster');
const imagePreview = document.getElementById('imagePreview');
const uploadContent = document.getElementById('uploadContent');
const removeBtn = document.getElementById('removeImageBtn');

// Klik area -> Buka file explorer
uploadArea.addEventListener('click', () => fileInput.click());

// Saat file dipilih
fileInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        showPreview(file);
    }
});

function showPreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        imagePreview.src = e.target.result;
        imagePreview.style.display = 'block';
        uploadContent.style.display = 'none'; // Sembunyikan teks panduan
        removeBtn.style.display = 'flex'; // Munculkan tombol hapus
    }
    reader.readAsDataURL(file);
}

// Tombol Hapus Gambar
removeBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Mencegah klik tembus ke uploadArea
    fileInput.value = ""; // Reset input
    imagePreview.src = "";
    imagePreview.style.display = 'none';
    uploadContent.style.display = 'block'; // Munculkan teks lagi
    removeBtn.style.display = 'none';
});

// 3. LOGIKA SUBMIT FORM
const form = document.getElementById('formEvent');
const btnSimpan = document.getElementById('btnSimpan');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Animasi Loading
    btnSimpan.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengupload...';
    btnSimpan.style.opacity = '0.7';

    // Siapkan Data (FormData)
    const formData = new FormData();
    formData.append('nama_event', document.getElementById('nama_event').value);
    formData.append('tanggal', document.getElementById('tanggal').value);
    formData.append('lokasi', document.getElementById('lokasi').value);
    formData.append('kapasitas', document.getElementById('kapasitas').value);
    formData.append('deskripsi', document.getElementById('deskripsi').value);
    formData.append('pembuat_id', userId); // Ambil ID dari localStorage
    
    // Cek Gambar
    if (fileInput.files[0]) {
        formData.append('poster', fileInput.files[0]);
    }

    try {
        const response = await fetch('api_create_event.php', {
            method: 'POST',
            body: formData 
        });

        const result = await response.json();

        if (response.status === 201) {
            Swal.fire({
                icon: 'success',
                title: 'Berhasil Diajukan!',
                text: 'Event menunggu verifikasi Admin.',
                confirmButtonText: 'Kembali ke Beranda'
            }).then(() => {
                window.location.href = 'dashboard_mahasiswa.html';
            });
        } else {
            Swal.fire('Gagal', result.message, 'error');
        }

    } catch (error) {
        console.error(error);
        Swal.fire('Error', 'Gagal menghubungi server.', 'error');
    } finally {
        // Reset Tombol
        btnSimpan.innerHTML = '<i class="fas fa-paper-plane"></i> Ajukan Event';
        btnSimpan.style.opacity = '1';
    }
});