from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    USER_TYPE_CHOICES = (
        ('tutor', 'Tutor'),
        ('student', 'Student'),
    )
    
    # Use email as the unique identifier for authentication
    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=True)  # Keep username but make email primary
    
    USERNAME_FIELD = 'email'  # Use email for authentication instead of username
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']  # Required fields for createsuperuser
    
    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES, default='student')
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True)
    bio = models.TextField(blank=True)
    calendly_link = models.URLField(blank=True)
    
    # Tutor-specific fields
    specialties = models.CharField(max_length=500, blank=True, help_text="Comma-separated list of specialties")
    hourly_rate = models.CharField(max_length=20, blank=True, help_text="Hourly rate as string (e.g., '50')")
    years_experience = models.CharField(max_length=10, blank=True, help_text="Years of experience")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.username} ({self.user_type})"
    
    @property
    def is_tutor(self):
        return self.user_type == 'tutor'
    
    @property
    def is_student(self):
        return self.user_type == 'student' 