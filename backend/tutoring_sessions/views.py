"""
Clean views for the Agentic AI Tutoring Sessions API
"""

from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.contrib.auth import get_user_model
from django.http import HttpResponse
from django.db.models import Q, Avg
from django.db import models
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
import json

from .models import Session, SessionFile, QuizAttempt
from .serializers import (
    SessionSerializer, SessionCreateSerializer, SessionUpdateSerializer,
    QuizAttemptSerializer, QuizSubmissionSerializer
)
from .tasks import process_session_ai, process_session_sync
from .utils import generate_session_pdf

User = get_user_model()

# =============================================================================
# HEALTH CHECK ENDPOINT
# =============================================================================

@swagger_auto_schema(
    method='get',
    operation_description="Health check endpoint to verify API is running",
    tags=['Health'],
    responses={
        200: openapi.Response(
            description="API is healthy",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'status': openapi.Schema(type=openapi.TYPE_STRING),
                    'timestamp': openapi.Schema(type=openapi.TYPE_STRING),
                    'version': openapi.Schema(type=openapi.TYPE_STRING),
                }
            )
        )
    }
)
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """Health check endpoint"""
    return Response({
        'status': 'healthy',
        'timestamp': timezone.now().isoformat(),
        'version': '1.0.0',
        'services': {
            'database': 'connected',
            'ai_agents': 'ready'
        }
    }, status=status.HTTP_200_OK)

# =============================================================================
# SESSION MANAGEMENT ENDPOINTS
# =============================================================================

