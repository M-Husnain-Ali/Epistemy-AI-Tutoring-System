import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionsAPI } from '../../services/api';
import { Card, Button, Input, StaggerContainer, StaggerItem } from '../ui';
import { 
  Upload, 
  FileText, 
  Video, 
  ArrowLeft, 
  AlertTriangle,
  X,
  FileVideo,
  Info,
  Sparkles
} from 'lucide-react';

const UploadSession: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    transcript: '',
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Session title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Title must be at least 5 characters long';
    }
    
    // Transcript is only required if no video file is uploaded
    if (!videoFile && !formData.transcript.trim()) {
      newErrors.transcript = 'Session transcript is required when no video file is provided';
    } else if (!videoFile && formData.transcript.length < 50) {
      newErrors.transcript = 'Transcript must be at least 50 characters long';
    }
    
    // Either video file or transcript must be provided
    if (!videoFile && !formData.transcript.trim()) {
      newErrors.general = 'Please provide either a video file or a transcript';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('video/')) {
      setErrors({ ...errors, video: 'Please select a valid video file' });
      return;
    }
    
    // Validate file size (500MB upload limit, but warn about transcription limit)
    const maxSize = 500 * 1024 * 1024; // 500MB
    const transcriptionLimit = 25 * 1024 * 1024; // 25MB for auto-transcription
    
    if (file.size > maxSize) {
      setErrors({ ...errors, video: 'File size must be less than 500MB' });
      return;
    }
    
    setVideoFile(file);
    
    // Warn about transcription limitation for files over 25MB
    if (file.size > transcriptionLimit) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setErrors({ 
        ...errors, 
        video: `⚠️ File size is ${fileSizeMB}MB. Files over 25MB cannot be auto-transcribed and will require manual transcript entry.`
      });
    } else {
      setErrors({ ...errors, video: '' });
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setVideoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('transcript', formData.transcript);
      if (videoFile) {
        data.append('video_file', videoFile);
      }

      // Simulate upload progress (in real app, you'd track actual progress)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      await sessionsAPI.create(data);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Small delay to show completion
      setTimeout(() => {
        navigate('/tutor/dashboard');
      }, 1000);
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error || 'Upload failed. Please try again.' });
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-secondary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-secondary-400/10 to-primary-400/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/10 to-secondary-400/10 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      <div className="relative z-10 container-custom pt-24 pb-12">
        <StaggerContainer>
          {/* Header */}
          <StaggerItem>
            <div className="flex items-center justify-between mb-12">
              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ArrowLeft className="w-4 h-4" />}
                  onClick={() => navigate('/tutor/dashboard')}
                  className="mb-4"
                >
                  Back to Dashboard
                </Button>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
                  Upload Session
                </h1>
                <p className="text-xl text-gray-600">
                  Share your tutoring session and let AI generate insights automatically
                </p>
              </div>
              <div className="hidden md:block">
                <div className="w-20 h-20 bg-gradient-to-br from-secondary-500 to-primary-600 rounded-3xl flex items-center justify-center shadow-lg animate-pulse-gentle">
                  <Upload className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>
          </StaggerItem>

          {/* Main Form */}
          <StaggerItem>
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* General Error */}
                {errors.general && (
                  <Card variant="default" padding="md" className="border-error-200 bg-error-50">
                    <div className="flex items-center space-x-3 text-error-700">
                      <AlertTriangle className="w-5 h-5" />
                      <span>{errors.general}</span>
                    </div>
                  </Card>
                )}

                {/* Session Title */}
                <Card variant="default" padding="lg">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Session Details</h3>
                      <p className="text-sm text-gray-600">Basic information about your tutoring session</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <Input
                      label="Session Title"
                      name="title"
                      type="text"
                      required
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g., Calculus - Introduction to Derivatives"
                      error={errors.title}
                      helperText="Choose a descriptive title that summarizes the session content"
                    />

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {videoFile ? 'Additional Notes (Optional)' : 'Session Transcript'}
                        {!videoFile && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <textarea
                        name="transcript"
                        required={!videoFile}
                        rows={videoFile ? 6 : 12}
                        className="w-full px-4 py-3 text-gray-900 placeholder-gray-400 bg-white border border-gray-200 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                        placeholder={
                          videoFile 
                            ? "Add any additional context or notes about this session (optional)..."
                            : "Paste your session transcript here. Include the full conversation between you and your student..."
                        }
                        value={formData.transcript}
                        onChange={handleChange}
                      />
                      {errors.transcript && (
                        <p className="mt-2 text-sm text-error-600">{errors.transcript}</p>
                      )}
                      <p className="mt-2 text-sm text-gray-500">
                        {videoFile 
                          ? "The AI will extract content from your video file and use any additional notes you provide"
                          : "The AI will analyze this transcript to generate insights, quizzes, and feedback"
                        }
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Video Upload */}
                <Card variant="default" padding="lg">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-lg flex items-center justify-center">
                      <Video className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Video File</h3>
                                              <p className="text-sm text-gray-600">Upload the session recording - AI will extract and analyze the content automatically</p>
                    </div>
                  </div>

                  {!videoFile ? (
                    <div
                      className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 ${
                        dragActive
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Upload className="w-8 h-8 text-gray-400" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">
                        Drop your video file here
                      </h4>
                      <p className="text-gray-600 mb-4">
                        or click to browse files
                      </p>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => fileInputRef.current?.click()}
                        icon={<FileVideo className="w-4 h-4" />}
                      >
                        Choose File
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                      <p className="text-xs text-gray-500 mt-4">
                                                    Supports MP4, AVI, MOV files up to 25MB
                      </p>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-success-500 to-success-600 rounded-lg flex items-center justify-center">
                            <FileVideo className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{videoFile.name}</p>
                            <p className="text-sm text-gray-500">{formatFileSize(videoFile.size)}</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeFile}
                          icon={<X className="w-4 h-4" />}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {errors.video && (
                    <p className="mt-2 text-sm text-error-600">{errors.video}</p>
                  )}
                </Card>

                {/* Info Card */}
                <Card variant="glass" padding="lg" className="border-primary-200 bg-primary-50/50">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-primary-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-primary-900 mb-2">What happens after upload?</h4>
                      <ul className="text-sm text-primary-800 space-y-1">
                        <li>• AI analyzes your transcript for key topics and learning objectives</li>
                        <li>• Generates personalized quizzes and feedback</li>
                        <li>• Creates progress tracking insights</li>
                        <li>• Session becomes available for sharing with students</li>
                      </ul>
                    </div>
                  </div>
                </Card>

                {/* Upload Progress */}
                {loading && (
                  <Card variant="default" padding="lg">
                    <div className="text-center">
                      <div className="flex items-center justify-center space-x-3 mb-4">
                        <Sparkles className="w-6 h-6 text-primary-600 animate-pulse" />
                        <h4 className="text-lg font-semibold text-gray-900">
                          Processing Your Session
                        </h4>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                        <div
                          className="bg-gradient-to-r from-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-gray-600">
                        {uploadProgress < 30 ? (videoFile ? 'Uploading video file...' : 'Uploading files...') :
                         uploadProgress < 50 ? (videoFile ? 'Extracting audio from video...' : 'Processing transcript...') :
                         uploadProgress < 70 ? (videoFile ? 'Transcribing video content...' : 'Analyzing transcript...') :
                         uploadProgress < 90 ? 'Generating AI insights...' :
                         'Almost done!'}
                      </p>
                    </div>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate('/tutor/dashboard')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    gradient
                    loading={loading}
                    icon={loading ? undefined : <Upload className="w-5 h-5" />}
                    className="min-w-[150px]"
                  >
                    {loading ? `${Math.round(uploadProgress)}%` : 'Upload Session'}
                  </Button>
                </div>
              </form>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </div>
    </div>
  );
};

export default UploadSession; 