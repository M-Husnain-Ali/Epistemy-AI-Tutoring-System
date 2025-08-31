from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from tutoring_sessions.models import Session
from .models import Payment
from .serializers import PaymentSerializer, PaymentStatusUpdateSerializer, PaymentCreateSerializer
import uuid

User = get_user_model()

class PaymentListCreateView(generics.ListCreateAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_tutor:
            return Payment.objects.filter(tutor=user)
        else:
            return Payment.objects.filter(student=user)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PaymentCreateSerializer
        return PaymentSerializer

class PaymentDetailView(generics.RetrieveUpdateAPIView):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_tutor:
            return Payment.objects.filter(tutor=user)
        else:
            return Payment.objects.filter(student=user)
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return PaymentStatusUpdateSerializer
        return PaymentSerializer

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_payment_status(request, session_id):
    """
    Toggle payment status for a session (dummy payment functionality)
    """
    try:
        session = Session.objects.get(id=session_id)
        
        # Check if user is the tutor for this session
        if session.tutor != request.user:
            return Response(
                {'error': 'Only the tutor can manage payment status'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    except Session.DoesNotExist:
        return Response(
            {'error': 'Session not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Check if session has a student assigned
    if not session.student:
        return Response(
            {'error': 'Session must have a student assigned before managing payment'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Get or create payment for this session
    payment, created = Payment.objects.get_or_create(
        session=session,
        defaults={
            'student': session.student,
            'tutor': session.tutor,
            'amount': request.data.get('amount', 50.00),  # Default amount
            'payment_method': 'dummy',
            'transaction_id': str(uuid.uuid4())[:16],
        }
    )
    
    # Toggle payment status
    if payment.status == 'paid':
        payment.status = 'pending'
        message = 'Payment marked as pending'
    else:
        payment.status = 'paid'
        payment.transaction_id = str(uuid.uuid4())[:16]
        message = 'Payment marked as paid'
    
    payment.save()
    
    return Response({
        'payment': PaymentSerializer(payment).data,
        'message': message
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def process_dummy_payment(request, session_id):
    """
    Process a dummy payment for a session
    """
    try:
        session = Session.objects.get(id=session_id)
        
        # Check if user has access to this session
        if not (session.student == request.user or session.is_shared):
            return Response(
                {'error': 'Permission denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    except Session.DoesNotExist:
        return Response(
            {'error': 'Session not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    
    amount = request.data.get('amount', 50.00)
    payment_method = request.data.get('payment_method', 'credit_card')
    
    # Create or update payment
    payment, created = Payment.objects.get_or_create(
        session=session,
        defaults={
            'student': request.user,
            'tutor': session.tutor,
            'amount': amount,
            'payment_method': payment_method,
            'transaction_id': str(uuid.uuid4())[:16],
            'status': 'paid',  # Auto-approve for dummy payment
        }
    )
    
    if not created:
        payment.amount = amount
        payment.payment_method = payment_method
        payment.status = 'paid'
        payment.transaction_id = str(uuid.uuid4())[:16]
        payment.save()
    
    return Response({
        'payment': PaymentSerializer(payment).data,
        'message': 'Payment processed successfully'
    }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def tutor_earnings(request):
    """
    Get tutor's earnings summary
    """
    if not request.user.is_tutor:
        return Response(
            {'error': 'Only tutors can access earnings'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    payments = Payment.objects.filter(tutor=request.user, status='paid')
    total_earnings = sum(payment.amount for payment in payments)
    total_sessions = payments.count()
    
    return Response({
        'total_earnings': total_earnings,
        'total_paid_sessions': total_sessions,
        'average_per_session': total_earnings / total_sessions if total_sessions > 0 else 0,
        'payments': PaymentSerializer(payments, many=True).data
    }) 