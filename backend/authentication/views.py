from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from .serializers import UserSerializer, RegisterSerializer, LoginSerializer, ForgotPasswordSerializer, ResetPasswordSerializer
from .authentication import generate_tokens

User = get_user_model()

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        tokens = generate_tokens(user)
        user_data = UserSerializer(user).data
        
        return Response({
            'user': user_data,
            'tokens': tokens,
            'message': 'User registered successfully'
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        tokens = generate_tokens(user)
        user_data = UserSerializer(user).data
        
        return Response({
            'user': user_data,
            'tokens': tokens,
            'message': 'Login successful'
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

@api_view(['PUT'])
def update_profile(request):
    """Update user profile information"""
    user = request.user
    serializer = UserSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({
            'user': serializer.data,
            'message': 'Profile updated successfully'
        })
    return Response({
        'errors': serializer.errors,
        'message': 'Failed to update profile'
    }, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def tutor_landing_page(request, username):
    """Public landing page for tutors"""
    tutor = get_object_or_404(User, username=username, user_type='tutor')
    
    # Get basic session stats (public info only)
    total_sessions = tutor.tutor_sessions.filter(status='completed').count()
    
    return Response({
        'tutor': {
            'id': tutor.id,
            'first_name': tutor.first_name,
            'last_name': tutor.last_name,
            'bio': tutor.bio,
            'profile_picture': tutor.profile_picture.url if tutor.profile_picture else None,
            'calendly_link': tutor.calendly_link,
            'specialties': tutor.specialties,
            'hourly_rate': tutor.hourly_rate,
            'years_experience': tutor.years_experience,
            'total_sessions': total_sessions,
        }
    })

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def forgot_password(request):
    """Verify email and username combination and return reset tokens"""
    serializer = ForgotPasswordSerializer(data=request.data)
    if serializer.is_valid():
        try:
            reset_data = serializer.save()
            return Response({
                'message': 'Email and username verified successfully',
                'uid': reset_data['uid'],
                'token': reset_data['token'],
                'user_name': f"{reset_data['user'].first_name} {reset_data['user'].last_name}"
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': 'Failed to verify credentials. Please try again.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def reset_password(request, uidb64, token):
    """Reset password with token"""
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
        
        if not default_token_generator.check_token(user, token):
            return Response({
                'error': 'Invalid or expired reset link'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = ResetPasswordSerializer(data=request.data)
        if serializer.is_valid():
            user.set_password(serializer.validated_data['password'])
            user.save()
            
            return Response({
                'message': 'Password reset successfully'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response({
            'error': 'Invalid reset link'
        }, status=status.HTTP_400_BAD_REQUEST)

class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_type = self.request.query_params.get('user_type')
        queryset = User.objects.all()
        if user_type:
            queryset = queryset.filter(user_type=user_type)
        return queryset 