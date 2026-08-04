from django.contrib import admin
from .models import PersonalizedPlan, NutritionLog, YogaLog


@admin.register(PersonalizedPlan)
class PersonalizedPlanAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'source', 'consult_physician', 'generated_at']
    list_filter = ['date', 'source', 'consult_physician']
    search_fields = ['user__email', 'user__name']
    readonly_fields = ['generated_at']
    date_hierarchy = 'date'


@admin.register(NutritionLog)
class NutritionLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'meal_type', 'calories_consumed', 'logged_at']
    list_filter = ['date', 'meal_type']
    search_fields = ['user__email']
    date_hierarchy = 'date'


@admin.register(YogaLog)
class YogaLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'date', 'session_type', 'duration_minutes', 'logged_at']
    list_filter = ['date', 'session_type']
    search_fields = ['user__email']
    date_hierarchy = 'date'
