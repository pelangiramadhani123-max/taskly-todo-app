from django.urls import path, include
from . import views

app_name = 'todo_api'

urlpatterns = [
    # Route untuk LIST dan CREATE
    path('tasks/', views.TaskListCreateView.as_view(), name='task-list-create'),
    
    # Route untuk DETAIL, UPDATE, dan DELETE
    path('tasks/<int:pk>/', views.TaskDetailView.as_view(), name='task-detail'),
    
    # Route Kategori
    path('categories/', views.CategoryListCreateView.as_view(), name='category-list-create'),
    path('categories/<int:pk>/', views.CategoryDetailView.as_view(), name='category-detail'),
    
    # Route Auth
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'), 
    
    # Custom Google Login Redirect
    path('auth/google/login/', views.google_login_redirect, name='google-login-redirect'),
    path('auth/forgot-password/', views.ForgotPasswordView.as_view(), name='forgot-password')
]