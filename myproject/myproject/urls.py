from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponseRedirect

def start_google_oauth(request):
    from social_django.utils import load_strategy, load_backend
    from django.contrib.auth import logout as django_logout
    from django.contrib.sessions.models import Session  # <-- Import ini

    print("[DEBUG] Memulai Google OAuth...")
    print(f" User saat ini: {request.user}")
    print(f"Session Key: {request.session.session_key}")

    # NUCLEAR OPTION: Hancurkan sesi dari database secara paksa
    if request.session.session_key:
        Session.objects.filter(session_key=request.session.session_key).delete()
        print("Sesi lama dihapus dari database.")
    
    request.session.flush()
    django_logout(request)

    strategy = load_strategy(request)
    correct_redirect_uri = request.build_absolute_uri('/complete/google-oauth2/')
    backend = load_backend(strategy, 'google-oauth2', redirect_uri=correct_redirect_uri)
    
    response = HttpResponseRedirect(backend.auth_url())
    response.delete_cookie('sessionid', path='/')
    response.delete_cookie('csrftoken', path='/')
    
    return response

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Prioritas mutlak untuk memulai login
    path('login/google-oauth2/', start_google_oauth, name='start_google_oauth'),
    
    # Django Auth (untuk Forgot Password)
    path('auth/', include('django.contrib.auth.urls')),
    
    # API URLs
    path('api/', include('todo_api.urls', namespace='todo_api')),
    
    # Social Auth URLs (untuk menangani callback /complete/google-oauth2/)
    path('', include('social_django.urls', namespace='social')),
    
    # App URLs (todo_app) - TARUH DI PALING BAWAH
    path('', include('todo_app.urls', namespace='todo_app')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)