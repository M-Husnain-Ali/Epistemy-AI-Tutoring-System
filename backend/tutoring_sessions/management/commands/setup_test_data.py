from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from tutoring_sessions.models import Session
from payments.models import Payment
import uuid

User = get_user_model()

class Command(BaseCommand):
    help = 'Set up test data for the Epistemy Sessions application'

    def handle(self, *args, **options):
        self.stdout.write('Setting up test data...')
        
        # Create test tutor
        tutor, created = User.objects.get_or_create(
            username='ali',
            defaults={
                'email': 'ali@example.com',
                'first_name': 'Hassan',
                'last_name': 'Ali',
                'user_type': 'tutor',
                'bio': 'Experienced mathematics and physics tutor with over 5 years of teaching experience. I specialize in helping students understand complex concepts through interactive learning and AI-powered insights.',
                'calendly_link': 'https://calendly.com/hassan-ali',
                'specialties': 'Mathematics, Physics, Chemistry',
                'hourly_rate': '50',
                'years_experience': '5'
            }
        )
        if created:
            tutor.set_password('password123')
            tutor.save()
            self.stdout.write(f'Created tutor: {tutor.username}')
        else:
            self.stdout.write(f'Tutor already exists: {tutor.username}')
        
        # Create test student
        student, created = User.objects.get_or_create(
            username='student1',
            defaults={
                'email': 'student1@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'user_type': 'student'
            }
        )
        if created:
            student.set_password('password123')
            student.save()
            self.stdout.write(f'Created student: {student.username}')
        else:
            self.stdout.write(f'Student already exists: {student.username}')
        
        # Create test session
        session, created = Session.objects.get_or_create(
            title='Calculus – Introduction to Derivatives',
            tutor=tutor,
            student=student,
            defaults={
                'transcript': 'Today we covered the basics of derivatives. We started with the definition of a derivative as the limit of a difference quotient. We then explored the power rule for finding derivatives of polynomial functions. The student showed good understanding of the concept and was able to apply the power rule to several examples.',
                'status': 'ai_completed',
                'is_shared': True,
                'ai_topics': {
                    'main_subject': 'Mathematics',
                    'subtopics': ['Derivatives', 'Calculus Fundamentals', 'Power Rule'],
                    'complexity_level': 'Intermediate'
                },
                'ai_summary': 'This session covered the fundamental concept of derivatives in calculus. The student demonstrated good understanding of the definition and was able to apply the power rule effectively.',
                'ai_progress_evaluation': 'The student shows strong progress in understanding calculus concepts. Areas of strength include logical reasoning and formula application.',
                'ai_quiz_questions': [
                    {
                        'question': 'What is the derivative of x²?',
                        'options': ['2x', 'x', '2', 'x²'],
                        'correct_answer': '2x',
                        'explanation': 'The derivative of x² is 2x using the power rule.'
                    },
                    {
                        'question': 'What does the derivative represent?',
                        'options': ['Rate of change', 'Area under curve', 'Maximum value', 'Minimum value'],
                        'correct_answer': 'Rate of change',
                        'explanation': 'The derivative represents the instantaneous rate of change of a function.'
                    }
                ],
                'ai_feedback': 'Great progress in this session! Your understanding of derivatives is improving. Continue practicing with more complex examples to strengthen your skills.'
            }
        )
        if created:
            self.stdout.write(f'Created session: {session.title}')
        else:
            self.stdout.write(f'Session already exists: {session.title}')
        
        # Create test payment
        payment, created = Payment.objects.get_or_create(
            session=session,
            defaults={
                'student': student,
                'tutor': tutor,
                'amount': 50.00,
                'status': 'paid',
                'payment_method': 'dummy',
                'transaction_id': str(uuid.uuid4())[:16]
            }
        )
        if created:
            self.stdout.write(f'Created payment for session: {session.title}')
        else:
            self.stdout.write(f'Payment already exists for session: {session.title}')
        
        self.stdout.write(self.style.SUCCESS('Test data setup complete!'))
        self.stdout.write('You can now login with:')
        self.stdout.write('Tutor - Username: ali, Password: password123')
        self.stdout.write('Student - Username: student1, Password: password123') 