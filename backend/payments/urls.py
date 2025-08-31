from django.urls import path
from . import views

urlpatterns = [
    # Payment management
    path('payments/', views.PaymentListCreateView.as_view(), name='payment_list_create'),
    path('payment/<int:pk>/', views.PaymentDetailView.as_view(), name='payment_detail'),
    
    # Payment processing
    path('payment/<int:session_id>/toggle/', views.toggle_payment_status, name='toggle_payment'),
    path('payment/<int:session_id>/process/', views.process_dummy_payment, name='process_payment'),
    
    # Tutor earnings
    path('tutor/earnings/', views.tutor_earnings, name='tutor_earnings'),
] 