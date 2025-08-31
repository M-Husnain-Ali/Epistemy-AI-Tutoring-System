from django.urls import path
from . import views

urlpatterns = [
    # Health check
    path('health/', views.health_check, name='health_check'),
    
    # Session Management
    path('upload-session/', views.upload_session, name='upload_session'),
    path('tutor/sessions/', views.tutor_sessions, name='tutor_sessions'),
    path('student/sessions/', views.student_sessions, name='student_sessions'),
    path('session/<int:session_id>/', views.session_detail, name='session_detail'),
    
    # Agentic AI Review Workflow
    path('session/<int:session_id>/review/', views.session_review, name='session_review'),
    path('session/<int:session_id>/submit-review/', views.submit_review, name='submit_review'),
    path('session/<int:session_id>/accept-ai/', views.accept_ai_content, name='accept_ai_content'),
    path('session/<int:session_id>/reprocess/', views.reprocess_session, name='reprocess_session'),
    path('tutor/pending-reviews/', views.tutor_pending_reviews, name='tutor_pending_reviews'),
    
    # Progress Tracking
    path('student/<int:student_id>/progress/', views.student_progress, name='student_progress'),
    path('session/<int:session_id>/compare/', views.compare_sessions, name='compare_sessions'),
    
    # Sharing and Export
    path('session/<int:session_id>/share/', views.share_session, name='share_session'),
    path('export/<int:session_id>/pdf/', views.export_session_pdf, name='export_session_pdf'),
    
    # Quiz Functionality
    path('session/<int:session_id>/quiz/submit/', views.submit_quiz, name='submit_quiz'),
] 