from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views
from . import ai_chat
from . import risk_detection_views

urlpatterns = [
    # Authentication
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login, name='login'),
    path('auth/verify-otp/', views.verify_otp_view, name='verify-otp'),
    path('auth/resend-otp/', views.resend_otp, name='resend-otp'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    
    # User Profile
    path('profile/', views.user_profile, name='user-profile'),
    path('pregnancy-start-date/', views.pregnancy_start_date, name='pregnancy-start-date'),
    path('daily-baby-message/', views.daily_baby_message, name='daily-baby-message'),
    path('daily-baby-timeline/', views.daily_message_timeline, name='daily-baby-timeline'),
    
    # Health Logs
    path('health-logs/', views.health_logs, name='health-logs'),
    
    # Doctor Advice
    path('doctor-advice/', views.doctor_advice, name='doctor-advice'),
    path('patients/', views.patients_list, name='patients-list'),
    path('patients/<int:patient_id>/', views.patient_detail, name='patient-detail'),
    
    # SOS
    path('sos/', views.sos_alerts, name='sos-alerts'),
    
    # Badges
    path('badges/', views.user_badges, name='user-badges'),
    
    # AI/ML Endpoints
    path('predict-diet/', views.predict_diet, name='predict-diet'),
    path('predict-risk/', views.predict_risk, name='predict-risk'),
    path('sentiment/', views.sentiment_analysis, name='sentiment-analysis'),
    
    # Risk Detection - Miscarriage Risk
    path('risk-detection/miscarriage/predict/', risk_detection_views.predict_miscarriage_risk, name='predict-miscarriage-risk'),
    path('risk-detection/miscarriage/assessments/', risk_detection_views.get_miscarriage_assessments, name='get-miscarriage-assessments'),
    path('risk-detection/miscarriage/assessments/<int:assessment_id>/', risk_detection_views.get_miscarriage_assessment_detail, name='get-miscarriage-assessment-detail'),
    
    # Risk Detection - Ultrasound Risk
    path('risk-detection/ultrasound/predict/', risk_detection_views.predict_ultrasound_risk, name='predict-ultrasound-risk'),
    path('risk-detection/ultrasound/predict-image/', risk_detection_views.predict_ultrasound_image_risk, name='predict-ultrasound-image-risk'),
    path('risk-detection/ultrasound/assessments/', risk_detection_views.get_ultrasound_assessments, name='get-ultrasound-assessments'),
    
    # Dashboard
    path('dashboard/', views.dashboard, name='dashboard'),
    
    # AI Chat
    path('ai-chat/', ai_chat.ai_chat, name='ai-chat'),
    path('ai-models/', ai_chat.get_ai_models, name='ai-models'),
]
