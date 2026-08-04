from rest_framework import serializers
from .models import Analysis


class AnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = Analysis
        fields = [
            'id', 'image', 'fetal_condition', 'growth_status', 'risk_level', 'raw_scores', 'created_at'
        ]
        read_only_fields = ['id', 'fetal_condition', 'growth_status', 'risk_level', 'raw_scores', 'created_at']
