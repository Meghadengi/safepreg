"""
Plan Generator - Core logic for generating personalized plans
"""
from datetime import date
from typing import Dict, Optional, Any, List
import logging

from django.conf import settings
from django.utils import timezone

from .models import PersonalizedPlan
from .ai_model import predict_nutrients
from .rules_engine import get_rules_engine
from .grok_client import generate_grok_meal_plan, GrokMealPlanError
from .nemotron_client import generate_nemotron_plan, NemotronPlanError

logger = logging.getLogger(__name__)


def generate_plan_for_user(user, target_date: Optional[date] = None) -> PersonalizedPlan:
    """
    Generate personalized plan for a user
    
    Args:
        user: User instance
        target_date: Date for plan (defaults to today)
    
    Returns:
        PersonalizedPlan instance
    """
    if target_date is None:
        target_date = timezone.now().date()
    
    # Get user profile
    profile = _get_user_profile(user)
    
    # Generate nutrition/yoga predictions
    ai_nutrients = predict_nutrients(profile)
    rules_engine = get_rules_engine()

    nemotron_payload = None
    try:
        nemotron_payload = generate_nemotron_plan(profile, target_date.isoformat())
    except NemotronPlanError as exc:
        logger.warning("Nemotron plan generation failed: %s", exc)

    # Base consultation flags
    consult_physician, physician_reason = _check_physician_consultation(profile)

    nutrition_plan = _merge_nutrition_plan(
        profile=profile,
        rules_engine=rules_engine,
        ai_nutrients=ai_nutrients,
        nemotron_nutrition=(nemotron_payload or {}).get('nutrition')
    )

    yoga_plan = _merge_yoga_plan(
        profile=profile,
        rules_engine=rules_engine,
        nemotron_yoga=(nemotron_payload or {}).get('yoga')
    )

    # Respect Nemotron physician recommendation when present
    nemotron_consult = (nemotron_payload or {}).get('consult_physician')
    nemotron_reason = (nemotron_payload or {}).get('physician_reason', '')
    if nemotron_consult:
        consult_physician = True
        physician_reason = (physician_reason + f" {nemotron_reason}").strip()

    if yoga_plan.get('consult_physician'):
        consult_physician = True
        yoga_reason = yoga_plan.get('reason', '').strip()
        physician_reason = (physician_reason + f" {yoga_reason}").strip()

    # Attempt Grok-enhanced meals only when Nemotron failed
    if not nemotron_payload and getattr(settings, 'GROK_API_KEY', ''):
        try:
            grok_plan = generate_grok_meal_plan(profile, ai_nutrients)
        except GrokMealPlanError as exc:
            logger.warning("Grok meal plan skipped: %s", exc)
        else:
            if grok_plan.get('meals'):
                nutrition_plan['meals'] = grok_plan['meals']
            if grok_plan.get('avoid_foods'):
                nutrition_plan['avoid_foods'] = grok_plan['avoid_foods']
            nutrition_plan['grok_generated'] = True
    
    # Create or update plan
    plan, created = PersonalizedPlan.objects.update_or_create(
        user=user,
        date=target_date,
        defaults={
            'nutrition': nutrition_plan,
            'yoga': yoga_plan,
            'generated_at': timezone.now(),
            'source': 'ml' if nemotron_payload else 'hybrid',
            'profile_snapshot': profile,
            'consult_physician': consult_physician,
            'physician_reason': physician_reason
        }
    )
    
    return plan


def _get_user_profile(user) -> Dict:
    """Extract profile data from user"""
    try:
        # Get data from User model (which has age, weight, trimester, diet_type, symptoms)
        # Parse symptoms from text field to list
        symptoms_text = getattr(user, 'symptoms', '')
        symptoms = [s.strip() for s in symptoms_text.split(',') if s.strip()] if symptoms_text else []

        base_profile = {
            'name': getattr(user, 'name', ''),
            'email': getattr(user, 'email', ''),
            'age': getattr(user, 'age', None) or 28,
            'weight_kg': getattr(user, 'weight', None) or 60,
            'height_cm': 160,  # default until captured
            'trimester': getattr(user, 'trimester', None) or 2,
            'diet_type': getattr(user, 'diet_type', None) or 'mixed',
            'symptoms': symptoms,
            'glucose_level_mg_dl': 90,
            'activity_level': 'light',
            'preference': 'both',
            'bp_systolic': None,
            'bp_diastolic': None,
            'hemoglobin_g_dl': None,
            'region': 'India',
            'address': '',
            'expected_delivery_date': None,
            'last_checkup_date': None,
        }

        try:
            profile = user.profile
        except Exception:
            profile = None

        if profile:
            base_profile.update({
                'bp_systolic': profile.blood_pressure_systolic,
                'bp_diastolic': profile.blood_pressure_diastolic,
                'hemoglobin_g_dl': profile.hemoglobin,
                'glucose_level_mg_dl': profile.sugar_level or base_profile['glucose_level_mg_dl'],
                'expected_delivery_date': profile.expected_delivery_date.isoformat() if profile.expected_delivery_date else None,
                'last_checkup_date': profile.last_checkup_date.isoformat() if profile.last_checkup_date else None,
                'address': profile.address or '',
            })
            base_profile['region'] = _infer_region(base_profile['address']) or base_profile['region']

        return base_profile
    except Exception as e:
        print(f"Warning: Could not extract full profile, using defaults: {e}")
        # Fallback if profile doesn't exist
        return {
            'age': 28,
            'weight_kg': 60,
            'height_cm': 160,
            'trimester': 2,
            'diet_type': 'mixed',
            'symptoms': [],
            'glucose_level_mg_dl': 90,
            'activity_level': 'light',
            'preference': 'both'
        }


