from django.contrib import admin
from .models import Session, SessionFile, QuizAttempt

@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ('title', 'tutor', 'student', 'status', 'is_shared', 'created_at')
    list_filter = ('status', 'is_shared', 'created_at')
    search_fields = ('title', 'tutor__username', 'student__username')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(SessionFile)
class SessionFileAdmin(admin.ModelAdmin):
    list_display = ('session', 'file_type', 'uploaded_at')
    list_filter = ('file_type', 'uploaded_at')

@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ('session', 'student', 'score', 'completed_at')
    list_filter = ('completed_at',)
    readonly_fields = ('completed_at',) 