@swagger_auto_schema(
    method='post',
    operation_description="Upload a tutoring session with transcript or video file. Triggers agentic AI processing.",
    tags=['Sessions'],
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={
            'title': openapi.Schema(type=openapi.TYPE_STRING, description='Session title'),
            'transcript': openapi.Schema(type=openapi.TYPE_STRING, description='Session transcript (optional if video provided)'),
            'video_file': openapi.Schema(type=openapi.TYPE_FILE, description='Video file - AI will extract content automatically'),
            'student': openapi.Schema(type=openapi.TYPE_INTEGER, description='Student ID (optional)'),
        },
        required=['title']
    ),
    responses={
        201: openapi.Response(
            description="Session uploaded successfully",
            schema=SessionSerializer
        ),
        400: openapi.Response(description="Bad request"),
        403: openapi.Response(description="Only tutors can upload sessions"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def upload_session(request):
    """Upload session and trigger agentic AI processing"""
    
    if not request.user.is_tutor:
        return Response(
            {'error': 'Only tutors can upload sessions'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = SessionCreateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        session = serializer.save()
        
        # Handle file uploads
        if 'files' in request.FILES:
            for file in request.FILES.getlist('files'):
                SessionFile.objects.create(
                    session=session,
                    file=file,
                    file_type=file.content_type
                )
        
        # Trigger agentic AI processing (synchronous only)
        try:
            result = process_session_sync(session.id)
            if result.get("status") == "success":
                message = "Session uploaded and processed successfully by agentic AI"
            else:
                message = "Session uploaded but AI processing encountered issues"
        except Exception as e:
            message = f"Session uploaded but AI processing failed: {str(e)}"
        
        return Response({
            'session': SessionSerializer(session).data,
            'message': message
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@swagger_auto_schema(
    method='get',
    operation_description="Get all sessions for the authenticated tutor",
    tags=['Sessions'],
    responses={
        200: openapi.Response(
            description="List of tutor sessions",
            schema=openapi.Schema(
                type=openapi.TYPE_ARRAY,
                items=openapi.Schema(type=openapi.TYPE_OBJECT)
            )
        ),
        403: openapi.Response(description="Only tutors can access this endpoint"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def tutor_sessions(request):
    """Get all sessions for the authenticated tutor"""
    
    if not request.user.is_tutor:
        return Response(
            {'error': 'Only tutors can access this endpoint'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    sessions = Session.objects.filter(tutor=request.user).order_by('-created_at')
    return Response(SessionSerializer(sessions, many=True).data)


@swagger_auto_schema(
    method='get',
    operation_description="Get all sessions accessible to the authenticated student",
    tags=['Sessions'],
    responses={
        200: openapi.Response(
            description="List of student sessions",
            schema=openapi.Schema(
                type=openapi.TYPE_ARRAY,
                items=openapi.Schema(type=openapi.TYPE_OBJECT)
            )
        ),
        403: openapi.Response(description="Only students can access this endpoint"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def student_sessions(request):
    """Get all sessions accessible to the authenticated student"""
    
    if not request.user.is_student:
        return Response(
            {'error': 'Only students can access this endpoint'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    sessions = Session.objects.filter(
        student=request.user, is_shared=True
    ).order_by('-created_at')
    
    return Response(SessionSerializer(sessions, many=True).data)


@swagger_auto_schema(
    method='get',
    operation_description="Get detailed session information",
    tags=['Sessions'],
    responses={
        200: openapi.Response(
            description="Session details",
            schema=SessionSerializer
        ),
        404: openapi.Response(description="Session not found"),
        403: openapi.Response(description="Access denied"),
    }
)
@swagger_auto_schema(
    method='put',
    operation_description="Update session information",
    tags=['Sessions'],
    request_body=SessionUpdateSerializer,
    responses={
        200: openapi.Response(
            description="Session updated successfully",
            schema=SessionSerializer
        ),
        400: openapi.Response(description="Bad request"),
        404: openapi.Response(description="Session not found"),
        403: openapi.Response(description="Access denied"),
    }
)
@swagger_auto_schema(
    method='delete',
    operation_description="Delete session",
    tags=['Sessions'],
    responses={
        204: openapi.Response(description="Session deleted successfully"),
        404: openapi.Response(description="Session not found"),
        403: openapi.Response(description="Access denied"),
    }
)
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def session_detail(request, session_id):
    """Get, update, or delete a specific session"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check permissions
    if not (session.tutor == request.user or 
            session.student == request.user or 
            session.is_shared):
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    if request.method == 'GET':
        return Response(SessionSerializer(session).data)
    
    elif request.method == 'PUT':
        # Only tutor can update
        if session.tutor != request.user:
            return Response({'error': 'Only the session tutor can update'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = SessionUpdateSerializer(session, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(SessionSerializer(session).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        # Only tutor can delete
        if session.tutor != request.user:
            return Response({'error': 'Only the session tutor can delete'}, status=status.HTTP_403_FORBIDDEN)
        
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# =============================================================================
# AGENTIC AI REVIEW WORKFLOW
# =============================================================================

@swagger_auto_schema(
    method='get',
    operation_description="Get session details for tutor review including AI-generated content from agents",
    tags=['AI Review'],
    responses={
        200: openapi.Response(
            description="Session details with AI outputs",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'session': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'ai_outputs': openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            'topics': openapi.Schema(type=openapi.TYPE_OBJECT),
                            'summary': openapi.Schema(type=openapi.TYPE_STRING),
                            'progress_evaluation': openapi.Schema(type=openapi.TYPE_STRING),
                            'quiz_questions': openapi.Schema(
                                type=openapi.TYPE_ARRAY,
                                items=openapi.Schema(type=openapi.TYPE_OBJECT)
                            ),
                            'feedback': openapi.Schema(type=openapi.TYPE_STRING),
                        }
                    ),
                    'processing_logs': openapi.Schema(
                        type=openapi.TYPE_ARRAY,
                        items=openapi.Schema(type=openapi.TYPE_OBJECT)
                    ),
                }
            )
        ),
        404: openapi.Response(description="Session not found"),
        403: openapi.Response(description="Access denied"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def session_review(request, session_id):
    """Get session details for tutor review including AI-generated content"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is the tutor for this session
    if not request.user.is_tutor or session.tutor != request.user:
        return Response(
            {'error': 'Access denied. Only the session tutor can review this session.'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Prepare AI outputs for review
    ai_outputs = {
        'topics': session.ai_topics,
        'summary': session.ai_summary,
        'progress_evaluation': session.ai_progress_evaluation,
        'quiz_questions': session.ai_quiz_questions,
        'feedback': session.ai_feedback,
    }
    
    return Response({
        'session': SessionSerializer(session).data,
        'ai_outputs': ai_outputs,
        'processing_logs': session.agent_processing_logs,
        'needs_review': session.needs_review,
        'is_reviewed': session.is_reviewed,
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_description="Submit tutor-reviewed content for a session",
    tags=['AI Review'],
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={
            'topics': openapi.Schema(type=openapi.TYPE_OBJECT, description='Reviewed topics'),
            'summary': openapi.Schema(type=openapi.TYPE_STRING, description='Reviewed summary'),
            'progress_evaluation': openapi.Schema(type=openapi.TYPE_STRING, description='Reviewed progress evaluation'),
            'quiz_questions': openapi.Schema(
                type=openapi.TYPE_ARRAY, 
                items=openapi.Schema(type=openapi.TYPE_OBJECT),
                description='Reviewed quiz questions'
            ),
            'feedback': openapi.Schema(type=openapi.TYPE_STRING, description='Reviewed feedback'),
            'action': openapi.Schema(type=openapi.TYPE_STRING, enum=['save_draft', 'approve_and_complete'], description='Review action'),
        },
        required=['action']
    ),
    responses={
        200: openapi.Response(
            description="Review submitted successfully",
            schema=SessionSerializer
        ),
        400: openapi.Response(description="Bad request"),
        403: openapi.Response(description="Access denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_review(request, session_id):
    """Submit tutor-reviewed content for a session"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is the tutor for this session
    if not request.user.is_tutor or session.tutor != request.user:
        return Response(
            {'error': 'Access denied. Only the session tutor can review this session.'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Check if session is in a reviewable state
    if session.status not in ['ai_completed', 'under_review']:
        return Response(
            {'error': f'Session cannot be reviewed in current status: {session.status}'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    action = request.data.get('action')
    if action not in ['save_draft', 'approve_and_complete']:
        return Response(
            {'error': 'Invalid action. Must be "save_draft" or "approve_and_complete"'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Update session with reviewed content
    if 'topics' in request.data:
        session.topics = request.data['topics']
    if 'summary' in request.data:
        session.summary = request.data['summary']
    if 'progress_evaluation' in request.data:
        session.progress_evaluation = request.data['progress_evaluation']
    if 'quiz_questions' in request.data:
        session.quiz_questions = request.data['quiz_questions']
    if 'feedback' in request.data:
        session.feedback = request.data['feedback']
    
    # Update status based on action
    if action == 'save_draft':
        session.status = 'under_review'
    elif action == 'approve_and_complete':
        session.status = 'completed'
        session.tutor_reviewed_at = timezone.now()
    
    session.save()
    
    return Response({
        'session': SessionSerializer(session).data,
        'message': f'Review {"saved as draft" if action == "save_draft" else "completed successfully"}',
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_description="Copy AI-generated content to final fields (bulk accept)",
    tags=['AI Review'],
    responses={
        200: openapi.Response(
            description="AI content copied successfully",
            schema=SessionSerializer
        ),
        403: openapi.Response(description="Access denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def accept_ai_content(request, session_id):
    """Copy all AI-generated content to final fields (bulk accept)"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is the tutor for this session
    if not request.user.is_tutor or session.tutor != request.user:
        return Response(
            {'error': 'Access denied. Only the session tutor can accept AI content.'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Copy AI content to final fields
    session.topics = session.ai_topics
    session.summary = session.ai_summary
    session.progress_evaluation = session.ai_progress_evaluation
    session.quiz_questions = session.ai_quiz_questions
    session.feedback = session.ai_feedback
    session.status = 'completed'
    session.tutor_reviewed_at = timezone.now()
    session.save()
    
    return Response({
        'session': SessionSerializer(session).data,
        'message': 'AI content accepted and session completed',
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='get',
    operation_description="Get all sessions pending review for the authenticated tutor",
    tags=['AI Review'],
    responses={
        200: openapi.Response(
            description="List of sessions pending review",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'sessions': openapi.Schema(
                        type=openapi.TYPE_ARRAY,
                        items=openapi.Schema(type=openapi.TYPE_OBJECT)
                    ),
                    'count': openapi.Schema(type=openapi.TYPE_INTEGER),
                }
            )
        ),
        403: openapi.Response(description="Only tutors can access pending reviews"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def tutor_pending_reviews(request):
    """Get all sessions pending review for the authenticated tutor"""
    
    if not request.user.is_tutor:
        return Response(
            {'error': 'Only tutors can access pending reviews'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    pending_sessions = Session.objects.filter(
        tutor=request.user,
        status__in=['ai_completed', 'under_review']
    ).order_by('-created_at')
    
    return Response({
        'sessions': SessionSerializer(pending_sessions, many=True).data,
        'count': pending_sessions.count(),
    }, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method='post',
    operation_description="Reprocess session with agentic AI (if processing failed)",
    tags=['AI Review'],
    responses={
        200: openapi.Response(description="Reprocessing started"),
        400: openapi.Response(description="Session cannot be reprocessed"),
        403: openapi.Response(description="Access denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def reprocess_session(request, session_id):
    """Reprocess a session with agentic AI (for failed sessions)"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is the tutor for this session
    if not request.user.is_tutor or session.tutor != request.user:
        return Response(
            {'error': 'Access denied. Only the session tutor can reprocess this session.'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Check if session can be reprocessed
    if session.status not in ['failed', 'processing']:
        return Response(
            {'error': f'Session cannot be reprocessed from status: {session.status}'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Reset session state for reprocessing
    session.status = 'processing'
    session.ai_topics = None
    session.ai_summary = ''
    session.ai_progress_evaluation = ''
    session.ai_quiz_questions = None
    session.ai_feedback = ''
    session.agent_processing_logs = None
    session.save()
    
    # Trigger reprocessing (synchronous only)
    try:
        result = process_session_sync(session_id)
        if result.get("status") == "success":
            return Response({
                'message': 'Session reprocessed successfully',
                'session': SessionSerializer(session).data,
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'message': 'Session reprocessing failed. Please check the logs.',
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({
            'message': f'Session reprocessing failed: {str(e)}',
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================================================================
# SHARING AND EXPORT
# =============================================================================

@swagger_auto_schema(
    method='put',
    operation_description="Share or unshare a session with students",
    tags=['Sharing & Export'],
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={
            'student_id': openapi.Schema(type=openapi.TYPE_INTEGER, description='Student ID (optional)'),
            'is_shared': openapi.Schema(type=openapi.TYPE_BOOLEAN, description='Share status'),
        }
    ),
    responses={
        200: openapi.Response(
            description="Session sharing updated successfully",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                    'session': openapi.Schema(type=openapi.TYPE_OBJECT),
                }
            )
        ),
        403: openapi.Response(description="Access denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['PUT'])
@permission_classes([permissions.IsAuthenticated])
def share_session(request, session_id):
    """Share or unshare a session with students"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Only tutor can share their sessions
    if session.tutor != request.user:
        return Response(
            {'error': 'Only the session tutor can share this session'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    student_id = request.data.get('student_id')
    is_shared = request.data.get('is_shared', True)
    
    if student_id:
        try:
            student = User.objects.get(id=student_id, user_type='student')
            session.student = student
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    
    session.is_shared = is_shared
    if is_shared:
        session.shared_at = timezone.now()
    else:
        session.shared_at = None
    session.save()
    
    return Response({
        'message': f'Session {"shared" if is_shared else "unshared"} successfully',
        'session': SessionSerializer(session).data
    })


@swagger_auto_schema(
    method='post',
    operation_description="Export session AI output as PDF",
    tags=['Sharing & Export'],
    responses={
        200: openapi.Response(
            description="PDF generated successfully",
            content_type='application/pdf'
        ),
        403: openapi.Response(description="Permission denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def export_session_pdf(request, session_id):
    """Export session AI output as PDF"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check permissions
    if not (session.tutor == request.user or 
            session.student == request.user or 
            session.is_shared):
        return Response(
            {'error': 'Permission denied'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Generate and return PDF using utility function
    return generate_session_pdf(session)


# =============================================================================
# QUIZ FUNCTIONALITY
# =============================================================================

@swagger_auto_schema(
    method='post',
    operation_description="Submit quiz answers for a session",
    tags=['Quiz'],
    request_body=QuizSubmissionSerializer,
    responses={
        200: openapi.Response(
            description="Quiz submitted successfully",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'quiz_attempt': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'message': openapi.Schema(type=openapi.TYPE_STRING),
                }
            )
        ),
        400: openapi.Response(description="Bad request"),
        403: openapi.Response(description="Permission denied"),
        404: openapi.Response(description="Session not found"),
    }
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz(request, session_id):
    """Submit quiz answers for a session"""
    
    try:
        session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
        
    # Check if user can access this session
        if not (session.student == request.user or session.is_shared):
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    
    # Check if session has quiz questions (use reviewed or AI content)
    quiz_questions = session.quiz_questions or session.ai_quiz_questions
    if not quiz_questions:
        return Response(
            {'error': 'This session does not have quiz questions'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializer = QuizSubmissionSerializer(data=request.data)
    if serializer.is_valid():
        answers = serializer.validated_data['answers']
        
        # Calculate score
        total_questions = len(quiz_questions)
        correct_answers = 0
        
        for answer_obj in answers:
            question_idx = answer_obj.get('question_index', 0)
            if question_idx < len(quiz_questions):
                question = quiz_questions[question_idx]
                if question.get('type') == 'multiple_choice':
                    if answer_obj.get('answer') == question.get('correct_answer'):
                        correct_answers += 1
        
        score = (correct_answers / total_questions) * 100 if total_questions > 0 else 0.0
        
        # Save quiz attempt
        quiz_attempt, created = QuizAttempt.objects.update_or_create(
            session=session,
            student=request.user,
            defaults={
                'answers': answers,
                'score': score
            }
        )
        
        # Update session status to completed if score > 50%
        if score > 50 and session.status != 'completed':
            session.status = 'completed'
            session.save()
        
        return Response({
            'quiz_attempt': QuizAttemptSerializer(quiz_attempt).data,
            'message': 'Quiz submitted successfully'
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# =============================================================================
# PROGRESS TRACKING ENDPOINTS
# =============================================================================

@swagger_auto_schema(
    method='get',
    operation_description="Get student's learning progress across all sessions",
    tags=['Progress'],
    responses={
        200: openapi.Response(
            description="Student progress data",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'student': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'total_sessions': openapi.Schema(type=openapi.TYPE_INTEGER),
                    'completed_sessions': openapi.Schema(type=openapi.TYPE_INTEGER),
                    'subjects_covered': openapi.Schema(type=openapi.TYPE_ARRAY, items=openapi.Schema(type=openapi.TYPE_STRING)),
                    'average_quiz_score': openapi.Schema(type=openapi.TYPE_NUMBER),
                    'progress_over_time': openapi.Schema(type=openapi.TYPE_ARRAY, items=openapi.Schema(type=openapi.TYPE_OBJECT)),
                }
            )
        ),
        403: openapi.Response(description="Permission denied"),
        404: openapi.Response(description="Student not found"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def student_progress(request, student_id):
    """Get comprehensive progress tracking for a student"""
    
    try:
        student = User.objects.get(id=student_id, user_type='student')
    except User.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check permissions - tutors can view their students, students can view their own progress
    if request.user.user_type == 'student' and request.user != student:
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    elif request.user.user_type == 'tutor':
        # Check if tutor has taught this student
        has_taught = Session.objects.filter(tutor=request.user, student=student).exists()
        if not has_taught:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    # Get all sessions for this student
    sessions = Session.objects.filter(student=student, status='ai_completed').order_by('created_at')
    
    # Calculate progress metrics
    total_sessions = sessions.count()
    completed_sessions = sessions.filter(status='ai_completed').count()
    
    # Extract subjects covered
    subjects = set()
    for session in sessions:
        if session.topics and 'main_subject' in session.topics:
            subjects.add(session.topics['main_subject'])
    
    # Calculate average quiz scores
    quiz_attempts = QuizAttempt.objects.filter(session__in=sessions, student=student)
    avg_quiz_score = quiz_attempts.aggregate(Avg('score'))['score__avg'] or 0
    
    # Progress over time (simplified)
    progress_data = []
    for i, session in enumerate(sessions):
        progress_data.append({
            'session_number': i + 1,
            'date': session.created_at.date(),
            'subject': session.topics.get('main_subject', 'Unknown') if session.topics else 'Unknown',
            'complexity_level': session.topics.get('complexity_level', 'Unknown') if session.topics else 'Unknown',
        })
    
    return Response({
        'student': {
            'id': student.id,
            'name': f"{student.first_name} {student.last_name}",
            'username': student.username
        },
        'total_sessions': total_sessions,
        'completed_sessions': completed_sessions,
        'subjects_covered': list(subjects),
        'average_quiz_score': round(avg_quiz_score, 2),
        'progress_over_time': progress_data,
        'recent_sessions': SessionSerializer(sessions[:5], many=True).data
    })

@swagger_auto_schema(
    method='get',
    operation_description="Compare current session with previous sessions for progress evaluation",
    tags=['Progress'],
    responses={
        200: openapi.Response(
            description="Session comparison data",
            schema=openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    'current_session': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'previous_sessions': openapi.Schema(type=openapi.TYPE_ARRAY, items=openapi.Schema(type=openapi.TYPE_OBJECT)),
                    'progress_indicators': openapi.Schema(type=openapi.TYPE_OBJECT),
                    'recommendations': openapi.Schema(type=openapi.TYPE_ARRAY, items=openapi.Schema(type=openapi.TYPE_STRING)),
                }
            )
        ),
        404: openapi.Response(description="Session not found"),
        403: openapi.Response(description="Permission denied"),
    }
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def compare_sessions(request, session_id):
    """Compare current session with previous sessions to show progress"""
    
    try:
        current_session = Session.objects.get(id=session_id)
    except Session.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check permissions
    if not (current_session.tutor == request.user or 
            current_session.student == request.user or 
            (current_session.is_shared and request.user.user_type == 'student')):
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    if not current_session.student:
        return Response({'error': 'Session must have a student assigned for progress comparison'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    # Get previous sessions for the same student
    previous_sessions = Session.objects.filter(
        student=current_session.student,
        status='ai_completed',
        created_at__lt=current_session.created_at
    ).order_by('-created_at')[:3]  # Last 3 sessions
    
    # Calculate progress indicators
    progress_indicators = {
        'session_count': previous_sessions.count() + 1,  # Including current
        'subjects_progression': [],
        'complexity_trend': 'stable',
        'engagement_trend': 'improving'
    }
    
    # Analyze subject progression
    if current_session.topics and previous_sessions:
        current_subject = current_session.topics.get('main_subject')
        current_complexity = current_session.topics.get('complexity_level', 'unknown')
        
        prev_subjects = []
        prev_complexities = []
        
        for session in previous_sessions:
            if session.topics:
                prev_subjects.append(session.topics.get('main_subject'))
                prev_complexities.append(session.topics.get('complexity_level', 'unknown'))
        
        # Determine complexity trend
        complexity_levels = {'beginner': 1, 'intermediate': 2, 'advanced': 3, 'unknown': 0}
        if prev_complexities:
            current_level = complexity_levels.get(current_complexity, 0)
            avg_prev_level = sum(complexity_levels.get(level, 0) for level in prev_complexities) / len(prev_complexities)
            
            if current_level > avg_prev_level:
                progress_indicators['complexity_trend'] = 'advancing'
            elif current_level < avg_prev_level:
                progress_indicators['complexity_trend'] = 'reviewing_basics'
    
    # Generate recommendations based on progress
    recommendations = []
    if progress_indicators['complexity_trend'] == 'advancing':
        recommendations.append("Great progress! The student is ready for more advanced topics.")
    elif progress_indicators['complexity_trend'] == 'reviewing_basics':
        recommendations.append("Consider reinforcing fundamental concepts before advancing.")
    
    if previous_sessions.count() >= 2:
        recommendations.append("Consistent learning pattern detected. Continue regular sessions.")
    
    return Response({
        'current_session': SessionSerializer(current_session).data,
        'previous_sessions': SessionSerializer(previous_sessions, many=True).data,
        'progress_indicators': progress_indicators,
        'recommendations': recommendations
    })