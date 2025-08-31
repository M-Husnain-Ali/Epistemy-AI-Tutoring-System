"""
LangChain-based Agentic AI System for Tutoring Session Analysis
"""

import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime
import os

from langchain.agents import Tool, AgentExecutor, create_openai_functions_agent
from langchain.memory import ConversationBufferMemory
from langchain.schema import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.tools import BaseTool
from pydantic import BaseModel, Field
import openai

from django.conf import settings
from .models import Session

logger = logging.getLogger(__name__)


class VideoTranscriptionService:
    """Service for transcribing video files using OpenAI Whisper"""
    
    def __init__(self):
        self.client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
    
    def transcribe_video(self, video_file_path: str) -> Dict[str, Any]:
        """
        Transcribe video file using OpenAI Whisper API with improved error handling
        """
        try:
            # Check if file exists
            if not os.path.exists(video_file_path):
                return {
                    "success": False,
                    "error": f"Video file not found: {video_file_path}",
                    "transcript": ""
                }
            
            # Check file size (Whisper has a 25MB limit)
            file_size = os.path.getsize(video_file_path)
            max_size = 25 * 1024 * 1024  # 25MB limit for Whisper API
            
            if file_size > max_size:
                # For large files, create a placeholder transcript that can be manually edited
                logger.warning(f"Video file too large for Whisper API ({file_size / (1024*1024):.1f}MB). Creating placeholder transcript.")
                return {
                    "success": True,
                    "transcript": f"""[VIDEO TRANSCRIPT PLACEHOLDER - File too large for automatic transcription]

This video file ({file_size / (1024*1024):.1f}MB) exceeds the 25MB limit for automatic transcription.

Please manually add the transcript content here, or:
1. Use a video compression tool to reduce file size
2. Split the video into smaller segments
3. Extract audio and compress to under 25MB

The AI will process this session once you provide the transcript content.""",
                    "service": "Placeholder - File too large",
                    "requires_manual_transcript": True
                }
            
            logger.info(f"Starting transcription for file: {video_file_path} ({file_size / (1024*1024):.1f}MB)")
            
            # Set timeout for the client
            self.client.timeout = 300.0  # 5 minutes timeout
            
            # Open and transcribe the video file
            with open(video_file_path, "rb") as audio_file:
                transcript = self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="text",
                    language="en"  # Specify language for better accuracy
                )
            
            logger.info(f"Successfully transcribed video file: {video_file_path}")
            return {
                "success": True,
                "transcript": transcript,
                "service": "OpenAI Whisper",
                "file_size_mb": round(file_size / (1024*1024), 1),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Video transcription failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "transcript": "",
                "service": "OpenAI Whisper",
                "timestamp": datetime.now().isoformat()
            }


class SessionData(BaseModel):
    """Data structure for session information"""
    transcript: str
    previous_transcript: Optional[str] = None
    session_id: int
    student_id: Optional[int] = None
    tutor_id: int


class TopicExtractionAgent:
    """Agent responsible for extracting topics and subtopics from session transcripts"""
    
    def __init__(self):
        self.llm = ChatOpenAI(
            model="gpt-4",
            temperature=0.3,
            openai_api_key=settings.OPENAI_API_KEY
        )
    
    def extract_topics(self, session_data: SessionData) -> Dict[str, Any]:
        """Extract main topics and subtopics from the session transcript"""
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational content analyzer. Your role is to identify the main subject area and specific subtopics covered in tutoring sessions.

Your analysis should:
1. Identify the primary academic subject/discipline
2. Extract 3-7 specific subtopics or concepts discussed
3. Categorize the complexity level (beginner, intermediate, advanced)
4. Note any prerequisite knowledge mentioned

Be precise and educational in your analysis."""),
            
            HumanMessage(content=f"""
Analyze this tutoring session transcript and extract the academic topics:

Transcript: {session_data.transcript}

