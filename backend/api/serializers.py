from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import (User, Profile, HealthLog, DoctorAdvice, SOS, Badge, 
                     OTPVerification, MiscarriageRiskAssessment, UltrasoundRiskAssessment)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'name', 'role', 'age', 'weight', 'trimester', 
                  'diet_type', 'symptoms', 'is_verified', 'date_joined']
        read_only_fields = ['id', 'date_joined', 'is_verified']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = User
        fields = ['email', 'name', 'password', 'password_confirm', 'role', 
                  'age', 'weight', 'trimester', 'diet_type']
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords do not match")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        # Create associated profile
        Profile.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    otp = serializers.CharField(max_length=6, required=False, allow_blank=True)
    
    def validate(self, data):
        email = data.get('email')
        password = data.get('password')
        
        if email and password:
            user = authenticate(username=email, password=password)
            if not user:
                raise serializers.ValidationError("Invalid credentials")
            data['user'] = user
        else:
            raise serializers.ValidationError("Must include email and password")
        
        return data


class OTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)


class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Profile
        fields = '__all__'


class HealthLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = HealthLog
        fields = '__all__'
        read_only_fields = ['user', 'logged_at']


class DoctorAdviceSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.name', read_only=True)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    
    class Meta:
        model = DoctorAdvice
        fields = '__all__'
        read_only_fields = ['doctor', 'created_at']


class SOSSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = SOS
        fields = '__all__'
        read_only_fields = ['user', 'created_at']


class BadgeSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = Badge
        fields = '__all__'
        read_only_fields = ['user', 'earned_at']


class MiscarriageRiskAssessmentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = MiscarriageRiskAssessment
        fields = '__all__'
        read_only_fields = ['user', 'pulse_pressure', 'bp_ratio', 'bs_squared', 
                           'risk_level', 'risk_score', 'confidence_score', 
                           'lime_explanation', 'recommendations', 'created_at', 'updated_at']


class UltrasoundRiskAssessmentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = UltrasoundRiskAssessment
        fields = '__all__'
        read_only_fields = ['user', 'risk_level', 'risk_score', 'detected_abnormalities',
                           'recommendations', 'created_at', 'updated_at']
