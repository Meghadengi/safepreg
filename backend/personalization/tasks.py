"""
Celery tasks for scheduled plan generation
"""
from celery import shared_task
from django.utils import timezone
from django.contrib.auth import get_user_model
from .plan_generator import generate_plan_for_user

User = get_user_model()


@shared_task
def generate_daily_plans():
    """
    Generate plans for all users for today
    Run this task daily via Celery Beat
    """
    today = timezone.now().date()
    users = User.objects.filter(is_active=True)
    
    success_count = 0
    error_count = 0
    
    for user in users:
        try:
            generate_plan_for_user(user, today)
            success_count += 1
        except Exception as e:
            error_count += 1
            print(f"❌ Failed to generate plan for {user.email}: {e}")
    
    print(f"✅ Daily plan generation complete: {success_count} success, {error_count} errors")
    return {
        'success': success_count,
        'errors': error_count,
        'date': str(today)
    }


@shared_task
def generate_plan_for_user_task(user_id, date_str=None):
    """
    Generate plan for specific user (async)
    
    Args:
        user_id: User ID
        date_str: Date string (YYYY-MM-DD) or None for today
    """
    try:
        user = User.objects.get(id=user_id)
        
        if date_str:
            from datetime import datetime
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        else:
            target_date = timezone.now().date()
        
        plan = generate_plan_for_user(user, target_date)
        print(f"✅ Plan generated for {user.email} on {target_date}")
        return {'success': True, 'user': user.email, 'date': str(target_date)}
    except User.DoesNotExist:
        print(f"❌ User {user_id} not found")
        return {'success': False, 'error': 'User not found'}
    except Exception as e:
        print(f"❌ Error generating plan: {e}")
        return {'success': False, 'error': str(e)}
