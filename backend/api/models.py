from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'doctor')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
    ]
    
    DIET_CHOICES = [
        ('vegetarian', 'Vegetarian'),
        ('non_vegetarian', 'Non-Vegetarian'),
        ('vegan', 'Vegan'),
    ]
    
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='patient')
    age = models.IntegerField(null=True, blank=True)
    weight = models.FloatField(null=True, blank=True, help_text='Weight in kg')
    trimester = models.IntegerField(null=True, blank=True, choices=[(1, '1st'), (2, '2nd'), (3, '3rd')])
    diet_type = models.CharField(max_length=20, choices=DIET_CHOICES, default='vegetarian')
    symptoms = models.TextField(blank=True, help_text='Current symptoms')
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.email})"
    
    class Meta:
        db_table = 'users'


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    blood_pressure_systolic = models.IntegerField(null=True, blank=True)
    blood_pressure_diastolic = models.IntegerField(null=True, blank=True)
    sugar_level = models.FloatField(null=True, blank=True, help_text='Blood sugar in mg/dL')
    hemoglobin = models.FloatField(null=True, blank=True, help_text='Hemoglobin in g/dL')
    last_checkup_date = models.DateField(null=True, blank=True)
    expected_delivery_date = models.DateField(null=True, blank=True)
    lmp_date = models.DateField(null=True, blank=True, help_text='Last menstrual period (pregnancy start date)')
    emergency_contact_name = models.CharField(max_length=255, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Profile of {self.user.name}"
    
    class Meta:
        db_table = 'profiles'


class HealthLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='health_logs')
    weight = models.FloatField(help_text='Weight in kg')
    bp_systolic = models.IntegerField(null=True, blank=True)
    bp_diastolic = models.IntegerField(null=True, blank=True)
    sugar_level = models.FloatField(null=True, blank=True)
    mood = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)
    logged_at = models.DateTimeField(default=timezone.now)
    
    def __str__(self):
        return f"{self.user.name} - {self.logged_at.strftime('%Y-%m-%d')}"
    
    class Meta:
        db_table = 'health_logs'
        ordering = ['-logged_at']


