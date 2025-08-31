from celery import shared_task
from django.contrib.auth import get_user_model
from .models import Session
from .agents import AgenticSessionProcessor
import logging

logger = logging.getLogger(__name__)

@shared_task
def process_session_ai(session_id):
    """
    Process session transcript with the new Agentic AI pipeline
    
    This task now uses LangChain agents instead of the monolithic AI processor:
    1. Topic Extraction Agent → Identify subject and subtopics
    2. Progress Evaluation Agent → Compare with previous sessions
    3. Quiz Generation Agent → Create practice questions
    """
    try:
        processor = AgenticSessionProcessor()
        result = processor.process_session(session_id)
        
        if result["status"] == "success":
            logger.info(f"Successfully processed session {session_id} with agentic AI")
            return f"Session {session_id} processed successfully with agentic AI"
        elif result["status"] == "partial_failure":
            logger.warning(f"Partial failure processing session {session_id}: {result.get('failed_agents', [])}")
            return f"Session {session_id} partially processed - some agents failed: {result.get('failed_agents', [])}"
        else:
            logger.error(f"Failed to process session {session_id}: {result.get('message', 'Unknown error')}")
            return f"Failed to process session {session_id}: {result.get('message', 'Unknown error')}"
            
    except Exception as e:
        logger.error(f"Critical error in agentic processing for session {session_id}: {str(e)}")
        # Update session status to failed
        try:
            session = Session.objects.get(id=session_id)
            session.status = 'failed'
            session.ai_processing_logs = f"Critical task error: {str(e)}"
            session.save()
        except:
            pass
        return f"Critical error processing session {session_id}: {str(e)}"


def process_session_sync(session_id):
    """
    Synchronous version for development/testing without Celery
    """
    processor = AgenticSessionProcessor()
    return processor.process_session(session_id) 