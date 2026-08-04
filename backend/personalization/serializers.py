from rest_framework import serializers
from .models import PersonalizedPlan, NutritionLog, YogaLog


class PersonalizedPlanSerializer(serializers.ModelSerializer):
    """Serializer for PersonalizedPlan model"""
    
    is_current = serializers.BooleanField(read_only=True)
    total_calories = serializers.IntegerField(read_only=True)
    has_morning_yoga = serializers.BooleanField(read_only=True)
    has_evening_yoga = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = PersonalizedPlan
        fields = [
            'id',
            'user',
            'date',
            'nutrition',
            'yoga',
            'generated_at',
            'source',
            'profile_snapshot',
            'consult_physician',
            'physician_reason',
            'is_current',
            'total_calories',
            'has_morning_yoga',
            'has_evening_yoga'
        ]
        read_only_fields = ['id', 'user', 'generated_at']


class NutritionLogSerializer(serializers.ModelSerializer):
    """Serializer for NutritionLog model"""
    
    class Meta:
        model = NutritionLog
        fields = [
            'id',
            'user',
            'plan',
            'date',
            'meal_type',
            'food_items',
            'calories_consumed',
            'logged_at'
        ]
        read_only_fields = ['id', 'user', 'logged_at']


class YogaLogSerializer(serializers.ModelSerializer):
    """Serializer for YogaLog model"""
    
    class Meta:
        model = YogaLog
        fields = [
            'id',
            'user',
            'plan',
            'date',
            'session_type',
            'poses_completed',
            'duration_minutes',
            'logged_at',
            'notes'
        ]
        read_only_fields = ['id', 'user', 'logged_at']
