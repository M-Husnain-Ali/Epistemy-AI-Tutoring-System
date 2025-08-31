from rest_framework import serializers
from .models import Payment
from tutoring_sessions.serializers import UserBasicSerializer

class PaymentSerializer(serializers.ModelSerializer):
    student = UserBasicSerializer(read_only=True)
    tutor = UserBasicSerializer(read_only=True)
    session_title = serializers.CharField(source='session.title', read_only=True)
    
    class Meta:
        model = Payment
        fields = (
            'id', 'session', 'session_title', 'student', 'tutor', 'amount', 
            'status', 'payment_method', 'transaction_id', 'notes',
            'created_at', 'updated_at', 'is_paid'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'is_paid')

class PaymentStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('status', 'notes')

class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('session', 'amount', 'payment_method', 'notes')
    
    def create(self, validated_data):
        session = validated_data['session']
        validated_data['student'] = session.student
        validated_data['tutor'] = session.tutor
        return super().create(validated_data) 