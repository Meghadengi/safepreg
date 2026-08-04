"""
Risk Detection Views for Miscarriage and Ultrasound Risk Assessment
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.utils import timezone
from datetime import timedelta
import os
from django.conf import settings

from .models import MiscarriageRiskAssessment, UltrasoundRiskAssessment
from .serializers import MiscarriageRiskAssessmentSerializer, UltrasoundRiskAssessmentSerializer
from .ml_models.risk_predictor import MiscarriageRiskPredictor
from .llm_explanations import generate_miscarriage_explanation


# Initialize predictors (singleton pattern)
miscarriage_predictor = MiscarriageRiskPredictor()
ultrasound_predictor = None

def get_ultrasound_predictor():
    global ultrasound_predictor
    if ultrasound_predictor is None:
        from .ultrasound_ml.predict import UltrasoundPredictor
        model_path = os.path.join(settings.BASE_DIR, 'api', 'ultrasound_ml', 'model.h5')
        dataset_dir = os.path.join(settings.BASE_DIR, '..', 'ultrasound', 'Data')
        ultrasound_predictor = UltrasoundPredictor(model_path, dataset_dir if os.path.exists(dataset_dir) else None)
    return ultrasound_predictor


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def predict_miscarriage_risk(request):
    """
    Predict miscarriage risk based on maternal health vitals
    
    Expected input:
    {
        "age": 25,
        "systolic_bp": 120,
        "diastolic_bp": 80,
        "blood_sugar": 6.5,
        "body_temp": 98.6,
        "heart_rate": 75
    }
    """
    user = request.user
    
    # Extract data from request
    data = {
        'Age': request.data.get('age', user.age or 25),
        'SystolicBP': request.data.get('systolic_bp'),
        'DiastolicBP': request.data.get('diastolic_bp'),
        'BS': request.data.get('blood_sugar'),
        'BodyTemp': request.data.get('body_temp'),
        'HeartRate': request.data.get('heart_rate')
    }
    
    # Validate required fields
    required_fields = ['SystolicBP', 'DiastolicBP', 'BS', 'BodyTemp', 'HeartRate']
    missing_fields = [field for field in required_fields if data.get(field) is None]
    
    if missing_fields:
        return Response({
            'error': f'Missing required fields: {", ".join(missing_fields)}'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Get prediction from ML model
        prediction = miscarriage_predictor.predict(data)
        
        if 'error' in prediction:
            return Response({
                'error': prediction['error'],
                'message': 'Model prediction failed. Using fallback assessment.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Calculate engineered features
        pulse_pressure = data['SystolicBP'] - data['DiastolicBP']
        bp_ratio = data['SystolicBP'] / (data['DiastolicBP'] + 1)
        bs_squared = data['BS'] ** 2
        
        # Save assessment to database
        assessment = MiscarriageRiskAssessment.objects.create(
            user=user,
            age=data['Age'],
            systolic_bp=data['SystolicBP'],
            diastolic_bp=data['DiastolicBP'],
            blood_sugar=data['BS'],
            body_temp=data['BodyTemp'],
            heart_rate=data['HeartRate'],
            pulse_pressure=pulse_pressure,
            bp_ratio=bp_ratio,
            bs_squared=bs_squared,
            risk_level=prediction['risk_level'],
            risk_score=prediction['risk_score'],
            confidence_score=prediction['confidence'],
            recommendations=prediction['recommendations']
        )
        
        # Prepare response
        calculated_features = {
            'pulse_pressure': pulse_pressure,
            'bp_ratio': round(bp_ratio, 2),
            'bs_squared': round(bs_squared, 2)
        }

        response_data = {
            'assessment_id': assessment.id,
            'risk_level': prediction['risk_level'],
            'risk_score': prediction['risk_score'],
            'confidence': prediction['confidence'],
            'recommendations': prediction['recommendations'],
            'vitals': {
                'age': data['Age'],
                'systolic_bp': data['SystolicBP'],
                'diastolic_bp': data['DiastolicBP'],
                'blood_sugar': data['BS'],
                'body_temp': data['BodyTemp'],
                'heart_rate': data['HeartRate']
            },
            'calculated_features': calculated_features,
            'next_checkup': get_next_checkup_date(prediction['risk_level']),
            'created_at': assessment.created_at.isoformat()
        }
        
        # LLM-based or rule-based natural language explanation (always present)
        response_data['llm_explanation'] = generate_miscarriage_explanation(
            vitals=response_data['vitals'],
            calculated_features=calculated_features,
            prediction={
                'risk_level': prediction['risk_level'],
                'risk_score': prediction['risk_score'],
                'confidence': prediction['confidence'],
                'recommendations': prediction['recommendations'],
            },
        )
        
        return Response(response_data, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'error': str(e),
            'message': 'An error occurred during risk assessment'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_miscarriage_assessments(request):
    """
    Get all miscarriage risk assessments for the authenticated user
    """
    user = request.user
    
    # Get query parameters
    limit = request.query_params.get('limit', 10)
    
    try:
        limit = int(limit)
    except ValueError:
        limit = 10
    
    assessments = MiscarriageRiskAssessment.objects.filter(user=user)[:limit]
    serializer = MiscarriageRiskAssessmentSerializer(assessments, many=True)
    
    # Calculate statistics
    if assessments.exists():
        latest = assessments.first()
        high_risk_count = assessments.filter(risk_level='high').count()
        
        stats = {
            'total_assessments': assessments.count(),
            'latest_risk_level': latest.risk_level,
            'latest_risk_score': latest.risk_score,
            'high_risk_count': high_risk_count,
            'last_assessment_date': latest.created_at.isoformat()
        }
    else:
        stats = {
            'total_assessments': 0,
            'message': 'No assessments found'
        }
    
    return Response({
        'assessments': serializer.data,
        'statistics': stats
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_miscarriage_assessment_detail(request, assessment_id):
    """
    Get detailed information about a specific assessment
    """
    user = request.user
    
    try:
        assessment = MiscarriageRiskAssessment.objects.get(id=assessment_id, user=user)
        serializer = MiscarriageRiskAssessmentSerializer(assessment)
        
        return Response(serializer.data, status=status.HTTP_200_OK)
        
    except MiscarriageRiskAssessment.DoesNotExist:
        return Response({
            'error': 'Assessment not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def predict_ultrasound_image_risk(request):
    """
    Predict ultrasound risk using AI image analysis (CNN model)
    
    Expected input:
    - ultrasound_image: Image file
    - ultrasound_date: Date (optional)
    - notes: Text (optional)
    """
    user = request.user
    
    # Get uploaded image
    image_file = request.FILES.get('ultrasound_image')
    if not image_file:
        return Response({
            'error': 'No ultrasound image uploaded'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Create assessment record with image
        assessment = UltrasoundRiskAssessment.objects.create(
            user=user,
            ultrasound_image=image_file,
            ultrasound_date=request.data.get('ultrasound_date', timezone.now().date()),
            notes=request.data.get('notes', ''),
            risk_level='low',  # Temporary, will be updated
            risk_score=0.0  # Temporary, will be updated
        )
        
        # Run AI prediction on the image
        try:
            predictor = get_ultrasound_predictor()
            result = predictor.predict(assessment.ultrasound_image.path)
            
            # Update assessment with AI results
            assessment.fetal_condition = result.get('fetal_condition', 'Unknown')
            assessment.growth_status = result.get('growth_status', 'Unknown')
            assessment.risk_level = result.get('risk_level', 'low')
            assessment.risk_score = result.get('confidence', 0.5)
            assessment.confidence_score = result.get('confidence', 0.5)
            
            # Generate recommendations based on AI results
            recommendations = generate_ai_ultrasound_recommendations(
                result.get('fetal_condition'),
                result.get('growth_status'),
                result.get('risk_level')
            )
            assessment.recommendations = recommendations
            
            # Calculate next checkup date
            assessment.next_checkup_date = calculate_next_ultrasound_date(
                result.get('risk_level', 'low'), 
                20  # Default gestational age
            )
            
            assessment.save()
            
            serializer = UltrasoundRiskAssessmentSerializer(assessment)
            
            return Response({
                'assessment': serializer.data,
                'ai_analysis': {
                    'fetal_condition': result.get('fetal_condition'),
                    'growth_status': result.get('growth_status'),
                    'risk_level': result.get('risk_level'),
                    'confidence': result.get('confidence'),
                    'scores': result.get('scores', {})
                },
                'message': 'AI ultrasound analysis completed successfully'
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            # If AI prediction fails, delete the assessment
            assessment.delete()
            return Response({
                'error': 'AI prediction failed',
                'details': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
    except Exception as e:
        return Response({
            'error': str(e),
            'message': 'An error occurred during ultrasound assessment'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def predict_ultrasound_risk(request):
    """
    Predict ultrasound-based maternal-fetal risk
    
    Expected input:
    {
        "gestational_age": 20,
        "fetal_heart_rate": 140,
        "amniotic_fluid_index": 12.5,
        "placental_position": "anterior",
        "fetal_weight_estimate": 350,
        "biparietal_diameter": 48.5,
        "femur_length": 32.0,
        "abdominal_circumference": 165.0,
        "ultrasound_date": "2024-01-15",
        "notes": "Regular checkup"
    }
    """
    user = request.user
    
    # Extract data
    required_fields = ['gestational_age', 'fetal_heart_rate', 'amniotic_fluid_index', 
                      'placental_position', 'fetal_weight_estimate', 'ultrasound_date']
    
    missing_fields = [field for field in required_fields if not request.data.get(field)]
    
    if missing_fields:
        return Response({
            'error': f'Missing required fields: {", ".join(missing_fields)}'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Rule-based risk assessment for ultrasound
        risk_factors = []
        risk_score = 0.0
        
        gestational_age = int(request.data.get('gestational_age'))
        fetal_heart_rate = int(request.data.get('fetal_heart_rate'))
        amniotic_fluid_index = float(request.data.get('amniotic_fluid_index'))
        
        # Assess fetal heart rate
        if fetal_heart_rate < 110 or fetal_heart_rate > 160:
            risk_factors.append('Abnormal fetal heart rate')
            risk_score += 0.3
        
        # Assess amniotic fluid
        if amniotic_fluid_index < 5:
            risk_factors.append('Oligohydramnios (low amniotic fluid)')
            risk_score += 0.4
        elif amniotic_fluid_index > 25:
            risk_factors.append('Polyhydramnios (excess amniotic fluid)')
            risk_score += 0.3
        
        # Determine risk level
        if risk_score >= 0.6:
            risk_level = 'high'
        elif risk_score >= 0.3:
            risk_level = 'medium'
        else:
            risk_level = 'low'
        
        # Generate recommendations
        recommendations = generate_ultrasound_recommendations(risk_level, risk_factors)
        
        # Save assessment
        assessment = UltrasoundRiskAssessment.objects.create(
            user=user,
            gestational_age=gestational_age,
            fetal_heart_rate=fetal_heart_rate,
            amniotic_fluid_index=amniotic_fluid_index,
            placental_position=request.data.get('placental_position'),
            fetal_weight_estimate=float(request.data.get('fetal_weight_estimate')),
            biparietal_diameter=request.data.get('biparietal_diameter'),
            femur_length=request.data.get('femur_length'),
            abdominal_circumference=request.data.get('abdominal_circumference'),
            risk_level=risk_level,
            risk_score=risk_score,
            detected_abnormalities=risk_factors,
            recommendations=recommendations,
            ultrasound_date=request.data.get('ultrasound_date'),
            notes=request.data.get('notes', ''),
            next_checkup_date=calculate_next_ultrasound_date(risk_level, gestational_age)
        )
        
        serializer = UltrasoundRiskAssessmentSerializer(assessment)
        
        return Response({
            'assessment': serializer.data,
            'message': 'Ultrasound risk assessment completed successfully'
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'error': str(e),
            'message': 'An error occurred during ultrasound assessment'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_ultrasound_assessments(request):
    """
    Get all ultrasound assessments for the authenticated user
    """
    user = request.user
    assessments = UltrasoundRiskAssessment.objects.filter(user=user)
    serializer = UltrasoundRiskAssessmentSerializer(assessments, many=True)
    
    return Response({
        'assessments': serializer.data,
        'count': assessments.count()
    }, status=status.HTTP_200_OK)


# Helper functions

def get_next_checkup_date(risk_level):
    """Calculate next checkup date based on risk level"""
    if risk_level == 'high':
        return 'Within 24-48 hours'
    elif risk_level == 'mid':
        return 'Within 3-5 days'
    else:
        return 'Within 2 weeks'


def generate_ultrasound_recommendations(risk_level, risk_factors):
    """Generate recommendations based on ultrasound assessment"""
    recommendations = []
    
    if risk_level == 'high':
        recommendations = [
            '⚠️ URGENT: Consult your obstetrician immediately',
            '🏥 Additional ultrasound may be required',
            '📊 Continuous fetal monitoring recommended',
            '💊 Follow all prescribed treatments strictly'
        ]
    elif risk_level == 'medium':
        recommendations = [
            '⚠️ Schedule follow-up ultrasound within 1-2 weeks',
            '📊 Monitor fetal movements daily',
            '🥗 Maintain healthy diet and hydration',
            '📞 Contact doctor if you notice any changes'
        ]
    else:
        recommendations = [
            '✅ Fetal development appears normal',
            '📅 Continue regular prenatal checkups',
            '🥗 Maintain balanced nutrition',
            '🚶‍♀️ Stay active with light exercise'
        ]
    
    # Add specific recommendations for detected issues
    for factor in risk_factors:
        if 'heart rate' in factor.lower():
            recommendations.append('💓 Monitor fetal heart rate closely')
        if 'fluid' in factor.lower():
            recommendations.append('💧 Discuss fluid management with doctor')
    
    return recommendations


def generate_ai_ultrasound_recommendations(fetal_condition, growth_status, risk_level):
    """Generate recommendations based on AI ultrasound analysis"""
    recommendations = []
    
    if risk_level == 'high' or fetal_condition == 'Abnormal':
        recommendations = [
            '🚨 URGENT: Immediate consultation with obstetrician required',
            '🏥 Additional diagnostic tests recommended',
            '📊 Continuous fetal monitoring advised',
            '💊 Follow all prescribed treatments strictly',
            '📞 Contact emergency services if you experience pain or bleeding'
        ]
    elif growth_status == 'Delayed':
        recommendations = [
            '⚠️ Schedule follow-up ultrasound within 1-2 weeks',
            '📊 Monitor fetal movements daily',
            '🥗 Ensure adequate nutrition and hydration',
            '💊 Take prescribed vitamins and supplements',
            '📞 Report any concerns to your healthcare provider'
        ]
    else:
        recommendations = [
            '✅ Fetal development appears normal based on AI analysis',
            '📅 Continue regular prenatal checkups',
            '🥗 Maintain balanced nutrition',
            '🚶‍♀️ Stay active with light exercise',
            '😊 Keep stress levels low'
        ]
    
    # Add AI-specific note
    recommendations.append('🤖 AI Analysis: This assessment uses deep learning CNN model')
    recommendations.append('⚕️ Always consult with your healthcare provider for medical decisions')
    
    return recommendations


def calculate_next_ultrasound_date(risk_level, gestational_age):
    """Calculate next ultrasound date"""
    from datetime import date, timedelta
    
    if risk_level == 'high':
        days = 7
    elif risk_level == 'medium':
        days = 14
    else:
        # Standard interval based on gestational age
        if gestational_age and gestational_age < 28:
            days = 28
        else:
            days = 14
    
    return date.today() + timedelta(days=days)
