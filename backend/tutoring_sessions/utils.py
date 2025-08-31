"""
Utility functions for tutoring sessions
"""

import io
from django.http import HttpResponse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer


def generate_session_pdf(session):
    """
    Generate a PDF report for a session including AI-generated content
    
    Args:
        session: Session instance
        
    Returns:
        HttpResponse with PDF content
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Title
    title = Paragraph(f"Session Report: {session.title}", styles['Title'])
    story.append(title)
    story.append(Spacer(1, 20))
    
    # Session metadata
    metadata = f"Tutor: {session.tutor.get_full_name() or session.tutor.username}"
    if session.student:
        metadata += f" | Student: {session.student.get_full_name() or session.student.username}"
    metadata += f" | Date: {session.created_at.strftime('%B %d, %Y')}"
    
    meta_paragraph = Paragraph(metadata, styles['Normal'])
    story.append(meta_paragraph)
    story.append(Spacer(1, 20))
    
    # Session Status
    status_text = f"<b>Status:</b> {session.get_status_display()}"
    status_paragraph = Paragraph(status_text, styles['Normal'])
    story.append(status_paragraph)
    story.append(Spacer(1, 20))
    
    # Transcript (show first 500 characters)
    if session.transcript:
        transcript_title = Paragraph("Session Transcript (Preview)", styles['Heading2'])
        story.append(transcript_title)
        transcript_preview = session.transcript[:500] + "..." if len(session.transcript) > 500 else session.transcript
        transcript_content = Paragraph(transcript_preview, styles['Normal'])
        story.append(transcript_content)
        story.append(Spacer(1, 20))
    
    # Summary (use reviewed content or fallback to AI content)
    summary_text = session.summary or session.ai_summary
    if summary_text:
        summary_title = Paragraph("Summary", styles['Heading2'])
        story.append(summary_title)
        summary_content = Paragraph(summary_text, styles['Normal'])
        story.append(summary_content)
        story.append(Spacer(1, 20))
    
    # Topics (use reviewed content or fallback to AI content)
    topics_data = session.topics or session.ai_topics
    if topics_data:
        topics_title = Paragraph("Topics Covered", styles['Heading2'])
        story.append(topics_title)
        if isinstance(topics_data, dict):
            main_subject = topics_data.get('main_subject', topics_data.get('main_topic', ''))
            subtopics = topics_data.get('subtopics', [])
            
            if main_subject:
                topics_content = Paragraph(f"<b>Main Subject:</b> {main_subject}", styles['Normal'])
                story.append(topics_content)
            
            if subtopics:
                subtopics_text = "<b>Key Topics:</b><br/>" + "<br/>".join([f"• {topic}" for topic in subtopics])
                subtopics_content = Paragraph(subtopics_text, styles['Normal'])
                story.append(subtopics_content)
                
            complexity = topics_data.get('complexity_level', '')
            if complexity:
                complexity_content = Paragraph(f"<b>Complexity Level:</b> {complexity.title()}", styles['Normal'])
                story.append(complexity_content)
        story.append(Spacer(1, 20))
    
    # Progress Evaluation (use reviewed content or fallback to AI content)
    progress_text = session.progress_evaluation or session.ai_progress_evaluation
    if progress_text:
        progress_title = Paragraph("Progress Evaluation", styles['Heading2'])
        story.append(progress_title)
        progress_content = Paragraph(progress_text, styles['Normal'])
        story.append(progress_content)
        story.append(Spacer(1, 20))
    
    # Feedback (use reviewed content or fallback to AI content)
    feedback_text = session.feedback or session.ai_feedback
    if feedback_text:
        feedback_title = Paragraph("Feedback", styles['Heading2'])
        story.append(feedback_title)
        feedback_content = Paragraph(feedback_text, styles['Normal'])
        story.append(feedback_content)
        story.append(Spacer(1, 20))
    
    # Quiz Questions (use reviewed content or fallback to AI content)
    quiz_data = session.quiz_questions or session.ai_quiz_questions
    if quiz_data and isinstance(quiz_data, list):
        quiz_title = Paragraph("Practice Questions", styles['Heading2'])
        story.append(quiz_title)
        
        for i, question in enumerate(quiz_data, 1):
            if isinstance(question, dict):
                q_text = question.get('question', '')
                q_type = question.get('type', '')
                
                # Question text
                question_paragraph = Paragraph(f"<b>{i}. {q_text}</b>", styles['Normal'])
                story.append(question_paragraph)
                
                # Options for multiple choice
                if q_type == 'multiple_choice' and 'options' in question:
                    options_text = "<br/>".join([f"  {chr(65+j)}. {opt}" for j, opt in enumerate(question['options'])])
                    options_paragraph = Paragraph(options_text, styles['Normal'])
                    story.append(options_paragraph)
                
                # Concept tested
                if 'concept_tested' in question:
                    concept_paragraph = Paragraph(f"<i>Concept: {question['concept_tested']}</i>", styles['Normal'])
                    story.append(concept_paragraph)
                
                story.append(Spacer(1, 10))
    
    doc.build(story)
    
    buffer.seek(0)
    response = HttpResponse(buffer.read(), content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="session_{session.id}_report.pdf"'
    
    return response


def create_shareable_link(session):
    """
    Generate a shareable link for a session
    
    Args:
        session: Session instance
        
    Returns:
        String URL for the session
    """
    # This would typically include your domain
    return f"/shared/session/{session.id}"


def format_session_status(status):
    """
    Format session status for display
    
    Args:
        status: Status string
        
    Returns:
        Formatted status string
    """
    status_map = {
        'processing': 'Processing with AI',
        'ai_completed': 'AI Complete - Awaiting Review',
        'under_review': 'Under Tutor Review',
        'completed': 'Completed',
        'failed': 'Processing Failed'
    }
    return status_map.get(status, status.title()) 