class DoctorAdvice(models.Model):
    patient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_advice')
    doctor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='given_advice')
    message = models.TextField()
    recommendation = models.TextField(blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Advice from {self.doctor.name} to {self.patient.name}"
    
    class Meta:
        db_table = 'doctor_advice'
        ordering = ['-created_at']


class SOS(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('acknowledged', 'Acknowledged'),
        ('resolved', 'Resolved'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sos_alerts')
    latitude = models.FloatField()
    longitude = models.FloatField()
    location_address = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"SOS Alert - {self.user.name} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"
    
    class Meta:
        db_table = 'sos_alerts'
        ordering = ['-created_at']


class Badge(models.Model):
    BADGE_TYPES = [
        ('yoga_star', 'Yoga Star'),
        ('healthy_streak', 'Healthy Streak'),
        ('diet_master', 'Diet Master'),
        ('checkup_champion', 'Checkup Champion'),
        ('hydration_hero', 'Hydration Hero'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='badges')
    badge_type = models.CharField(max_length=50, choices=BADGE_TYPES)
    title = models.CharField(max_length=100)
    description = models.TextField()
    earned_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.name} - {self.title}"
    
    class Meta:
        db_table = 'badges'
        ordering = ['-earned_at']


class OTPVerification(models.Model):
    email = models.EmailField()
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_verified = models.BooleanField(default=False)
    
    def __str__(self):
        return f"OTP for {self.email}"
    
    def is_valid(self):
        return not self.is_verified and timezone.now() < self.expires_at
    
    class Meta:
        db_table = 'otp_verifications'
        ordering = ['-created_at']


class MiscarriageRiskAssessment(models.Model):
    """Model to store miscarriage risk assessment data"""
    RISK_LEVEL_CHOICES = [
        ('low', 'Low Risk'),
        ('mid', 'Medium Risk'),
        ('high', 'High Risk'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='miscarriage_assessments')
    
    # Maternal Health Features (from Kaggle dataset)
    age = models.IntegerField(help_text='Age in years')
    systolic_bp = models.IntegerField(help_text='Systolic Blood Pressure (mmHg)')
    diastolic_bp = models.IntegerField(help_text='Diastolic Blood Pressure (mmHg)')
    blood_sugar = models.FloatField(help_text='Blood Sugar Level (mmol/L)')
    body_temp = models.FloatField(help_text='Body Temperature (°F)')
    heart_rate = models.IntegerField(help_text='Heart Rate (bpm)')
    
    # Calculated features
    pulse_pressure = models.FloatField(null=True, blank=True)
    bp_ratio = models.FloatField(null=True, blank=True)
    bs_squared = models.FloatField(null=True, blank=True)
    
    # Risk prediction results
    risk_level = models.CharField(max_length=10, choices=RISK_LEVEL_CHOICES)
    risk_score = models.FloatField(help_text='Risk probability score (0-1)')
    confidence_score = models.FloatField(help_text='Model confidence (0-1)')
    
    # LIME explanation data (stored as JSON)
    lime_explanation = models.JSONField(null=True, blank=True, help_text='LIME feature importance')
    
    # Recommendations
    recommendations = models.JSONField(default=list, help_text='List of recommendations')
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.name} - {self.risk_level} ({self.created_at.strftime('%Y-%m-%d')})"
    
    class Meta:
        db_table = 'miscarriage_risk_assessments'
        ordering = ['-created_at']


class UltrasoundRiskAssessment(models.Model):
    """Model to store ultrasound-based maternal-fetal risk assessment"""
    RISK_LEVEL_CHOICES = [
        ('low', 'Low Risk'),
        ('medium', 'Medium Risk'),
        ('high', 'High Risk'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ultrasound_assessments')
    
    # Ultrasound image (for AI analysis)
    ultrasound_image = models.ImageField(upload_to='ultrasound_images/', null=True, blank=True, help_text='Ultrasound image for AI analysis')
    
    # Ultrasound measurements (optional if using image)
    gestational_age = models.IntegerField(null=True, blank=True, help_text='Gestational age in weeks')
    fetal_heart_rate = models.IntegerField(null=True, blank=True, help_text='Fetal heart rate (bpm)')
    amniotic_fluid_index = models.FloatField(null=True, blank=True, help_text='Amniotic Fluid Index (cm)')
    placental_position = models.CharField(max_length=50, null=True, blank=True, help_text='Placental position')
    fetal_weight_estimate = models.FloatField(null=True, blank=True, help_text='Estimated fetal weight (grams)')
    
    # Additional measurements
    biparietal_diameter = models.FloatField(null=True, blank=True, help_text='BPD in mm')
    femur_length = models.FloatField(null=True, blank=True, help_text='FL in mm')
    abdominal_circumference = models.FloatField(null=True, blank=True, help_text='AC in mm')
    
    # AI-based results
    fetal_condition = models.CharField(max_length=50, null=True, blank=True, help_text='AI-detected fetal condition')
    growth_status = models.CharField(max_length=50, null=True, blank=True, help_text='AI-detected growth status')
    
    # Risk assessment
    risk_level = models.CharField(max_length=10, choices=RISK_LEVEL_CHOICES)
    risk_score = models.FloatField(help_text='Risk probability score (0-1)')
    confidence_score = models.FloatField(null=True, blank=True, help_text='AI confidence score (0-1)')
    detected_abnormalities = models.JSONField(default=list, help_text='List of detected abnormalities')
    
    # Recommendations
    recommendations = models.JSONField(default=list, help_text='Medical recommendations')
    next_checkup_date = models.DateField(null=True, blank=True)
    
    # Metadata
    ultrasound_date = models.DateField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.name} - Ultrasound {self.ultrasound_date}"
    
    class Meta:
        db_table = 'ultrasound_risk_assessments'
        ordering = ['-ultrasound_date']
