from django.db import models
from django.contrib.auth import get_user_model
import json

User = get_user_model()

class Session(models.Model):
    STATUS_CHOICES = (
        ('processing', 'Processing'),
        ('ai_completed', 'AI Processing Complete - Awaiting Review'),
        ('under_review', 'Under Tutor Review'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )
    
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tutor_sessions')
    student = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='student_sessions')
    title = models.CharField(max_length=200)
    transcript = models.TextField()
    video_file = models.FileField(upload_to='session_videos/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='processing')
    is_shared = models.BooleanField(default=False)
    shared_at = models.DateTimeField(null=True, blank=True)  # Track when session was shared
    
    # AI Generated Content (original from agents)
    ai_topics = models.JSONField(null=True, blank=True)  # Original AI-generated topics
    ai_summary = models.TextField(blank=True)  # Original AI-generated summary
    ai_progress_evaluation = models.TextField(blank=True)  # Original AI-generated progress
    ai_quiz_questions = models.JSONField(null=True, blank=True)  # Original AI-generated quiz
    ai_feedback = models.TextField(blank=True)  # Original AI-generated feedback
    
    # Tutor-Reviewed Content (final versions after tutor editing)
    topics = models.JSONField(null=True, blank=True)  # Final topics after tutor review
    summary = models.TextField(blank=True)  # Final summary after tutor review
    progress_evaluation = models.TextField(blank=True)  # Final progress after tutor review
    quiz_questions = models.JSONField(null=True, blank=True)  # Final quiz after tutor review
    feedback = models.TextField(blank=True)  # Final feedback after tutor review
    
    # Agent Processing Metadata
    agent_processing_logs = models.JSONField(null=True, blank=True)  # Logs from each agent
    ai_processing_logs = models.TextField(blank=True)  # Legacy field for compatibility
    tutor_reviewed_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.tutor.username}"
    
    @property
    def has_ai_outputs(self):
        return bool(self.ai_topics or self.ai_summary or self.ai_quiz_questions or self.ai_feedback)
    
    @property
    def needs_review(self):
        return self.status == 'ai_completed' and self.has_ai_outputs
    
    @property
    def is_reviewed(self):
        return self.status in ['completed'] and self.tutor_reviewed_at is not None

class SessionFile(models.Model):
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='files')
    file = models.FileField(upload_to='session_files/')
    file_type = models.CharField(max_length=50)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.session.title} - {self.file.name}"

class QuizAttempt(models.Model):
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='quiz_attempts')
    student = models.ForeignKey(User, on_delete=models.CASCADE)
    answers = models.JSONField()  # Store student answers
    score = models.FloatField(null=True, blank=True)
    completed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['session', 'student']
    
    def __str__(self):
        return f"{self.student.username} - {self.session.title}" 