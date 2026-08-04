from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from .models import PersonalizedPlan
from .serializers import PersonalizedPlanSerializer
from .plan_generator import generate_plan_for_user


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_personalized_plan(request):
    """
    Get latest personalized plan for logged-in user
    If no plan exists for today, generates one
    """
    user = request.user
    today = timezone.now().date()
    
    try:
        # Try to get existing plan for today
        plan = PersonalizedPlan.objects.get(user=user, date=today)
    except PersonalizedPlan.DoesNotExist:
        # Generate new plan
        try:
            plan = generate_plan_for_user(user, today)
        except Exception as e:
            return Response(
                {'error': f'Failed to generate plan: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    serializer = PersonalizedPlanSerializer(plan)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_plan(request):
    """
    Force-generate a new plan for specific date or today
    """
    user = request.user
    date_str = request.data.get('date')
    
    if date_str:
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )
    else:
        target_date = timezone.now().date()
    
    try:
        plan = generate_plan_for_user(user, target_date)
        serializer = PersonalizedPlanSerializer(plan)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response(
            {'error': f'Failed to generate plan: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_plan_by_date(request, date_str):
    """
    Get plan for a specific date
    """
    user = request.user
    
    try:
        target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response(
            {'error': 'Invalid date format. Use YYYY-MM-DD'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        plan = PersonalizedPlan.objects.get(user=user, date=target_date)
        serializer = PersonalizedPlanSerializer(plan)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except PersonalizedPlan.DoesNotExist:
        return Response(
            {'error': 'No plan found for this date'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_plan_history(request):
    """
    Get plan history for user (last 30 days)
    """
    user = request.user
    days = int(request.query_params.get('days', 30))
    
    start_date = timezone.now().date() - timedelta(days=days)
    plans = PersonalizedPlan.objects.filter(
        user=user,
        date__gte=start_date
    ).order_by('-date')
    
    serializer = PersonalizedPlanSerializer(plans, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)
