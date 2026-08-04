from django.urls import path
from . import views

urlpatterns = [
    path('personalized-plan/', views.get_personalized_plan, name='get-personalized-plan'),
    path('personalized-plan/generate/', views.generate_plan, name='generate-plan'),
    path('personalized-plan/<str:date_str>/', views.get_plan_by_date, name='get-plan-by-date'),
    path('personalized-plan/history/', views.get_plan_history, name='get-plan-history'),
]
