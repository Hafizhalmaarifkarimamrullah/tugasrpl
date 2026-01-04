/* --- script_edit_profile.js (VERSI BENAR) --- */

// 1. CEK KEAMANAN (SECURITY CHECK)
const userId = localStorage.getItem('user_id');

// Jika tidak ada ID, tendang ke login
if (!userId || userId === 'undefined' || userId === 'null') {
    alert("Sesi Anda berakhir. Silakan login kembali.");
    window.location.href = 'login.html';
    throw new Error("Stop Execution");
}

// 2. TAMPILKAN HALAMAN (MENGATASI LAYAR KOSONG)
// Pastikan elemen dengan id="mainContainer" ada di edit_profile.html
const container = document.getElementById('mainContainer');
if (container) {
    container.style.display = 'block';
}

// 3. LOAD DATA SAAT HALAMAN SIAP
document.addEventListener('DOMContentLoaded', async () => {
    
    // Fitur: Atur tombol 'Kembali' sesuai role
    const userRole = localStorage.getItem('user_role');
    const backBtn = document.querySelector('.back-btn');
    if (userRole === 'admin' && backBtn) {
        backBtn.href = 'dashboard_admin.html';
    }

    try {
        console.log("Memuat data untuk User ID:", userId);
        
        // Panggil API Get Profile
        const response = await fetch('api_get_profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: userId })
        });
        
        const result = await response.json();

        if (response.status === 200) {
            // Isi form dengan data lama
            document.getElementById('nim').value = result.data.nim || '';
            document.getElementById('email').value = result.data.email || '';
            document.getElementById('nama').value = result.data.nama_lengkap || '';
            
            // Set dropdown jurusan jika datanya ada
            if (result.data.jurusan) {
                document.getElementById('jurusan').value = result.data.jurusan;
            }
        } else {
            console.error("Gagal memuat data:", result.message);
        }
    } catch (error) {
        console.error("Error Koneksi:", error);
    }
});

// 4. SIMPAN PERUBAHAN
const form = document.getElementById('formEdit');
const btnSimpan = document.getElementById('btnSimpan');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Efek Loading
    const textAsli = btnSimpan.innerHTML;
    btnSimpan.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';
    btnSimpan.disabled = true;
    
    const dataUpdate = {
        id: parseInt(userId), 
        nama: document.getElementById('nama').value,
        jurusan: document.getElementById('jurusan').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch('api_edit_profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataUpdate)
        });

        const result = await response.json();

        if (response.status === 200) {
            // Update nama di localStorage agar header dashboard berubah
            localStorage.setItem('user_nama', dataUpdate.nama);

            Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: 'Profil diperbarui.',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                // Redirect Sesuai Role
                const role = localStorage.getItem('user_role');
                if (role === 'admin') {
                    window.location.href = 'dashboard_admin.html';
                } else {
                    window.location.href = 'dashboard_mahasiswa.html';
                }
            });
        } else {
            Swal.fire('Gagal', result.message, 'error');
        }

    } catch (error) {
        console.error(error);
        Swal.fire('Error', 'Gagal koneksi server', 'error');
    } finally {
        btnSimpan.innerHTML = textAsli;
        btnSimpan.disabled = false;
    }
});