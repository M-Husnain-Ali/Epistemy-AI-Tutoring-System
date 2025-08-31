import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sessionsAPI } from '../../services/api';
import { Session } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { Card, Button, LoadingSpinner, StaggerContainer, StaggerItem, HoverScale } from '../ui';
import { 
  BookOpen, 
  Clock, 
  User, 
  Calendar, 
  Target, 
  TrendingUp, 
  Play,
  Award,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Share,
} from 'lucide-react';

const StudentVault: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'recent' | 'completed'>('all');
  const { user } = useAuth();

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await sessionsAPI.studentSessions();
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = sessions.filter(session => {
    if (filter === 'recent') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(session.created_at) >= oneWeekAgo;
    }
    if (filter === 'completed') {
      return session.status === 'completed';
    }
    return true;
  });

  const stats = {
    totalSessions: sessions.length,
    completedSessions: sessions.filter(s => s.status === 'completed').length,
    quizzesAvailable: sessions.filter(s => s.quiz_questions && s.quiz_questions.length > 0).length,
    averageProgress: sessions.length > 0 ? Math.round((sessions.filter(s => s.status === 'completed').length / sessions.length) * 100) : 0
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 flex justify-center items-center h-screen">
          <LoadingSpinner size="xl" text="Loading your learning vault..." />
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
        {/* Header Section */}
        <StaggerContainer className="mb-12">
          <StaggerItem>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
                  Welcome back, <span className="text-gradient">{user?.first_name}</span>
                </h1>
                <p className="text-xl text-gray-600">
                  Track your progress and access your personalized learning content
                </p>
              </div>
              <div className="hidden md:block">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-3xl flex items-center justify-center shadow-lg animate-pulse-gentle">
                  <BookOpen className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>
          </StaggerItem>

          {/* Stats Cards */}
          <StaggerItem>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[
                {
                  title: 'Total Sessions',
                  value: stats.totalSessions,
                  icon: BookOpen,
                  gradient: 'from-primary-500 to-accent-500',
                  description: 'Learning sessions'
                },
                {
                  title: 'Completed',
                  value: stats.completedSessions,
                  icon: CheckCircle,
                  gradient: 'from-success-500 to-success-600',
                  description: 'Sessions finished'
                },
                {
                  title: 'Quizzes Available',
                  value: stats.quizzesAvailable,
                  icon: Target,
                  gradient: 'from-secondary-500 to-primary-500',
                  description: 'Ready to take'
                },
                {
                  title: 'Progress',
                  value: `${stats.averageProgress}%`,
                  icon: TrendingUp,
                  gradient: 'from-accent-500 to-secondary-500',
                  description: 'Overall completion'
                }
              ].map((stat, index) => (
                <HoverScale key={stat.title} scale={1.02}>
                  <Card variant="glass" padding="lg" className="text-center group">
                    <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                    <div className="text-sm font-medium text-gray-700 mb-1">{stat.title}</div>
                    <div className="text-xs text-gray-500">{stat.description}</div>
                  </Card>
                </HoverScale>
              ))}
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* Sharing Summary */}
        {sessions.length > 0 && (
          <StaggerItem>
            <Card variant="glass" padding="lg" className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    📚 Your Learning Sessions
                  </h3>
                  <p className="text-gray-600">
                    You have <span className="font-medium text-primary-600">{sessions.length} session{sessions.length !== 1 ? 's' : ''}</span> shared by your tutors
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500 mb-1">Shared by:</div>
                  <div className="space-y-1">
                    {Array.from(new Set(sessions.map(s => `${s.tutor.first_name} ${s.tutor.last_name}`))).map((tutorName, index) => (
                      <div key={index} className="flex items-center text-sm">
                        <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
                        <span className="font-medium text-gray-700">{tutorName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </StaggerItem>
        )}

        {/* Filter Tabs */}
        <Card variant="glass" padding="sm" className="mb-8 inline-block">
          <div className="flex space-x-2">
            {[
              { id: 'all', label: 'All Sessions', count: sessions.length },
              { id: 'recent', label: 'Recent', count: sessions.filter(s => {
                const oneWeekAgo = new Date();
                oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                return new Date(s.created_at) >= oneWeekAgo;
              }).length },
              { id: 'completed', label: 'Completed', count: stats.completedSessions }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  filter === tab.id
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </Card>

        {/* Sessions Grid */}
        {filteredSessions.length === 0 ? (
          <Card variant="default" padding="xl" className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Sessions Yet</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Ask your tutor to share sessions with you to start your learning journey with AI-powered insights.
            </p>
            <Button 
              as={Link}
              to="/student/tutors"
              variant="secondary" 
              size="lg"
            >
              Contact Your Tutor
            </Button>
          </Card>
        ) : (
          <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSessions.map((session, index) => (
              <StaggerItem key={session.id}>
                <HoverScale scale={1.02}>
                  <Card variant="default" padding="lg" hover className="h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                          session.status === 'completed' 
                            ? 'bg-gradient-to-r from-success-500 to-success-600'
                            : session.status === 'processing'
                            ? 'bg-gradient-to-r from-warning-500 to-warning-600'
                            : 'bg-gradient-to-r from-primary-500 to-secondary-600'
                        }`}>
                          {session.status === 'completed' ? (
                            <CheckCircle className="w-6 h-6 text-white" />
                          ) : session.status === 'processing' ? (
                            <Clock className="w-6 h-6 text-white" />
                          ) : (
                            <Play className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                            {session.title}
                          </h3>
                          <div className="flex items-center text-sm text-gray-600 mt-1">
                            <User className="w-4 h-4 mr-1" />
                            <span className="text-gray-500">Shared by</span>
                            <span className="font-medium text-primary-600 ml-1">
                            {session.tutor.first_name} {session.tutor.last_name}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end space-y-2">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        session.status === 'completed'
                          ? 'bg-success-100 text-success-700'
                          : session.status === 'processing'
                          ? 'bg-warning-100 text-warning-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {session.status === 'completed' ? 'Complete' : 
                         session.status === 'processing' ? 'Processing' : 'New'}
                        </div>
                        <div className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium flex items-center">
                          <Share className="w-3 h-3 mr-1" />
                          Shared
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>Session: </span>
                        <span className="ml-1">
                        {new Date(session.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                        </span>
                      </div>
                      {session.shared_at && (
                        <div className="flex items-center text-sm text-primary-600 mb-2">
                          <Share className="w-4 h-4 mr-1" />
                          <span>Shared: </span>
                          <span className="ml-1 font-medium">
                            {new Date(session.shared_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      )}
                      
                      {session.topics && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            📚 {session.topics.main_topic}
                          </p>
                          {session.topics.subtopics && session.topics.subtopics.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {session.topics.subtopics.slice(0, 3).map((subtopic, index) => (
                                <span
                                  key={index}
                                  className="inline-block bg-primary-100 text-primary-700 text-xs px-2 py-1 rounded-full"
                                >
                                  {subtopic}
                                </span>
                              ))}
                              {session.topics.subtopics.length > 3 && (
                                <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                                  +{session.topics.subtopics.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 pt-4 border-t border-gray-100">
                      <Button
                        as={Link}
                        to={`/session/${session.id}`}
                        variant="primary"
                        size="sm"
                        icon={<ArrowRight className="w-4 h-4" />}
                        iconPosition="right"
                        className="flex-1"
                      >
                        View Session
                      </Button>
                      
                      {session.quiz_questions && session.quiz_questions.length > 0 && (
                        <Button
                          as={Link}
                          to={`/session/${session.id}`}
                          variant={session.quiz_attempt?.attempted ? "outline" : "secondary"}
                          size="sm"
                          icon={<Target className="w-4 h-4" />}
                          className="flex-1"
                        >
                          {session.quiz_attempt?.attempted 
                            ? `Quiz: ${session.quiz_attempt.score?.toFixed(0)}%` 
                            : `Take Quiz (${session.quiz_questions.length})`
                          }
                        </Button>
                      )}
                    </div>


                  </Card>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}

        {/* Achievement Section */}
        {stats.completedSessions >= 5 && (
          <Card variant="gradient" padding="lg" className="mt-12 text-center">
            <div className="flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-primary-600 mr-2" />
              <h3 className="text-xl font-bold text-gray-900">Achievement Unlocked!</h3>
            </div>
            <p className="text-gray-600 mb-4">
              You've completed {stats.completedSessions} sessions! Keep up the great work.
            </p>
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 border border-primary-200 rounded-full text-primary-700 text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Learning Champion</span>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentVault; 