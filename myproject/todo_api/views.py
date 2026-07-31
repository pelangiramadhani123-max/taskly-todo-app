from rest_framework.views import APIView
from rest_framework.response import Response    
from rest_framework import status
from .serializers import TaskSerializer, CategorySerializer
from todo_app.models import Task, Category
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.contrib.auth import login as auth_login  
from django.shortcuts import redirect
from django.urls import reverse
from django.contrib.sessions.models import Session
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.http import HttpResponseRedirect
from social_django.utils import load_strategy, load_backend
from django.contrib.auth.forms import PasswordResetForm
from rest_framework.permissions import AllowAny
from django.contrib.auth import logout as django_logout 

class TaskListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tasks = Task.objects.filter(user=request.user)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def post(self, request):
        data = request.data.copy() 
        if request.FILES:
            for key, value in request.FILES.items():
                data[key] = value
        
        serializer = TaskSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        print("Validation Error:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TaskDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        return get_object_or_404(Task, pk=pk, user=user)

    def get(self, request, pk):
        task = self.get_object(pk, request.user)
        serializer = TaskSerializer(task)
        return Response(serializer.data)

    def put(self, request, pk):
        task = self.get_object(pk, request.user)
        data = request.data.copy()
        if request.FILES:
            for key, value in request.FILES.items():
                data[key] = value
        
        if data.get('remove_attachment') == 'true':
            if task.attachment:
                task.attachment.delete(save=False)
                task.attachment = None
                task.save()
            data.pop('remove_attachment', None)
            data.pop('attachment', None)

        serializer = TaskSerializer(task, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        task = self.get_object(pk, request.user)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class CategoryListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        categories = Category.objects.filter(user=request.user)
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CategoryDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        return get_object_or_404(Category, pk=pk, user=user)

    def get(self, request, pk):
        category = self.get_object(pk, request.user)
        serializer = CategorySerializer(category)
        return Response(serializer.data)

    def put(self, request, pk):
        category = self.get_object(pk, request.user)
        serializer = CategorySerializer(category, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        category = self.get_object(pk, request.user)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# AUTH VIEWS
class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        password2 = request.data.get('password2')
        
        if not email or not password or not username:
            return Response(
                {'error': 'Email, username, and password are required.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        if password != password2:
            return Response(
                {'error': 'Passwords do not match.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(email=email).exists():
            return Response(
                {'error': 'Email already exists.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(username=username).exists():
            return Response(
                {'error': 'Username already exists.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.create_user(
            username=username, 
            email=email, 
            password=password
        )
        
        token, _ = Token.objects.get_or_create(user=user)
        auth_login(request, user)  

        default_cats = [
            ('Pribadi', '#4DA6FF'), 
            ('Kerja', '#A78BFA'), 
            ('Belanja', '#FFB340'),
            ('Kesehatan', '#FF6B9D'), 
            ('Belajar', '#00E5A0')
        ]
        for name, color in default_cats:
            Category.objects.get_or_create(name=name, color=color, user=user)
        
        return Response({
            'token': token.key, 
            'username': user.username, 
            'email': user.email
        }, status=status.HTTP_201_CREATED)
    

class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        
        if not email or not password:
            return Response(
                {'error': 'Email and password are required.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'error': 'Invalid email or password.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = authenticate(username=user.username, password=password)
        
        if user is not None:
            token, _ = Token.objects.get_or_create(user=user)
            auth_login(request, user) 
            return Response({
                'token': token.key, 
                'username': user.username, 
                'email': user.email
            }, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'Invalid email or password.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

def google_login_redirect(request):
    return redirect(reverse('social:begin', kwargs={'backend': 'google-oauth2'}))

def google_oauth_start(request):
    # Load strategy dan backend
    strategy = load_strategy(request)
    backend = load_backend(strategy, 'google-oauth2', redirect_uri=None)
    
    # Redirect ke Google OAuth
    return HttpResponseRedirect(backend.auth_url())

class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = request.data.get('email')
        
        if not email:
            return Response({'error': 'Email wajib diisi'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Gunakan form bawaan Django untuk keamanan dan validasi
        form = PasswordResetForm(data={'email': email})
        
        if form.is_valid():
            # form.save() akan membuat token dan mengirim email
            form.save(
                request=request,
                use_https=request.is_secure(),
                from_email='noreply@taskly.com', # Bisa diganti email domain Anda
            )
            return Response({
                'message': 'Jika email terdaftar, link reset password telah dikirim. (Cek terminal untuk link di mode development)'
            }, status=status.HTTP_200_OK)
        
        # Untuk keamanan, jangan beri tahu user apakah email ada atau tidak
        return Response({
            'message': 'Jika email terdaftar, link reset password telah dikirim.'
        }, status=status.HTTP_200_OK)

@method_decorator(csrf_exempt, name='dispatch')
class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []  # Tidak perlu autentikasi untuk logout

    def post(self, request):
        # Hapus sesi dari database
        if request.session.session_key:
            Session.objects.filter(session_key=request.session.session_key).delete()
        
        # Logout Django
        django_logout(request)
        request.session.flush()
        
        # Hapus cookie
        response = Response({"message": "Berhasil logout"}, status=status.HTTP_200_OK)
        response.delete_cookie('sessionid', path='/')
        response.delete_cookie('csrftoken', path='/')
        
        return response