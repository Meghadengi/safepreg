from django.urls import path
from .views import UploadView, ReportsView

urlpatterns = [
    path('upload/', UploadView.as_view(), name='upload'),
    path('reports/', ReportsView.as_view(), name='reports'),
]
