"""
Django signals for auto-regenerating plans on profile changes
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from api.models import User, Profile
from .plan_generator import generate_plan_for_user


@receiver(post_save, sender=User)
def regenerate_plan_on_user_change(sender, instance, created, **kwargs):
    """
    Regenerate personalized plan when user data is updated
    """
    if not created:  # Only on updates, not creation
        try:
            # Generate plan for today
            today = timezone.now().date()
            generate_plan_for_user(instance, today)
            print(f"✅ Plan regenerated for {instance.email} due to user update")
        except Exception as e:
            print(f"❌ Failed to regenerate plan for {instance.email}: {e}")


@receiver(post_save, sender=Profile)
def regenerate_plan_on_profile_change(sender, instance, created, **kwargs):
    """
    Regenerate personalized plan when profile is updated
    """
    if not created:  # Only on updates, not creation
        try:
            # Generate plan for today
            user = instance.user
            today = timezone.now().date()
            generate_plan_for_user(user, today)
            print(f"✅ Plan regenerated for {user.email} due to profile update")
        except Exception as e:
            print(f"❌ Failed to regenerate plan for {instance.user.email}: {e}")