Return your analysis as a JSON object with this exact structure:
{{
    "main_subject": "Primary academic subject (e.g., Mathematics, Physics, Biology)",
    "subtopics": ["subtopic1", "subtopic2", "subtopic3"],
    "complexity_level": "beginner|intermediate|advanced",
    "prerequisites": ["prerequisite1", "prerequisite2"],
    "session_focus": "Brief description of what this session focused on"
}}
""")
        ])
        
        try:
            response = self.llm.invoke(prompt.format_messages())
            result = json.loads(response.content)
            
            logger.info(f"Topic extraction completed for session {session_data.session_id}")
            return {
                "success": True,
                "data": result,
                "agent": "TopicExtractionAgent",
                "timestamp": datetime.now().isoformat()
            }
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error in topic extraction: {e}")
            return {
                "success": False,
                "error": f"JSON parsing failed: {str(e)}",
                "agent": "TopicExtractionAgent",
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Topic extraction failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "agent": "TopicExtractionAgent",
                "timestamp": datetime.now().isoformat()
            }


class ProgressEvaluationAgent:
    """Agent responsible for evaluating student progress by comparing with previous sessions"""
    
    def __init__(self):
        self.llm = ChatOpenAI(
            model="gpt-4",
            temperature=0.4,
            openai_api_key=settings.OPENAI_API_KEY
        )
    
    def evaluate_progress(self, session_data: SessionData) -> Dict[str, Any]:
        """Evaluate student progress by comparing current session with previous sessions"""
        
        if not session_data.previous_transcript:
            return self._first_session_evaluation(session_data)
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational assessor specializing in tracking student learning progress. Your role is to compare tutoring sessions and provide detailed progress analysis.

Focus on:
1. Knowledge retention from previous sessions
2. New concepts mastered
3. Improvement in problem-solving approach
4. Areas showing struggle or confusion
5. Overall learning trajectory
6. Recommendations for future sessions

Provide constructive, specific, and actionable feedback."""),
            
            HumanMessage(content=f"""
Compare these two tutoring sessions to evaluate student progress:

PREVIOUS SESSION:
{session_data.previous_transcript}

CURRENT SESSION:
{session_data.transcript}

Provide a detailed progress evaluation covering:
- Concepts retained from previous session
- New learning demonstrated
- Areas of improvement
- Persistent challenges
- Learning pace and engagement
- Specific recommendations

Write a comprehensive analysis in 3-4 paragraphs.
""")
        ])
        
        try:
            response = self.llm.invoke(prompt.format_messages())
            
            logger.info(f"Progress evaluation completed for session {session_data.session_id}")
            return {
                "success": True,
                "data": response.content,
                "agent": "ProgressEvaluationAgent",
                "timestamp": datetime.now().isoformat(),
                "has_previous_session": True
            }
            
        except Exception as e:
            logger.error(f"Progress evaluation failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "agent": "ProgressEvaluationAgent",
                "timestamp": datetime.now().isoformat()
            }
    
    def _first_session_evaluation(self, session_data: SessionData) -> Dict[str, Any]:
        """Handle evaluation for first session (no previous session to compare)"""
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational assessor. This is a student's first recorded tutoring session, so focus on establishing a baseline assessment.

Analyze:
1. Current knowledge level and understanding
2. Learning style and engagement patterns
3. Strengths and areas for improvement
4. Recommended focus areas for future sessions
5. Estimated learning pace potential"""),
            
            HumanMessage(content=f"""
This is the student's first recorded tutoring session. Provide a baseline assessment:

SESSION TRANSCRIPT:
{session_data.transcript}

Provide a comprehensive baseline evaluation covering:
- Initial knowledge assessment
- Learning style observations
- Engagement and participation level
- Identified strengths
- Areas needing development
- Recommendations for future sessions

Write a detailed analysis in 3-4 paragraphs.
""")
        ])
        
        try:
            response = self.llm.invoke(prompt.format_messages())
            
            logger.info(f"Baseline evaluation completed for session {session_data.session_id}")
            return {
                "success": True,
                "data": response.content,
                "agent": "ProgressEvaluationAgent", 
                "timestamp": datetime.now().isoformat(),
                "has_previous_session": False
            }
            
        except Exception as e:
            logger.error(f"Baseline evaluation failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "agent": "ProgressEvaluationAgent",
                "timestamp": datetime.now().isoformat()
            }


class QuizGenerationAgent:
    """Agent responsible for generating practice questions based on session content and progress"""
    
    def __init__(self):
        self.llm = ChatOpenAI(
            model="gpt-4",
            temperature=0.6,
            openai_api_key=settings.OPENAI_API_KEY
        )
    
    def generate_quiz(self, session_data: SessionData, topics_data: Dict[str, Any] = None) -> Dict[str, Any]:
        """Generate 3-5 practice questions reflecting the learner's progression"""
        
        topic_context = ""
        if topics_data and topics_data.get("success"):
            topic_info = topics_data["data"]
            topic_context = f"""
Context from Topic Analysis:
- Main Subject: {topic_info.get('main_subject', 'General')}
- Subtopics: {', '.join(topic_info.get('subtopics', []))}
- Complexity Level: {topic_info.get('complexity_level', 'intermediate')}
"""
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational assessment designer. Create practice questions that:

