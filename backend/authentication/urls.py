from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('profile/', views.profile, name='profile'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('forgot-password/', views.forgot_password, name='forgot_password'),
    path('reset-password/<str:uidb64>/<str:token>/', views.reset_password, name='reset_password'),
    path('users/', views.UserListView.as_view(), name='user_list'),
    # Public landing page for tutors
    path('tutor/<str:username>/', views.tutor_landing_page, name='tutor_landing_page'),
] 