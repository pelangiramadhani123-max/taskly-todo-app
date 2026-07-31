from django.contrib import admin
from .models import Task, Category

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'color', 'user')
    list_filter = ('user',)
    search_fields = ('name',)
    ordering = ('name',)


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'category', 'priority', 'is_completed', 'user', 'created_at')
    list_filter = ('category', 'priority', 'is_completed', 'user')
    search_fields = ('title', 'description')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)
    fieldsets = (
        ('Informasi Tugas', {
            'fields': ('title', 'description', 'category', 'priority')
        }),
        ('Status', {
            'fields': ('is_completed', 'is_alarm')
        }),
        ('Tanggal', {
            'fields': ('due_date', 'created_at')
        }),
        ('User', {
            'fields': ('user',)
        }),
    )