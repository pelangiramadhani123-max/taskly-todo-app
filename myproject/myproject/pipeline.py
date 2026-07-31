from django.contrib.auth import get_user_model
from django.http import HttpResponseRedirect

User = get_user_model()

def check_existing_user(backend, user=None, *args, **kwargs):
    print("[DEBUG PIPELINE] check_existing_user berjalan")
    
    # Jika user sudah ditemukan (misal sudah pernah login Google sebelumnya)
    if user:
        print(f"User '{user.username}' sudah ada. Login dilanjutkan.")
        return None
    
    # Ambil email dari data Google
    email = kwargs.get('details', {}).get('email')
    print(f"Email mentah dari Google: '{email}'")
    
    if email:
        try:
            # Cek apakah email ini sudah ada di database
            existing_user = User.objects.get(email=email)
            print(f"Email DITEMUKAN di database sebagai user: '{existing_user.username}'. Login dilanjutkan.")
            # Izinkan login karena email sudah terdaftar
            return {'user': existing_user}
            
        except User.DoesNotExist:
            print(f"Email '{email}' TIDAK ada di database. Mengizinkan PEMBUATAN AKUN BARU via Google.")
            # Kembalikan None agar pipeline Django lanjut ke tahap berikutnya, 
            # yaitu 'social_core.pipeline.user.create_user' yang akan otomatis mendaftarkan user baru.
            return None
    
    print("Tidak ada email dari Google. Mengizinkan pipeline default.")
    return None