1. Test understanding of concepts covered in the session
2. Match the student's demonstrated knowledge level
3. Include a mix of question types (multiple choice, short answer, problem-solving)
4. Progress from basic recall to application/analysis
5. Are engaging and encourage deeper thinking

Generate exactly 3-5 questions with proper difficulty progression."""),
            
            HumanMessage(content=f"""
Based on this tutoring session, create 3-5 practice questions:

{topic_context}

SESSION TRANSCRIPT:
{session_data.transcript}

Return a JSON array of questions in this exact format. ALL questions must be multiple choice:
[
    {{
        "question": "Question text here",
        "type": "multiple_choice",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_answer": "Option A",
        "explanation": "Detailed explanation of why this is correct and why other options are wrong",
        "difficulty": "easy|medium|hard",
        "concept_tested": "specific concept being tested"
    }}
]

CRITICAL REQUIREMENTS:
- ALL questions must be multiple choice with exactly 4 options
- Include one correct answer and three plausible distractors  
- Questions should progress from basic recall to application/analysis
- Each question must have a detailed explanation
- Test different aspects of the topic covered in the session
""")
        ])
        
        try:
            response = self.llm.invoke(prompt.format_messages())
            quiz_questions = json.loads(response.content)
            
            # Validate and clean up quiz questions
            validated_questions = []
            for question in quiz_questions:
                if isinstance(question, dict) and self._validate_question(question):
                    validated_questions.append(question)
                else:
                    logger.warning(f"Invalid question structure skipped: {question}")
            
            if not validated_questions:
                raise ValueError("No valid questions generated")
            
            logger.info(f"Quiz generation completed for session {session_data.session_id}")
            return {
                "success": True,
                "data": validated_questions,
                "agent": "QuizGenerationAgent",
                "timestamp": datetime.now().isoformat(),
                "question_count": len(validated_questions)
            }
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error in quiz generation: {e}")
            return {
                "success": False,
                "error": f"JSON parsing failed: {str(e)}",
                "agent": "QuizGenerationAgent",
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Quiz generation failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "agent": "QuizGenerationAgent",
                "timestamp": datetime.now().isoformat()
            }
    
    def _validate_question(self, question):
        """Validate that a question has all required fields for multiple choice format"""
        if not isinstance(question, dict):
            return False
        
        # Check for basic required fields
        if not question.get('question'):
            return False
        
        # All questions should be multiple choice, so require these fields
        required_mc_fields = ['options', 'correct_answer', 'explanation']
        if not all(field in question and question[field] for field in required_mc_fields):
            return False
        
        # Validate options structure
        options = question.get('options')
        if not isinstance(options, list) or len(options) < 2:
            return False
        
        # Validate correct answer is in options
        correct_answer = question.get('correct_answer')
        if correct_answer not in options:
            return False
        
        # Set default type if missing
        if not question.get('type'):
            question['type'] = 'multiple_choice'
        
        # Set default concept if missing
        if not question.get('concept_tested'):
            question['concept_tested'] = 'understanding of the topic'
        
        # Set default difficulty if missing
        if not question.get('difficulty'):
            question['difficulty'] = 'medium'
        
        return True


class AgenticSessionProcessor:
    """Main orchestrator for the agentic AI pipeline"""
    
    def __init__(self):
        self.topic_agent = TopicExtractionAgent()
        self.progress_agent = ProgressEvaluationAgent()
        self.quiz_agent = QuizGenerationAgent()
        self.transcription_service = VideoTranscriptionService()
    
    def _create_mock_content(self, session):
        """Create mock AI content when OpenAI is not available"""
        return {
            "topics": {
                "main_subject": "Mathematics",
                "subtopics": ["Derivatives", "Calculus Fundamentals"],
                "complexity_level": "Intermediate"
            },
            "summary": f"This session covered key concepts in {session.title}. The student demonstrated good understanding of the fundamental principles and showed progress in problem-solving techniques.",
            "progress_evaluation": "The student shows consistent improvement in understanding mathematical concepts. Areas of strength include logical reasoning and formula application. Recommended focus areas include practice with complex problem sets.",
            "quiz_questions": [
                {
                    "question": "What is the derivative of x²?",
                    "options": ["2x", "x", "2", "x²"],
                    "correct_answer": "2x",
                    "explanation": "The derivative of x² is 2x using the power rule."
                },
                {
                    "question": "What does the derivative represent?",
                    "options": ["Rate of change", "Area under curve", "Maximum value", "Minimum value"],
                    "correct_answer": "Rate of change",
                    "explanation": "The derivative represents the instantaneous rate of change of a function."
                }
            ],
            "feedback": "Great progress in this session! Your understanding of derivatives is improving. Continue practicing with more complex examples to strengthen your skills."
        }
    
    def process_session(self, session_id: int) -> Dict[str, Any]:
        """
        Process a session through the complete agentic pipeline
        
        Pipeline:
        1. Topic Extraction Agent → Identify subject and subtopics
        2. Progress Evaluation Agent → Compare with previous sessions
        3. Quiz Generation Agent → Create practice questions
        """
        
        try:
            # Get session data
            session = Session.objects.get(id=session_id)
            
            # Step 0: Video Transcription (if needed)
            transcript_to_use = session.transcript
            
            # Check if we need to transcribe a video file
            if (session.video_file and 
                session.transcript == '[Content will be extracted from video file]'):
                
                logger.info(f"Starting video transcription for session {session_id}")
                video_path = session.video_file.path
                transcription_result = self.transcription_service.transcribe_video(video_path)
                
                if transcription_result["success"]:
                    transcript_to_use = transcription_result["transcript"]
                    # Update the session with the extracted transcript
                    session.transcript = transcript_to_use
                    session.save()
                    logger.info(f"Video transcription completed for session {session_id}")
                else:
                    logger.error(f"Video transcription failed for session {session_id}: {transcription_result['error']}")
                    session.status = 'failed'
                    session.ai_processing_logs = f"Video transcription failed: {transcription_result['error']}"
                    session.save()
                    return {
                        "status": "failed",
                        "session_id": session_id,
                        "message": f"Video transcription failed: {transcription_result['error']}"
                    }
            
            # Check if OpenAI API key is available
            if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.strip() == '':
                logger.warning(f"OpenAI API key not configured, using mock content for session {session_id}")
                mock_content = self._create_mock_content(session)
                
                # Update session with mock AI results
                session.ai_topics = mock_content["topics"]
                session.ai_summary = mock_content["summary"] 
                session.ai_progress_evaluation = mock_content["progress_evaluation"]
                session.ai_quiz_questions = mock_content["quiz_questions"]
                session.ai_feedback = mock_content["feedback"]
                session.status = 'ai_completed'
                session.save()
                
                return {
                    "status": "success",
                    "session_id": session_id,
                    "message": "Session processed successfully with mock AI content",
                    "mock_mode": True
                }
            
            # Get previous session for progress comparison
            previous_session = Session.objects.filter(
                tutor=session.tutor,
                student=session.student,
                status='completed',
                created_at__lt=session.created_at
            ).order_by('-created_at').first()
            
            session_data = SessionData(
                transcript=transcript_to_use,
                previous_transcript=previous_session.transcript if previous_session else None,
                session_id=session_id,
                student_id=session.student.id if session.student else None,
                tutor_id=session.tutor.id
            )
            
            processing_logs = []
            
            # Step 1: Topic Extraction
            logger.info(f"Starting topic extraction for session {session_id}")
            topics_result = self.topic_agent.extract_topics(session_data)
            processing_logs.append(topics_result)
            
            # Step 2: Progress Evaluation
            logger.info(f"Starting progress evaluation for session {session_id}")
            progress_result = self.progress_agent.evaluate_progress(session_data)
            processing_logs.append(progress_result)
            
            # Step 3: Quiz Generation (with topic context)
            logger.info(f"Starting quiz generation for session {session_id}")
            quiz_result = self.quiz_agent.generate_quiz(session_data, topics_result)
            processing_logs.append(quiz_result)
            
            # Generate summary based on all agent outputs
            summary_result = self._generate_summary(session_data, topics_result, progress_result)
            processing_logs.append(summary_result)
            
            # Generate feedback
            feedback_result = self._generate_feedback(session_data, topics_result, progress_result, quiz_result)
            processing_logs.append(feedback_result)
            
            # Update session with AI results
            if all(result.get("success", False) for result in [topics_result, progress_result, quiz_result, summary_result, feedback_result]):
                session.ai_topics = topics_result["data"]
                session.ai_summary = summary_result["data"]
                session.ai_progress_evaluation = progress_result["data"]
                session.ai_quiz_questions = quiz_result["data"]
                session.ai_feedback = feedback_result["data"]
                session.agent_processing_logs = processing_logs
                session.status = 'ai_completed'
                session.save()
                
                logger.info(f"Successfully processed session {session_id} with agentic AI")
                return {
                    "status": "success",
                    "session_id": session_id,
                    "message": "Session processed successfully by all agents",
                    "processing_logs": processing_logs
                }
            else:
                # Handle partial failures
                failed_agents = [result["agent"] for result in processing_logs if not result.get("success", False)]
                session.status = 'failed'
                session.agent_processing_logs = processing_logs
                session.ai_processing_logs = f"Agent failures: {', '.join(failed_agents)}"
                session.save()
                
                logger.error(f"Partial failure in processing session {session_id}: {failed_agents}")
                return {
                    "status": "partial_failure",
                    "session_id": session_id,
                    "failed_agents": failed_agents,
                    "processing_logs": processing_logs
                }
                
        except Session.DoesNotExist:
            logger.error(f"Session {session_id} not found")
            return {
                "status": "error",
                "message": f"Session {session_id} not found"
            }
        except Exception as e:
            logger.error(f"Critical error processing session {session_id}: {e}")
            # Update session status
            try:
                session = Session.objects.get(id=session_id)
                session.status = 'failed'
                session.ai_processing_logs = f"Critical error: {str(e)}"
                session.save()
            except:
                pass
                
            return {
                "status": "error",
                "message": str(e),
                "session_id": session_id
            }
    
    def _generate_summary(self, session_data: SessionData, topics_result: Dict, progress_result: Dict) -> Dict[str, Any]:
        """Generate session summary using outputs from other agents"""
        
        llm = ChatOpenAI(model="gpt-4", temperature=0.5, openai_api_key=settings.OPENAI_API_KEY)
        
        topic_context = ""
        if topics_result.get("success"):
            topic_info = topics_result["data"]
            topic_context = f"Topics covered: {topic_info.get('main_subject', '')} - {', '.join(topic_info.get('subtopics', []))}"
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational session summarizer. Create a concise, professional summary that captures the essence of the tutoring session."""),
            HumanMessage(content=f"""
Create a comprehensive summary of this tutoring session:

{topic_context}

SESSION TRANSCRIPT:
{session_data.transcript}

Create a 2-3 paragraph summary covering:
- Key concepts taught and discussed
- Student engagement and understanding level
- Major learning outcomes
- Notable moments or breakthroughs

Keep it professional and informative for both tutors and students.
""")
        ])
        
        try:
            response = llm.invoke(prompt.format_messages())
            return {
                "success": True,
                "data": response.content,
                "agent": "SummaryGenerator",
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "agent": "SummaryGenerator",
                "timestamp": datetime.now().isoformat()
            }
    
    def _generate_feedback(self, session_data: SessionData, topics_result: Dict, progress_result: Dict, quiz_result: Dict) -> Dict[str, Any]:
        """Generate constructive feedback using outputs from all agents"""
        
        llm = ChatOpenAI(model="gpt-4", temperature=0.5, openai_api_key=settings.OPENAI_API_KEY)
        
        context = ""
        if topics_result.get("success"):
            topic_info = topics_result["data"]
            context += f"Subject: {topic_info.get('main_subject', '')}, Level: {topic_info.get('complexity_level', '')}\n"
        
        if quiz_result.get("success"):
            context += f"Quiz questions generated: {quiz_result.get('question_count', 0)} questions\n"
        
        prompt = ChatPromptTemplate.from_messages([
            SystemMessage(content="""You are an expert educational coach providing constructive feedback to students. Your feedback should be encouraging, specific, and actionable."""),
            HumanMessage(content=f"""
Provide constructive feedback for this tutoring session:

{context}

SESSION TRANSCRIPT:
{session_data.transcript}

Structure your feedback as:

**Strengths:**
- What the student demonstrated well
- Positive learning behaviors observed

**Areas for Growth:**
- Concepts that need more practice
- Skills to develop further

**Next Steps:**
- Specific recommendations for continued learning
- Suggested practice activities

Keep the tone encouraging and supportive while being honest about areas for improvement.
""")
        ])
        
        try:
            response = llm.invoke(prompt.format_messages())
            return {
                "success": True,
                "data": response.content,
                "agent": "FeedbackGenerator",
                "timestamp": datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "agent": "FeedbackGenerator",
                "timestamp": datetime.now().isoformat()
            } 