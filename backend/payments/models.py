from django.db import models
from django.contrib.auth import get_user_model
from tutoring_sessions.models import Session

User = get_user_model()

class Payment(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )
    
    session = models.OneToOneField(Session, on_delete=models.CASCADE, related_name='payment')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tutor_payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=50, default='dummy')
    transaction_id = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Payment for {self.session.title} - {self.status}"
    
    @property
    def is_paid(self):
        return self.status == 'paid' 