from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.utils import timezone
from django.utils.dateparse import parse_date
from datetime import datetime, timedelta
import random

from .models import User, Profile, HealthLog, DoctorAdvice, SOS, Badge
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer, OTPSerializer,
    ProfileSerializer, HealthLogSerializer, DoctorAdviceSerializer,
    SOSSerializer, BadgeSerializer
)
from .utils import create_otp, send_otp_email, verify_otp, send_sos_alert, calculate_risk_score, award_badge
from .daily_messages import (
    get_message_for_day,
    get_all_messages,
    calculate_gestational_day,
    estimate_due_date,
    validate_lmp_date,
    MAX_GESTATIONAL_DAYS,
)


# Authentication Views
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """User registration endpoint"""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        
        # Send OTP for email verification
        otp = create_otp(user.email)
        send_otp_email(user.email, otp)
        
        return Response({
            'message': 'Registration successful. Please verify your email with OTP.',
            'email': user.email
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """User login endpoint with OTP verification"""
    email = request.data.get('email')
    password = request.data.get('password')
    otp = request.data.get('otp')
    
    # Authenticate user
    user = authenticate(username=email, password=password)
    
    if not user:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    
    # If OTP not provided, send OTP
    if not otp:
        otp_code = create_otp(email)
        send_otp_email(email, otp_code)
        return Response({
            'message': 'OTP sent to your email',
            'requires_otp': True
        }, status=status.HTTP_200_OK)
    
    # Verify OTP
    if not verify_otp(email, otp):
        return Response({'error': 'Invalid or expired OTP'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Mark user as verified
    user.is_verified = True
    user.save()
    
    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': UserSerializer(user).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp_view(request):
    """Verify OTP endpoint"""
    serializer = OTPSerializer(data=request.data)
    if serializer.is_valid():
        email = serializer.validated_data['email']
        otp = serializer.validated_data['otp']
        
        if verify_otp(email, otp):
            # Update user verification status
            try:
                user = User.objects.get(email=email)
                user.is_verified = True
                user.save()
                return Response({'message': 'Email verified successfully'}, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                pass
            
            return Response({'message': 'OTP verified successfully'}, status=status.HTTP_200_OK)
        
        return Response({'error': 'Invalid or expired OTP'}, status=status.HTTP_400_BAD_REQUEST)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def resend_otp(request):
    """Resend OTP endpoint"""
    email = request.data.get('email')
    
    if not email:
        return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
        otp = create_otp(email)
        send_otp_email(email, otp)
        
        return Response({'message': 'OTP sent successfully'}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


# User Profile Views
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    """Get or update user profile"""
    user = request.user
    
    if request.method == 'GET':
        user_data = UserSerializer(user).data
        profile_data = ProfileSerializer(user.profile).data if hasattr(user, 'profile') else {}
        
        return Response({
            'user': user_data,
            'profile': profile_data
        }, status=status.HTTP_200_OK)
    
    elif request.method == 'PUT':
        # Update user data
        user_serializer = UserSerializer(user, data=request.data, partial=True)
        if user_serializer.is_valid():
            user_serializer.save()
        
        # Update profile data
        if hasattr(user, 'profile'):
            profile_serializer = ProfileSerializer(user.profile, data=request.data, partial=True)
            if profile_serializer.is_valid():
                profile_serializer.save()
        
        return Response({
            'message': 'Profile updated successfully',
            'user': UserSerializer(user).data
        }, status=status.HTTP_200_OK)


def _get_or_create_profile(user):
    profile, _ = Profile.objects.get_or_create(user=user)
    return profile


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def pregnancy_start_date(request):
    """Save or fetch the pregnancy start date (LMP)."""
    profile = _get_or_create_profile(request.user)

    if request.method == 'GET':
        return Response({
            'lmp_date': profile.lmp_date,
            'due_date': profile.expected_delivery_date or estimate_due_date(profile.lmp_date)
            if profile.lmp_date else None,
            'can_update': profile.lmp_date is None
        }, status=status.HTTP_200_OK)

    lmp_date_str = request.data.get('lmp_date')
    lmp_date = parse_date(lmp_date_str) if lmp_date_str else None

    if not lmp_date:
        return Response({'error': 'A valid lmp_date (YYYY-MM-DD) is required.'}, status=status.HTTP_400_BAD_REQUEST)

    if profile.lmp_date:
        return Response({'error': 'Pregnancy start date already saved.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        validate_lmp_date(lmp_date)
    except ValueError as exc:
        return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    profile.lmp_date = lmp_date
    profile.expected_delivery_date = estimate_due_date(lmp_date)
    profile.save()

    return Response({
        'message': 'Pregnancy start date saved successfully.',
        'lmp_date': profile.lmp_date,
        'due_date': profile.expected_delivery_date,
        'can_update': False
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_baby_message(request):
    """Return the daily baby message for the current or requested gestational day."""
    profile = _get_or_create_profile(request.user)

    if not profile.lmp_date:
        return Response({
            'error': 'Pregnancy start date not set.',
            'needs_lmp': True
        }, status=status.HTTP_400_BAD_REQUEST)

    day_param = request.query_params.get('day')
    if day_param:
        try:
            day_number = int(day_param)
        except ValueError:
            return Response({'error': 'day must be a number between 1 and 280.'}, status=status.HTTP_400_BAD_REQUEST)
        if not (1 <= day_number <= MAX_GESTATIONAL_DAYS):
            return Response({'error': 'day must be between 1 and 280.'}, status=status.HTTP_400_BAD_REQUEST)
    else:
        day_number = calculate_gestational_day(profile.lmp_date)

    if not day_number:
        return Response({'error': 'Unable to calculate gestational day.'}, status=status.HTTP_400_BAD_REQUEST)

    message = get_message_for_day(day_number)
    if not message:
        return Response({'error': 'Daily message unavailable for this day.'}, status=status.HTTP_404_NOT_FOUND)

    next_day = min(day_number + 1, MAX_GESTATIONAL_DAYS)
    next_message = get_message_for_day(next_day)

    response_data = {
        'today': timezone.now().date(),
        'lmp_date': profile.lmp_date,
        'due_date': profile.expected_delivery_date or estimate_due_date(profile.lmp_date),
        'gestational_day': day_number,
        'gestational_week': message.get('week'),
        'gestational_month': message.get('month'),
        'day_of_week': message.get('day_of_week'),
        'progress_percent': round((day_number / MAX_GESTATIONAL_DAYS) * 100, 1),
        'current_message': message,
        'next_message': next_message if next_day != day_number else None,
    }

    if day_param:
        response_data['is_preview'] = True

    return Response(response_data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_message_timeline(request):
    """Return the entire set of daily messages for timeline/slider views."""
    messages = get_all_messages()
    if not messages:
        return Response({'messages': [], 'weeks': []}, status=status.HTTP_200_OK)

    weeks_summary = []
    seen_weeks = set()
    for entry in messages:
        week = entry.get('week')
        if week and week not in seen_weeks:
            weeks_summary.append({
                'week': week,
                'representative_day': entry.get('day'),
                'scientific_update': entry.get('scientific_update'),
                'message_from_baby': entry.get('message_from_baby'),
            })
            seen_weeks.add(week)

    return Response({
        'messages': messages,
        'weeks': weeks_summary
    }, status=status.HTTP_200_OK)


# Health Log Views
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def health_logs(request):
    """Get all health logs or create new log"""
    if request.method == 'GET':
        logs = HealthLog.objects.filter(user=request.user)
        serializer = HealthLogSerializer(logs, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    elif request.method == 'POST':
        serializer = HealthLogSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            
            # Check for healthy streak badge
            recent_logs = HealthLog.objects.filter(
                user=request.user,
                logged_at__gte=timezone.now() - timedelta(days=7)
            ).count()
            
            if recent_logs >= 7:
                award_badge(request.user, 'healthy_streak')
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Doctor Advice Views
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def doctor_advice(request):
    """Get advice or send advice (for doctors)"""
    if request.method == 'GET':
        if request.user.role == 'patient':
            advice = DoctorAdvice.objects.filter(patient=request.user)
        else:
            advice = DoctorAdvice.objects.filter(doctor=request.user)
        
        serializer = DoctorAdviceSerializer(advice, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    elif request.method == 'POST':
        if request.user.role != 'doctor':
            return Response({'error': 'Only doctors can send advice'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = DoctorAdviceSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(doctor=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def patients_list(request):
    """Get all patients (for doctors)"""
    if request.user.role != 'doctor':
        return Response({'error': 'Only doctors can access this'}, status=status.HTTP_403_FORBIDDEN)
    
    patients = User.objects.filter(role='patient')
    serializer = UserSerializer(patients, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def patient_detail(request, patient_id):
    """Get detailed patient information (for doctors)"""
    if request.user.role != 'doctor':
        return Response({'error': 'Only doctors can access this'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        patient = User.objects.get(id=patient_id, role='patient')
        health_logs = HealthLog.objects.filter(user=patient)[:10]
        
        return Response({
            'patient': UserSerializer(patient).data,
            'profile': ProfileSerializer(patient.profile).data if hasattr(patient, 'profile') else {},
            'health_logs': HealthLogSerializer(health_logs, many=True).data,
            'risk_assessment': calculate_risk_score(patient)
        }, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)


# SOS Views
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def sos_alerts(request):
    """Get SOS alerts or create new alert"""
    if request.method == 'GET':
        if request.user.role == 'doctor':
            alerts = SOS.objects.all()
        else:
            alerts = SOS.objects.filter(user=request.user)
        
        serializer = SOSSerializer(alerts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    elif request.method == 'POST':
        serializer = SOSSerializer(data=request.data)
        if serializer.is_valid():
            sos = serializer.save(user=request.user)
            
            # Send SOS alerts
            send_sos_alert(
                request.user,
                sos.latitude,
                sos.longitude,
                sos.location_address
            )
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Badge Views
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_badges(request):
    """Get user badges"""
    badges = Badge.objects.filter(user=request.user)
    serializer = BadgeSerializer(badges, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


# AI/ML Endpoints (Mock implementations)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def predict_diet(request):
    """AI-based diet prediction endpoint"""
    user = request.user
    
    # Mock diet plans based on trimester and diet type
    diet_plans = {
        'vegetarian': {
            1: {
                'breakfast': ['Poha with vegetables', 'Idli with sambar', 'Upma with nuts'],
                'lunch': ['Dal rice with sabzi', 'Chapati with paneer curry', 'Vegetable pulao with raita'],
                'snacks': ['Fresh fruits', 'Sprouts salad', 'Coconut water'],
                'dinner': ['Khichdi with ghee', 'Chapati with dal', 'Vegetable soup with bread']
            },
            2: {
                'breakfast': ['Paratha with curd', 'Dosa with chutney', 'Oats with milk and fruits'],
                'lunch': ['Rajma rice', 'Chole with rice', 'Mixed dal with chapati'],
                'snacks': ['Dry fruits', 'Banana smoothie', 'Roasted chana'],
                'dinner': ['Palak paneer with chapati', 'Vegetable biryani', 'Dal khichdi']
            },
            3: {
                'breakfast': ['Besan chilla', 'Moong dal chilla', 'Vegetable sandwich'],
                'lunch': ['Sambar rice', 'Kadhi rice', 'Vegetable curry with chapati'],
                'snacks': ['Buttermilk', 'Fresh juice', 'Dates and nuts'],
                'dinner': ['Light khichdi', 'Vegetable soup', 'Chapati with sabzi']
            }
        },
        'non_vegetarian': {
            1: {
                'breakfast': ['Egg paratha', 'Omelette with toast', 'Boiled eggs with upma'],
                'lunch': ['Chicken curry with rice', 'Fish curry with chapati', 'Egg curry with rice'],
                'snacks': ['Fresh fruits', 'Boiled eggs', 'Chicken soup'],
                'dinner': ['Grilled chicken with vegetables', 'Fish with chapati', 'Egg bhurji with roti']
            },
            2: {
                'breakfast': ['Egg dosa', 'Chicken sandwich', 'Scrambled eggs with bread'],
                'lunch': ['Mutton curry with rice', 'Chicken biryani', 'Fish fry with dal rice'],
                'snacks': ['Chicken salad', 'Egg sandwich', 'Fresh juice'],
                'dinner': ['Chicken soup', 'Grilled fish', 'Egg curry with chapati']
            },
            3: {
                'breakfast': ['Boiled eggs', 'Chicken porridge', 'Egg white omelette'],
                'lunch': ['Light chicken curry', 'Steamed fish', 'Egg curry with rice'],
                'snacks': ['Chicken broth', 'Boiled eggs', 'Fresh fruits'],
                'dinner': ['Grilled chicken', 'Fish soup', 'Light egg curry']
            }
        }
    }
    
    diet_type = user.diet_type if user.diet_type in diet_plans else 'vegetarian'
    trimester = user.trimester if user.trimester in [1, 2, 3] else 1
    
    plan = diet_plans[diet_type][trimester]
    
    # Add nutritional recommendations
    recommendations = {
        1: ['Folic acid rich foods', 'Iron supplements', 'Avoid raw foods'],
        2: ['Calcium rich foods', 'Protein intake', 'Stay hydrated'],
        3: ['Small frequent meals', 'High fiber foods', 'Avoid spicy foods']
    }
    
    return Response({
        'diet_plan': plan,
        'recommendations': recommendations[trimester],
        'calories_target': 2200 + (trimester * 100),
        'water_intake': '8-10 glasses per day',
        'supplements': ['Folic acid', 'Iron', 'Calcium', 'Vitamin D']
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def predict_risk(request):
    """AI-based risk prediction endpoint"""
    user = request.user
    risk_data = calculate_risk_score(user)
    
    # Add recommendations based on risk level
    recommendations = {
        'high': [
            'Immediate doctor consultation required',
            'Monitor blood pressure daily',
            'Complete bed rest recommended',
            'Avoid stress and heavy activities'
        ],
        'medium': [
            'Regular checkups recommended',
            'Monitor vitals weekly',
            'Maintain healthy diet',
            'Light exercise with doctor approval'
        ],
        'low': [
            'Continue healthy lifestyle',
            'Regular prenatal checkups',
            'Stay active with yoga',
            'Maintain balanced diet'
        ]
    }
    
    return Response({
        'risk_score': risk_data['risk_score'],
        'risk_level': risk_data['risk_level'],
        'risk_factors': risk_data['risk_factors'],
        'recommendations': recommendations[risk_data['risk_level']],
        'next_checkup': 'Within 7 days' if risk_data['risk_level'] == 'high' else 'Within 2 weeks'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def sentiment_analysis(request):
    """NLP-based mood/sentiment analysis"""
    text = request.data.get('text', '')
    
    # Simple sentiment analysis (mock)
    positive_words = ['happy', 'good', 'great', 'wonderful', 'excited', 'joyful', 'blessed']
    negative_words = ['sad', 'worried', 'anxious', 'tired', 'stressed', 'pain', 'uncomfortable']
    
    text_lower = text.lower()
    
    positive_count = sum(1 for word in positive_words if word in text_lower)
    negative_count = sum(1 for word in negative_words if word in text_lower)
    
    if positive_count > negative_count:
        sentiment = 'positive'
        mood = 'happy'
        suggestion = 'Keep up the positive energy! Continue your healthy routine.'
    elif negative_count > positive_count:
        sentiment = 'negative'
        mood = 'stressed'
        suggestion = 'Try relaxation techniques like meditation or prenatal yoga. Talk to your doctor if needed.'
    else:
        sentiment = 'neutral'
        mood = 'calm'
        suggestion = 'Maintain balance with proper rest and nutrition.'
    
    return Response({
        'sentiment': sentiment,
        'mood': mood,
        'confidence': random.uniform(0.7, 0.95),
        'suggestion': suggestion,
        'relaxation_tips': [
            'Practice deep breathing',
            'Listen to calming music',
            'Take a warm bath',
            'Do prenatal yoga'
        ]
    }, status=status.HTTP_200_OK)


# Dashboard endpoint
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request):
    """Get dashboard data for user"""
    user = request.user

    # Get recent health logs
    recent_logs = HealthLog.objects.filter(user=user)[:7]

    # Get badges
    badges = Badge.objects.filter(user=user)

    
    # Get latest advice
    latest_advice = DoctorAdvice.objects.filter(patient=user, is_read=False).first()
    
    # Calculate streak
    streak = HealthLog.objects.filter(
        user=user,
        logged_at__gte=timezone.now() - timedelta(days=7)
    ).count()
    
    # Get risk assessment
    risk = calculate_risk_score(user)
    
    # Motivational quotes
    quotes = [
        "Every day you're getting closer to meeting your little one! 💕",
        "You're doing an amazing job! Keep taking care of yourself. 🌟",
        "Your body is creating a miracle. Rest and nourish yourself. 🌸",
        "Stay positive, stay healthy, stay blessed! 🙏",
        "You are stronger than you think! 💪"
    ]
    
    daily_message_data = None
    if hasattr(user, 'profile') and user.profile.lmp_date:
        gestational_day = calculate_gestational_day(user.profile.lmp_date)
        if gestational_day:
            daily_message = get_message_for_day(gestational_day)
            if daily_message:
                daily_message_data = {
                    'gestational_day': gestational_day,
                    'gestational_week': daily_message.get('week'),
                    'message_from_baby': daily_message.get('message_from_baby'),
                    'scientific_update': daily_message.get('scientific_update'),
                    'mental_health_support': daily_message.get('mental_health_support'),
                    'next_milestone': daily_message.get('next_milestone'),
                    'progress_percent': round((gestational_day / MAX_GESTATIONAL_DAYS) * 100, 1)
                }

    return Response({
        'user': UserSerializer(user).data,
        'health_logs': HealthLogSerializer(recent_logs, many=True).data,
        'badges': BadgeSerializer(badges, many=True).data,
        'latest_advice': DoctorAdviceSerializer(latest_advice).data if latest_advice else None,
        'streak': streak,
        'risk_assessment': risk,
        'daily_quote': random.choice(quotes),
        'daily_baby_message': daily_message_data,
        'stats': {
            'total_logs': HealthLog.objects.filter(user=user).count(),
            'total_badges': badges.count(),
            'days_to_delivery': (user.profile.expected_delivery_date - timezone.now().date()).days if hasattr(user, 'profile') and user.profile.expected_delivery_date else None
        }
    }, status=status.HTTP_200_OK)
