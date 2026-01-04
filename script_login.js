const form = document.getElementById('formLogin');
const btn = document.getElementById('btnLogin');
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');

// 1. Fitur Lihat Password
togglePassword.addEventListener('click', function () {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    this.classList.toggle('fa-eye-slash');
});

// 2. Handle Login Submit
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    btn.classList.add('loading');

    const dataLogin = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch('api_login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataLogin)
        });

        const result = await response.json();

        if (response.status === 200) {
            // LOGIN SUKSES
            
            // --- BAGIAN PENTING YANG DIPERBAIKI ---
            // Kita wajib menyimpan ID User agar bisa dipakai saat Buat Event / Edit Profil
            localStorage.setItem('user_id', result.data.id); 
            localStorage.setItem('user_nim', result.data.nim);
            localStorage.setItem('user_nama', result.data.nama);
            localStorage.setItem('user_role', result.data.role);

            Swal.fire({
                icon: 'success',
                title: 'Login Berhasil!',
                text: `Selamat datang kembali, ${result.data.nama}`,
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                if (result.data.role === 'admin') {
                    window.location.href = 'dashboard_admin.html'; 
                } else {
                    window.location.href = 'dashboard_mahasiswa.html';
                }
            });

        } else {
            Swal.fire({
                icon: 'error',
                title: 'Gagal Masuk',
                text: result.message
            });
        }

    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Server Error',
            text: 'Gagal menghubungi server database.'
        });
        console.error('Error:', error);
    } finally {
        btn.innerHTML = 'Masuk';
        btn.classList.remove('loading');
    }
});