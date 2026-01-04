/* --- script_register.js --- */

// Mengambil elemen dari HTML
const form = document.getElementById('formRegister');
const btn = document.getElementById('btnDaftar');

// Menambahkan Event Listener saat tombol ditekan
form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Mencegah halaman reload

    // 1. Ubah tombol jadi loading
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    btn.classList.add('loading');

    // 2. Ambil data dari form
    const dataUser = {
        nim: document.getElementById('nim').value,
        nama: document.getElementById('nama').value,
        jurusan: document.getElementById('jurusan').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };

    try {
        // 3. Kirim ke API_REGISTER.PHP
        const response = await fetch('api_register.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataUser)
        });

        const result = await response.json();

        // 4. Cek Hasilnya
        if (response.status === 201) {
            // SUKSES
            Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: result.message,
                background: '#fff',
                backdrop: `rgba(0,0,123,0.4)`
            });
            form.reset(); // Kosongkan form
        } else {
            // GAGAL (Email kembar / Error lain)
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: result.message
            });
        }

    } catch (error) {
        // Error Koneksi
        Swal.fire({
            icon: 'error',
            title: 'Server Error',
            text: 'Gagal menghubungi server database.'
        });
        console.error('Error:', error);
    } finally {
        // Balikin tombol seperti semula
        btn.innerHTML = 'Daftar Sekarang';
        btn.classList.remove('loading');
    }
});