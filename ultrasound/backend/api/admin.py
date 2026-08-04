from django.contrib import admin
from .models import Analysis

@admin.register(Analysis)
class AnalysisAdmin(admin.ModelAdmin):
    list_display = ("id", "fetal_condition", "growth_status", "risk_level", "created_at")
    readonly_fields = ("created_at",)