def _check_physician_consultation(profile: Dict) -> tuple:
    """
    Check if user should consult physician
    
    Returns:
        (bool, str): (needs_consultation, reason)
    """
    reasons = []
    
    # BMI checks
    weight = profile.get('weight_kg', 60)
    height = profile.get('height_cm', 160) / 100
    bmi = weight / (height ** 2)
    
    if bmi < 16:
        reasons.append("BMI is below 16 (underweight)")
    elif bmi > 35:
        reasons.append("BMI is above 35 (obese)")
    
    # Glucose checks
    glucose = profile.get('glucose_level_mg_dl', 90)
    if glucose < 70:
        reasons.append("Low blood glucose detected")
    elif glucose > 200:
        reasons.append("High blood glucose detected")
    
    # High-risk symptoms
    high_risk_symptoms = [
        'preeclampsia', 'placenta_previa', 'high_blood_pressure',
        'gestational_diabetes', 'severe_anemia'
    ]
    symptoms = profile.get('symptoms', [])
    for symptom in high_risk_symptoms:
        if symptom in symptoms:
            reasons.append(f"High-risk condition: {symptom}")
    
    if reasons:
        return True, "; ".join(reasons)
    
    return False, ""


def _infer_region(address: str) -> str:
    if not address:
        return ''
    parts = [part.strip() for part in address.replace('\n', ',').split(',') if part.strip()]
    return parts[-1] if parts else ''


def _merge_nutrition_plan(
    profile: Dict,
    rules_engine,
    ai_nutrients: Dict,
    nemotron_nutrition: Optional[Dict[str, Any]]
) -> Dict[str, Any]:
    base_plan = rules_engine.apply_nutrition_rules(profile, ai_nutrients)
    if not nemotron_nutrition:
        return base_plan

    merged = base_plan.copy()
    macro_fields = [
        'calories', 'protein_g', 'carbs_g', 'fats_g',
        'iron_mg', 'calcium_mg', 'folic_acid_mcg', 'vitamin_d_iu'
    ]

    for field in macro_fields:
        if nemotron_nutrition.get(field) is not None:
            merged[field] = nemotron_nutrition[field]

    merged['summary'] = nemotron_nutrition.get('summary', merged.get('summary', 'Personalized nutrition focus'))
    merged['hydration_liters'] = nemotron_nutrition.get('hydration_liters', 2.5)

    meals = nemotron_nutrition.get('meals')
    if isinstance(meals, list) and meals:
        merged['meals'] = _sanitize_meals(meals)

    if nemotron_nutrition.get('avoid_foods'):
        merged['avoid_foods'] = nemotron_nutrition['avoid_foods']

    return merged


def _sanitize_meals(meals: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    sanitized = []
    for meal in meals:
        if not isinstance(meal, dict):
            continue
        items_raw = meal.get('items', [])
        items = []
        if isinstance(items_raw, list):
            for item in items_raw:
                if not isinstance(item, dict):
                    continue
                items.append({
                    'name': item.get('name', 'Dish'),
                    'portion': item.get('portion', ''),
                    'calories': item.get('calories', ''),
                    'protein_g': item.get('protein_g', ''),
                    'notes': item.get('notes', '')
                })
        sanitized.append({
            'name': meal.get('name', 'Meal'),
            'time': meal.get('time', ''),
            'items': items,
            'tips': meal.get('tips', '')
        })
    return sanitized


def _merge_yoga_plan(
    profile: Dict,
    rules_engine,
    nemotron_yoga: Optional[Dict[str, Any]]
) -> Dict[str, Any]:
    base = rules_engine.apply_yoga_rules(profile)
    plan = {
        'consult_physician': False,
        'reason': '',
        **base
    }

    if not nemotron_yoga:
        return plan

    plan['consult_physician'] = bool(nemotron_yoga.get('consult_physician', plan.get('consult_physician', False)))
    plan['reason'] = nemotron_yoga.get('reason', plan.get('reason', ''))

    for session in ['morning', 'evening']:
        poses = nemotron_yoga.get(session)
        if isinstance(poses, list) and poses:
            plan[session] = [_normalize_pose(pose) for pose in poses if isinstance(pose, dict)]

    return plan


def _normalize_pose(pose: Dict[str, Any]) -> Dict[str, Any]:
    duration = pose.get('duration_s') or pose.get('duration_seconds') or pose.get('duration')
    if isinstance(duration, str) and duration.isdigit():
        duration = int(duration)

    return {
        'pose': pose.get('pose') or pose.get('name', 'Yoga Pose'),
        'description': pose.get('description', ''),
        'duration_s': duration,
        'repetitions': pose.get('repetitions'),
        'benefits': pose.get('benefits', ''),
        'contraindications': pose.get('contraindications', 'None'),
        'notes': pose.get('notes', '')
    }
