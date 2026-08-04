from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (User, Profile, HealthLog, DoctorAdvice, SOS, Badge, 
                     OTPVerification, MiscarriageRiskAssessment, UltrasoundRiskAssessment)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'name', 'role', 'is_verified', 'date_joined']
    list_filter = ['role', 'is_verified', 'is_active']
    search_fields = ['email', 'name']
    ordering = ['-date_joined']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('name', 'age', 'weight', 'trimester', 'diet_type', 'symptoms')}),
        ('Permissions', {'fields': ('role', 'is_active', 'is_staff', 'is_superuser', 'is_verified')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'password1', 'password2', 'role'),
        }),
    )


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'blood_pressure_systolic', 'blood_pressure_diastolic', 'sugar_level', 'last_checkup_date']
    search_fields = ['user__name', 'user__email']
    list_filter = ['last_checkup_date']


@admin.register(HealthLog)
class HealthLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'weight', 'bp_systolic', 'bp_diastolic', 'sugar_level', 'mood', 'logged_at']
    list_filter = ['logged_at', 'mood']
    search_fields = ['user__name', 'user__email']
    ordering = ['-logged_at']


@admin.register(DoctorAdvice)
class DoctorAdviceAdmin(admin.ModelAdmin):
    list_display = ['patient', 'doctor', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']
    search_fields = ['patient__name', 'doctor__name']
    ordering = ['-created_at']


@admin.register(SOS)
class SOSAdmin(admin.ModelAdmin):
    list_display = ['user', 'status', 'latitude', 'longitude', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['user__name', 'user__email']
    ordering = ['-created_at']


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ['user', 'badge_type', 'title', 'earned_at']
    list_filter = ['badge_type', 'earned_at']
    search_fields = ['user__name', 'title']
    ordering = ['-earned_at']


@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    list_display = ['email', 'otp', 'is_verified', 'created_at', 'expires_at']
    list_filter = ['is_verified', 'created_at']
    search_fields = ['email']
    ordering = ['-created_at']


@admin.register(MiscarriageRiskAssessment)
class MiscarriageRiskAssessmentAdmin(admin.ModelAdmin):
    list_display = ['user', 'risk_level', 'risk_score', 'confidence_score', 'created_at']
    list_filter = ['risk_level', 'created_at']
    search_fields = ['user__name', 'user__email']
    ordering = ['-created_at']
    readonly_fields = ['pulse_pressure', 'bp_ratio', 'bs_squared', 'created_at', 'updated_at']


@admin.register(UltrasoundRiskAssessment)
class UltrasoundRiskAssessmentAdmin(admin.ModelAdmin):
    list_display = ['user', 'risk_level', 'gestational_age', 'ultrasound_date', 'created_at']
    list_filter = ['risk_level', 'ultrasound_date', 'created_at']
    search_fields = ['user__name', 'user__email']
    ordering = ['-ultrasound_date']
    readonly_fields = ['created_at', 'updated_at']
