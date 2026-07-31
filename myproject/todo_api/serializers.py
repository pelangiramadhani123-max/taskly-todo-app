from rest_framework import serializers
from todo_app.models import Task, Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'color']

class TaskSerializer(serializers.ModelSerializer):
    # Detail kategori (read-only)
    category_detail = CategorySerializer(source='category', read_only=True)
    
    # ID kategori (write-only, bisa null)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category', 
        write_only=True, 
        allow_null=True,
        required=False
    )
    
    attachment = serializers.FileField(
        required=False, 
        allow_null=True, 
        use_url=True # return URL lengkap
    )

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'category_id', 'category_detail', 
            'priority', 'attachment', 'due_date', 'is_completed', 'is_alarm', 'created_at'
        ]
        read_only_fields = ['created_at']