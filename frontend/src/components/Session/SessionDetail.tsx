import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionsAPI, paymentsAPI, usersAPI } from '../../services/api';
import { Session, User } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Button, Input, LoadingSpinner, StaggerContainer, StaggerItem } from '../ui';
import { 
  ArrowLeft,
  Share2,
  DollarSign,
  Download,
  Brain,
  BookOpen,
  Target,
  MessageSquare,
  User as UserIcon,
  Calendar,
  CheckCircle,
  AlertCircle,
  X,
  Play,
  Edit,
  Save,
  XCircle
} from 'lucide-react';

const SessionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<User[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [shareLoading, setShareLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState<{[key: string]: boolean}>({});
  const [editedContent, setEditedContent] = useState<{[key: string]: string}>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{[key: number]: string}>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { isTutor } = useAuth();

  // Get current quiz questions (prioritize tutor-reviewed over AI-generated)
  const currentQuizQuestions = session?.quiz_questions || session?.ai_quiz_questions || [];

  useEffect(() => {
    if (id) {
      fetchSession(parseInt(id));
      if (isTutor) {
        fetchStudents();
      }
    }
  }, [id, isTutor]);

  const fetchSession = async (sessionId: number) => {
    try {
      const response = await sessionsAPI.get(sessionId);
      setSession(response.data);
    } catch (error) {
      console.error('Error fetching session:', error);
      setError('Failed to load session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await usersAPI.list('student');
      console.log('Students API response:', response.data);
      
      // Handle paginated response - data might be in response.data.results
      const studentsData = (response.data as any).results || response.data;
      
      if (Array.isArray(studentsData)) {
        setStudents(studentsData);
      } else {
        console.error('Students API response is not an array:', studentsData);
        setStudents([]);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setStudents([]); // Set empty array on error
    }
  };

  const handleShareSession = async () => {
    if (!session || !selectedStudent) return;
    
    setShareLoading(true);
    try {
      await sessionsAPI.share(session.id, parseInt(selectedStudent), true);
      await fetchSession(session.id);
      setShowShareModal(false);
      setSelectedStudent('');
    } catch (error) {
      console.error('Error sharing session:', error);
      setError('Failed to share session. Please try again.');
    } finally {
      setShareLoading(false);
    }
  };

  const handleTogglePayment = async () => {
    if (!session) return;
    
    setPaymentLoading(true);
    try {
      const amount = paymentAmount ? parseFloat(paymentAmount) : undefined;
      await paymentsAPI.toggleStatus(session.id, amount);
      await fetchSession(session.id);
      setShowPaymentModal(false);
      setPaymentAmount('');
    } catch (error) {
      console.error('Error updating payment:', error);
      setError('Failed to update payment. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!session) return;
    
    setExportLoading(true);
    try {
      const response = await sessionsAPI.exportPDF(session.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${session.title}-session-report.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setError('Failed to export PDF. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const handleEditContent = (field: string, currentValue: string) => {
    setEditMode({ ...editMode, [field]: true });
    setEditedContent({ ...editedContent, [field]: currentValue });
  };

  const handleCancelEdit = (field: string) => {
    setEditMode({ ...editMode, [field]: false });
    setEditedContent({ ...editedContent, [field]: '' });
  };

  const handleSaveContent = async (field: string) => {
    if (!session) return;
    
    setSaveLoading(true);
    try {
      let updateData;
      
      // Handle quiz questions as JSON
      if (field === 'quiz_questions') {
        try {
          const parsedQuestions = JSON.parse(editedContent[field]);
          updateData = { [field]: parsedQuestions };
        } catch (parseError) {
          setError('Invalid JSON format for quiz questions. Please check your syntax.');
          setSaveLoading(false);
          return;
        }
      } else {
        updateData = { [field]: editedContent[field] };
      }
      
      await sessionsAPI.update(session.id, updateData);
      await fetchSession(session.id); // Refresh session data
      setEditMode({ ...editMode, [field]: false });
      setEditedContent({ ...editedContent, [field]: '' });
    } catch (error) {
      console.error('Error updating content:', error);
      setError('Failed to update content. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleQuizSubmit = async () => {
    if (!session) return;
    
    setQuizSubmitting(true);
    setError(''); // Clear any previous errors
    
    try {
      const answersArray = Object.keys(quizAnswers).map(questionIndex => ({
        question_index: parseInt(questionIndex),
        answer: quizAnswers[parseInt(questionIndex)]
      }));
      
      console.log('Submitting quiz answers:', answersArray);
      const response = await sessionsAPI.submitQuiz(session.id, answersArray);
      console.log('Quiz submission response:', response.data);
      
      // Close modal and clear answers
      setShowQuizModal(false);
      setQuizAnswers({});
      
      // Refresh session data to show updated quiz attempt and status
      console.log('Refreshing session data...');
      await fetchSession(session.id);
      
      // Show success message with score
      const score = response.data.quiz_attempt?.score || 0;
      const passed = score >= 50;
      setError(''); // Clear error state
      setSuccessMessage(`Quiz submitted successfully! Score: ${score.toFixed(0)}% - ${passed ? 'Passed ✓' : 'Needs Improvement ⚠'}`);
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setError('Failed to submit quiz. Please try again.');
      // Keep modal open on error so user can retry
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleQuizAnswerChange = (questionIndex: number, answer: string) => {
    setQuizAnswers({ ...quizAnswers, [questionIndex]: answer });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success-600 bg-success-100';
      case 'processing':
        return 'text-warning-600 bg-warning-100';
      case 'failed':
        return 'text-error-600 bg-error-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 flex justify-center items-center h-screen">
          <LoadingSpinner size="xl" text="Loading session details..." />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 container-custom pt-24">
          <Card variant="default" padding="xl" className="text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Session Not Found</h2>
            <p className="text-gray-600 mb-8">
              The session you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <Button
              variant="primary"
              icon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/10 to-secondary-400/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/10 to-primary-400/10 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      <div className="relative z-10 container-custom pt-24 pb-12">
        {/* Error Display */}
        {error && (
          <Card variant="default" padding="md" className="border-error-200 bg-error-50 mb-8">
            <div className="flex items-center space-x-3 text-error-700">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setError('')}
                className="ml-auto"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        )}

        {/* Success Message Display */}
        {successMessage && (
          <Card variant="default" padding="md" className="border-success-200 bg-success-50 mb-8">
            <div className="flex items-center space-x-3 text-success-700">
              <CheckCircle className="w-5 h-5" />
              <span>{successMessage}</span>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setSuccessMessage('')}
                className="ml-auto"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        )}

        <StaggerContainer className="max-w-6xl mx-auto">
          {/* Header */}
          <StaggerItem>
            <div className="flex items-center justify-between mb-12">
              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ArrowLeft className="w-4 h-4" />}
                  onClick={() => navigate(-1)}
                  className="mb-4"
                >
                  Back
                </Button>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
                  {session.title}
                </h1>
                <div className="flex items-center space-x-4 text-gray-600 mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(session.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <UserIcon className="w-4 h-4" />
                    <span className="text-gray-500">
                      {isTutor ? 'Instructor:' : 'Shared by:'}
                    </span>
                    <span className="font-medium text-primary-600">
                      {session.tutor.first_name} {session.tutor.last_name}
                    </span>
                  </div>


                </div>
              </div>
              
              {isTutor && (
                <div className="hidden md:flex space-x-3">
                  <Button
                    variant="secondary"
                    icon={<Share2 className="w-4 h-4" />}
                    onClick={() => setShowShareModal(true)}
                  >
                    Share
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<DollarSign className="w-4 h-4" />}
                    onClick={() => setShowPaymentModal(true)}
                  >
                    Payment
                  </Button>
                  <Button
                    variant="primary"
                    icon={exportLoading ? undefined : <Download className="w-4 h-4" />}
                    onClick={handleExportPDF}
                    loading={exportLoading}
                  >
                    Export PDF
                  </Button>
                </div>
              )}
              
              {/* Shared Session Badge for Students */}
              {!isTutor && (
                <div className="mt-4">
                  <div className="inline-flex items-center px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                    <Share2 className="w-4 h-4 mr-2" />
                    Shared Session
                  </div>
                </div>
              )}
            </div>
          </StaggerItem>

          {/* Mobile Actions */}
          {isTutor && (
            <StaggerItem className="md:hidden mb-8">
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Share2 className="w-4 h-4" />}
                  onClick={() => setShowShareModal(true)}
                  className="flex-1"
                >
                  Share
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<DollarSign className="w-4 h-4" />}
                  onClick={() => setShowPaymentModal(true)}
                  className="flex-1"
                >
                  Payment
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={exportLoading ? undefined : <Download className="w-4 h-4" />}
                  onClick={handleExportPDF}
                  loading={exportLoading}
                  className="flex-1"
                >
                  PDF
                </Button>
              </div>
            </StaggerItem>
          )}

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Summary */}
              {session.summary && (
                <StaggerItem>
                  <Card variant="default" padding="lg">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                          <Brain className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">AI Summary</h2>
                          <p className="text-sm text-gray-600">Key insights and takeaways</p>
                        </div>
                      </div>
                      {isTutor && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit className="w-4 h-4" />}
                          onClick={() => handleEditContent('summary', session.summary || '')}
                        >
                          Edit
                        </Button>
                      )}
                    </div>
                    <div className="prose prose-gray max-w-none">
                      {editMode.summary ? (
                        <div className="space-y-4">
                          <textarea
                            value={editedContent.summary || ''}
                            onChange={(e) => setEditedContent({ ...editedContent, summary: e.target.value })}
                            className="w-full min-h-[120px] p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Enter summary..."
                          />
                          <div className="flex space-x-2">
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Save className="w-4 h-4" />}
                              onClick={() => handleSaveContent('summary')}
                              loading={saveLoading}
                            >
                              Save
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<XCircle className="w-4 h-4" />}
                              onClick={() => handleCancelEdit('summary')}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-700 leading-relaxed">{session.summary}</p>
                      )}
                    </div>
                  </Card>
                </StaggerItem>
              )}

              {/* Topics */}
              {session.topics && (
                <StaggerItem>
                  <Card variant="default" padding="lg">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-lg flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Topics Covered</h2>
                        <p className="text-sm text-gray-600">Learning objectives and areas</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Main Subject</h3>
                        <div className="px-4 py-3 bg-primary-50 border border-primary-200 rounded-xl">
                          <p className="text-primary-900 font-medium">
                            {session.topics.main_subject || session.topics.main_topic || 'No main subject specified'}
                          </p>
                        </div>
                      </div>
                      
                      {session.topics.subtopics && session.topics.subtopics.length > 0 && (
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-3">Subtopics</h3>
                          <div className="flex flex-wrap gap-2">
                            {session.topics.subtopics.map((topic, index) => (
                              <span
                                key={index}
                                className="px-3 py-2 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-medium"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </StaggerItem>
              )}

              {/* Session Status and Quiz for Students */}
              {!isTutor && (
                <StaggerItem>
                  <Card variant="default" padding="lg">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-accent-500 to-secondary-500 rounded-lg flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Session Progress</h2>
                        <p className="text-sm text-gray-600">Your learning journey</p>
                      </div>
                    </div>
                    
                    {/* Session Status */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                        <div>
                          <p className="font-medium text-gray-900">Session Status</p>
                          <p className="text-sm text-gray-600">Current completion state</p>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(session.status)}`}>
                            {session.status === 'completed' ? 'Completed' : 
                             session.status === 'ai_completed' ? 'Ready for Review' :
                             session.status === 'under_review' ? 'Under Review' :
                             session.status === 'processing' ? 'Processing' : 
                             session.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quiz Section */}
                    {currentQuizQuestions.length > 0 && (
                      <div className="border-t border-gray-200 pt-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Knowledge Assessment</h3>
                        
                        {session.quiz_attempt?.attempted ? (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                              <div>
                                <p className="font-medium text-gray-900">Quiz Completed</p>
                                <p className="text-sm text-gray-600">
                                  Completed on {new Date(session.quiz_attempt.completed_at!).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className={`text-2xl font-bold ${
                                  (session.quiz_attempt.score || 0) >= 50 ? 'text-success-600' : 'text-warning-600'
                                }`}>
                                  {session.quiz_attempt.score?.toFixed(0)}%
                                </div>
                                <div className={`text-sm font-medium ${
                                  (session.quiz_attempt.score || 0) >= 50 ? 'text-success-600' : 'text-warning-600'
                                }`}>
                                  {(session.quiz_attempt.score || 0) >= 50 ? '✓ Passed' : '⚠ Needs Improvement'}
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<Target className="w-4 h-4" />}
                              onClick={() => setShowQuizModal(true)}
                              className="w-full"
                            >
                              Retake Quiz
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                              <div className="flex items-center mb-2">
                                <Target className="w-5 h-5 text-blue-600 mr-2" />
                                <p className="text-blue-900 font-medium">Quiz Available</p>
                              </div>
                              <p className="text-blue-700 text-sm">
                                Test your understanding with {currentQuizQuestions.length} questions. 
                                You need 50% or higher to pass and complete this session.
                              </p>
                            </div>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Play className="w-4 h-4" />}
                              onClick={() => setShowQuizModal(true)}
                              className="w-full"
                              gradient
                            >
                              Take Quiz ({currentQuizQuestions.length} questions)
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* No Quiz Available */}
                    {currentQuizQuestions.length === 0 && (
                      <div className="border-t border-gray-200 pt-6">
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center">
                          <p className="text-gray-600 text-sm">No quiz available for this session</p>
                        </div>
                      </div>
                    )}
                  </Card>
                </StaggerItem>
              )}

              {/* Feedback - Only show to tutors */}
              {session.feedback && isTutor && (
                <StaggerItem>
                  <Card variant="default" padding="lg">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-accent-500 to-secondary-500 rounded-lg flex items-center justify-center">
                          <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">AI Feedback</h2>
                          <p className="text-sm text-gray-600">Personalized recommendations</p>
                        </div>
                      </div>
                      {isTutor && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit className="w-4 h-4" />}
                          onClick={() => handleEditContent('feedback', session.feedback || '')}
                        >
                          Edit
                        </Button>
                      )}
                    </div>
                    <div className="prose prose-gray max-w-none">
                      {editMode.feedback ? (
                        <div className="space-y-4">
                          <textarea
                            value={editedContent.feedback || ''}
                            onChange={(e) => setEditedContent({ ...editedContent, feedback: e.target.value })}
                            className="w-full min-h-[200px] p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Enter feedback..."
                          />
                          <div className="flex space-x-2">
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Save className="w-4 h-4" />}
                              onClick={() => handleSaveContent('feedback')}
                              loading={saveLoading}
                            >
                              Save
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<XCircle className="w-4 h-4" />}
                              onClick={() => handleCancelEdit('feedback')}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          className="text-gray-700 leading-relaxed"
                          dangerouslySetInnerHTML={{
                            __html: session.feedback
                              ?.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              ?.replace(/\*(.*?)\*/g, '<em>$1</em>')
                              ?.replace(/\n/g, '<br/>')
                          }}
                        />
                      )}
                    </div>
                  </Card>
                </StaggerItem>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Quiz Questions */}
              {session.quiz_questions && session.quiz_questions.length > 0 && (
                <StaggerItem>
                  <Card variant="glass" padding="lg">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-warning-500 to-warning-600 rounded-lg flex items-center justify-center">
                          <Target className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">Quiz Questions</h2>
                          <p className="text-sm text-gray-600">{session.quiz_questions.length} questions</p>
                        </div>
                      </div>
                      {isTutor && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit className="w-4 h-4" />}
                          onClick={() => handleEditContent('quiz_questions', JSON.stringify(session.quiz_questions, null, 2))}
                        >
                          Edit
                        </Button>
                      )}
                    </div>
                    
                    {editMode.quiz_questions ? (
                      <div className="space-y-4">
                        <div className="text-sm text-gray-600 mb-2">
                          Edit quiz questions as JSON. Example format:
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg text-xs font-mono mb-4">
                          {`[
  {
    "question": "What is the main topic?",
    "type": "multiple_choice",
    "options": ["Option A", "Option B", "Option C"],
    "correct_answer": "Option A"
  }
]`}
                        </div>
                        <textarea
                          value={editedContent.quiz_questions || ''}
                          onChange={(e) => setEditedContent({ ...editedContent, quiz_questions: e.target.value })}
                          className="w-full min-h-[300px] p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                          placeholder="Enter quiz questions as JSON..."
                        />
                        <div className="flex space-x-2">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<Save className="w-4 h-4" />}
                            onClick={() => handleSaveContent('quiz_questions')}
                            loading={saveLoading}
                          >
                            Save
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<XCircle className="w-4 h-4" />}
                            onClick={() => handleCancelEdit('quiz_questions')}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {session.quiz_questions.map((question, index) => (
                          <div key={index} className="border-l-4 border-warning-400 pl-4 py-2">
                            <p className="font-medium text-gray-900 mb-3">
                              {index + 1}. {question.question}
                            </p>
                            {question.options && (
                              <div className="space-y-2">
                                {question.options.map((option, optIndex) => (
                                  <div
                                    key={optIndex}
                                    className="flex items-center space-x-2 p-2 bg-white rounded-lg border border-gray-200"
                                  >
                                    <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                                      {String.fromCharCode(65 + optIndex)}
                                    </span>
                                    <span className="text-sm text-gray-700">{option}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {!isTutor && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Play className="w-4 h-4" />}
                          className="w-full"
                          onClick={() => setShowQuizModal(true)}
                        >
                          Take Quiz
                        </Button>
                      </div>
                    )}
                  </Card>
                </StaggerItem>
              )}

              {/* Booking Section - For Students */}
              {!isTutor && session.tutor.calendly_link && (
                <StaggerItem>
                  <Card variant="glass" padding="lg">
                    <h3 className="font-bold text-gray-900 mb-4">Book Another Session</h3>
                    <div className="text-center">
                      <div className="mb-4">
                        <p className="text-gray-600 text-sm mb-2">
                          Like this session? Book another one with {session.tutor.first_name}
                        </p>
                      </div>
                      <Button
                        as="a"
                        href={session.tutor.calendly_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="sm"
                        icon={<Calendar className="w-4 h-4" />}
                        className="w-full"
                        gradient
                      >
                        Book a Session
                      </Button>
                    </div>
                  </Card>
                </StaggerItem>
              )}

              {/* Session Stats */}
              <StaggerItem>
                <Card variant="glass" padding="lg">
                  <h3 className="font-bold text-gray-900 mb-4">Session Details</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                        {session.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Created</span>
                      <span className="text-gray-900">
                        {new Date(session.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {session.has_ai_outputs && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">AI Analysis</span>
                        <CheckCircle className="w-5 h-5 text-success-500" />
                      </div>
                    )}
                    {session.is_shared && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Shared</span>
                        <CheckCircle className="w-5 h-5 text-primary-500" />
                      </div>
                    )}
                  </div>
                </Card>
              </StaggerItem>
            </div>
          </div>
        </StaggerContainer>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card variant="default" padding="lg" className="max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Share Session</h3>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setShowShareModal(false)}
              />
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Student
                </label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Choose a student...</option>
                  {Array.isArray(students) && students.length > 0 ? (
                    students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.first_name} {student.last_name} ({student.username})
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      {Array.isArray(students) ? 'No students available' : 'Loading students...'}
                    </option>
                  )}
                </select>
                {/* Debug info */}
                <div className="text-xs text-gray-500 mt-1">
                  Students loaded: {Array.isArray(students) ? students.length : 'Not an array'} | 
                  Type: {typeof students}
                </div>
              </div>
              
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowShareModal(false)}
                  disabled={shareLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handleShareSession}
                  disabled={!selectedStudent}
                  loading={shareLoading}
                  icon={shareLoading ? undefined : <Share2 className="w-4 h-4" />}
                >
                  Share
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card variant="default" padding="lg" className="max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Payment Management</h3>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setShowPaymentModal(false)}
              />
            </div>
            
            <div className="space-y-6">
              <Input
                label="Amount (optional)"
                type="number"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount..."
                helperText="Leave empty to just toggle payment status"
                leftIcon={<DollarSign className="w-4 h-4" />}
              />
              
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowPaymentModal(false)}
                  disabled={paymentLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={handleTogglePayment}
                  loading={paymentLoading}
                  icon={paymentLoading ? undefined : <DollarSign className="w-4 h-4" />}
                >
                  Update Payment
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

            {/* Quiz Modal */}
      {showQuizModal && currentQuizQuestions.length > 0 && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card variant="default" padding="lg" className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Quiz: {session.title}</h3>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => {
                  setShowQuizModal(false);
                  setSuccessMessage('');
                }}
              />
            </div>
            
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${((Object.keys(quizAnswers).length / currentQuizQuestions.length) * 100)}%` 
                  }}
                ></div>
              </div>
              
              <p className="text-sm text-gray-600">
                Progress: {Object.keys(quizAnswers).length} / {currentQuizQuestions.length} questions answered
              </p>

              {/* Questions */}
              {currentQuizQuestions.map((question, index) => (
                <div key={index} className="border border-gray-200 rounded-xl p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">
                    {index + 1}. {question.question}
                  </h4>
                  
                  {question.type === 'multiple_choice' && question.options ? (
                    <div className="space-y-3">
                      {question.options.map((option, optIndex) => (
                        <label
                          key={optIndex}
                          className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value={option}
                            checked={quizAnswers[index] === option}
                            onChange={(e) => handleQuizAnswerChange(index, e.target.value)}
                            className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                          />
                          <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                            {String.fromCharCode(65 + optIndex)}
                          </span>
                          <span className="text-gray-700">{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      value={quizAnswers[index] || ''}
                      onChange={(e) => handleQuizAnswerChange(index, e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      rows={3}
                      placeholder="Enter your answer..."
                    />
                  )}
                </div>
              ))}
              
              {/* Submit Button */}
              <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowQuizModal(false);
                    setSuccessMessage('');
                  }}
                  disabled={quizSubmitting}
                >
                  Cancel
                </Button>
                
                <Button
                  variant="primary"
                  onClick={handleQuizSubmit}
                  loading={quizSubmitting}
                  disabled={Object.keys(quizAnswers).length === 0}
                  gradient
                >
                  Submit Quiz
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SessionDetail; 