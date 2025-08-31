from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Session, SessionFile, QuizAttempt

User = get_user_model()

class UserBasicSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'first_name', 'last_name', 'user_type', 'calendly_link')

class SessionFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionFile
        fields = ('id', 'file', 'file_type', 'uploaded_at')

class SessionSerializer(serializers.ModelSerializer):
    tutor = UserBasicSerializer(read_only=True)
    student = UserBasicSerializer(read_only=True)
    files = SessionFileSerializer(many=True, read_only=True)
    
    class Meta:
        model = Session
        fields = (
            'id', 'title', 'transcript', 'video_file', 'status', 'is_shared', 'shared_at',
            'topics', 'summary', 'progress_evaluation', 'quiz_questions', 'feedback',
            'tutor', 'student', 'files', 'created_at', 'updated_at', 'has_ai_outputs'
        )
        read_only_fields = (
            'id', 'status', 'topics', 'summary', 'progress_evaluation', 
            'quiz_questions', 'feedback', 'created_at', 'updated_at', 'has_ai_outputs'
        )
    
    def to_representation(self, instance):
        """
        Return AI-generated content if no tutor-reviewed content exists.
        This allows users to see AI outputs immediately after processing.
        """
        data = super().to_representation(instance)
        request = self.context.get('request')
        
        # If no tutor-reviewed content exists, show AI-generated content
        if not data['topics'] and instance.ai_topics:
            data['topics'] = instance.ai_topics
        
        if not data['summary'] and instance.ai_summary:
            data['summary'] = instance.ai_summary
            
        if not data['progress_evaluation'] and instance.ai_progress_evaluation:
            data['progress_evaluation'] = instance.ai_progress_evaluation
            
        if not data['quiz_questions'] and instance.ai_quiz_questions:
            data['quiz_questions'] = instance.ai_quiz_questions
            
        if not data['feedback'] and instance.ai_feedback:
            data['feedback'] = instance.ai_feedback
        
        # Add quiz attempt data for students
        if request and request.user.is_authenticated:
            try:
                quiz_attempt = instance.quiz_attempts.get(student=request.user)
                data['quiz_attempt'] = {
                    'score': quiz_attempt.score,
                    'completed_at': quiz_attempt.completed_at,
                    'attempted': True
                }
            except:
                data['quiz_attempt'] = {
                    'attempted': False,
                    'score': None,
                    'completed_at': None
                }
        
        return data

class SessionCreateSerializer(serializers.ModelSerializer):
    transcript = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = Session
        fields = ('title', 'transcript', 'video_file', 'student')
    
    def validate(self, data):
        """
        Ensure either transcript or video_file is provided
        """
        transcript = data.get('transcript', '').strip()
        video_file = data.get('video_file')
        
        if not transcript and not video_file:
            raise serializers.ValidationError(
                "Either a transcript or video file must be provided"
            )
        
        return data
    
    def create(self, validated_data):
        validated_data['tutor'] = self.context['request'].user
        
        # If no transcript provided but video file exists, set a placeholder
        if not validated_data.get('transcript', '').strip() and validated_data.get('video_file'):
            validated_data['transcript'] = '[Content will be extracted from video file]'
        
        return super().create(validated_data)

class SessionUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Session
        fields = ('title', 'summary', 'feedback', 'quiz_questions', 'is_shared', 'student', 'topics', 'progress_evaluation')

class QuizAttemptSerializer(serializers.ModelSerializer):
    student = UserBasicSerializer(read_only=True)
    session = SessionSerializer(read_only=True)
    
    class Meta:
        model = QuizAttempt
        fields = ('id', 'session', 'student', 'answers', 'score', 'completed_at')
        read_only_fields = ('id', 'completed_at')

class QuizSubmissionSerializer(serializers.Serializer):
    answers = serializers.JSONField()
    
    def validate_answers(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Answers must be a list")
        return value 