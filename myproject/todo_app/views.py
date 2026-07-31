from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from rest_framework.authtoken.models import Token  

def landing(request):
    """Halaman landing untuk user yang belum login"""
    return render(request, 'todo_app/landing.html')


@login_required(login_url='/')
def dashboard(request):
    """Dashboard utama setelah login"""
    token, _ = Token.objects.get_or_create(user=request.user)
    return render(request, 'todo_app/index.html', {'user_token': token.key})

