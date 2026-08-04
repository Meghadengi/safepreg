from django.db import models
from django.conf import settings
from django.utils import timezone


class PersonalizedPlan(models.Model):
    """
    Stores personalized nutrition and yoga plans for users
    One record per user per day
    """
    SOURCE_CHOICES = [
        ('rules', 'Rules Engine'),
        ('ml', 'Machine Learning'),
        ('hybrid', 'Hybrid (Rules + ML)'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='personalized_plans'
    )
    date = models.DateField(
        help_text="Date for which this plan is valid"
    )
    
    # Nutrition data stored as JSON
    nutrition = models.JSONField(
        help_text="Daily nutrition plan with meals, calories, macros, vitamins"
    )
    
    # Yoga data stored as JSON
    yoga = models.JSONField(
        help_text="Yoga sequences for morning and/or evening"
    )
    
    # Metadata
    generated_at = models.DateTimeField(
        default=timezone.now,
        help_text="When this plan was generated"
    )
    source = models.CharField(
        max_length=10,
        choices=SOURCE_CHOICES,
        default='hybrid',
        help_text="Source of recommendation"
    )
    
    # Profile snapshot at generation time
    profile_snapshot = models.JSONField(
        null=True,
        blank=True,
        help_text="User profile data used for generation"
    )
    
    # Flags
    consult_physician = models.BooleanField(
        default=False,
        help_text="Flag if user should consult physician"
    )
    physician_reason = models.TextField(
        blank=True,
        help_text="Reason for physician consultation flag"
    )
    
    class Meta:
        db_table = 'personalized_plans'
        ordering = ['-date', '-generated_at']
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['date']),
            models.Index(fields=['generated_at']),
        ]
        unique_together = [['user', 'date']]
        verbose_name = 'Personalized Plan'
        verbose_name_plural = 'Personalized Plans'

    def __str__(self):
        return f"Plan for {self.user.email} on {self.date}"

    @property
    def is_current(self):
        """Check if this plan is for today"""
        return self.date == timezone.now().date()

    @property
    def total_calories(self):
        """Get total calories from nutrition data"""
        return self.nutrition.get('calories', 0)

    @property
    def has_morning_yoga(self):
        """Check if morning yoga is included"""
        return 'morning' in self.yoga and len(self.yoga['morning']) > 0

    @property
    def has_evening_yoga(self):
        """Check if evening yoga is included"""
        return 'evening' in self.yoga and len(self.yoga['evening']) > 0


class NutritionLog(models.Model):
    """
    Optional: Track user's actual food intake vs recommended
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='nutrition_logs'
    )
    plan = models.ForeignKey(
        PersonalizedPlan,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='logs'
    )
    date = models.DateField(default=timezone.now)
    meal_type = models.CharField(
        max_length=20,
        choices=[
            ('breakfast', 'Breakfast'),
            ('lunch', 'Lunch'),
            ('dinner', 'Dinner'),
            ('snack', 'Snack'),
        ]
    )
    food_items = models.JSONField(
        help_text="List of food items consumed"
    )
    calories_consumed = models.IntegerField(default=0)
    logged_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'nutrition_logs'
        ordering = ['-date', '-logged_at']
        indexes = [
            models.Index(fields=['user', 'date']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.meal_type} on {self.date}"


class YogaLog(models.Model):
    """
    Optional: Track user's yoga practice
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='yoga_logs'
    )
    plan = models.ForeignKey(
        PersonalizedPlan,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='yoga_logs'
    )
    date = models.DateField(default=timezone.now)
    session_type = models.CharField(
        max_length=10,
        choices=[
            ('morning', 'Morning'),
            ('evening', 'Evening'),
        ]
    )
    poses_completed = models.JSONField(
        help_text="List of poses completed"
    )
    duration_minutes = models.IntegerField(default=0)
    logged_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'yoga_logs'
        ordering = ['-date', '-logged_at']
        indexes = [
            models.Index(fields=['user', 'date']),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.session_type} yoga on {self.date}"
