"""
Rules Engine for Personalized Plans
Implements WHO, ICMR, and prenatal yoga safety guidelines
"""
import json
from pathlib import Path
from typing import Dict, List, Any


ACTIVITY_DURATION_SCALE = {
    'sedentary': 0.8,
    'light': 1.0,
    'moderate': 1.15,
    'active': 1.25,
    'very_active': 1.35,
}


POSE_LIBRARY = {
    'calm_breath': {
        'pose': 'Calm Diaphragmatic Breathing',
        'description': 'Seated breathing with slow 4-4 inhale/exhale to regulate nervous system.',
        'base_duration': 180,
        'benefits': 'Stabilizes hormones, reduces nausea and anxiety.',
        'contraindications': 'None',
        'notes': 'Keep spine long, avoid breath retention.',
        'avoid_trimester': [],
    },
    'cat_cow': {
        'pose': 'Cat-Cow Flow',
        'description': 'Table-top spinal waves to mobilize the spine.',
        'base_duration': 150,
        'benefits': 'Eases back pain and improves circulation.',
        'contraindications': 'Avoid if wrist pain; use fists or forearms.',
        'notes': 'Move slowly with breaths.',
        'avoid_trimester': [],
    },
    'bird_dog': {
        'pose': 'Bird Dog Reach',
        'description': 'Opposite arm/leg extensions to build core stability.',
        'base_duration': 120,
        'benefits': 'Strengthens deep core safely.',
        'contraindications': 'Skip if balancing feels unsafe.',
        'notes': 'Keep hips level, activate pelvic floor.',
        'avoid_trimester': [3],
    },
    'supported_chair_squat': {
        'pose': 'Supported Chair Squat',
        'description': 'Hold chair/rail and lower halfway keeping knees aligned.',
        'base_duration': 90,
        'benefits': 'Builds leg strength for labor stamina.',
        'contraindications': 'Avoid for pelvic girdle pain flare-ups.',
        'notes': 'Keep heels grounded, rise with exhale.',
        'avoid_trimester': [],
    },
    'butterfly': {
        'pose': 'Butterfly Fold',
        'description': 'Seated soles together with gentle forward fold.',
        'base_duration': 180,
        'benefits': 'Opens hips, eases pelvic tightness.',
        'contraindications': 'Support knees if hip discomfort.',
        'notes': 'Use pillows for thighs, keep spine long.',
        'avoid_trimester': [],
    },
    'supported_child': {
        'pose': 'Supported Child\'s Pose',
        'description': 'Knees wide, chest on bolster for restorative rest.',
        'base_duration': 240,
        'benefits': 'Calms nervous system and relieves back pressure.',
        'contraindications': 'Avoid with uncontrolled BP.',
        'notes': 'Ensure hips stay lifted if belly compresses.',
        'avoid_trimester': [],
    },
    'ankle_circles': {
        'pose': 'Ankle Circles & Flexes',
        'description': 'Seated rotations and pumps of ankles.',
        'base_duration': 90,
        'benefits': 'Improves circulation, eases swelling.',
        'contraindications': 'None',
        'notes': 'Add gentle calf massage if comfortable.',
        'avoid_trimester': [],
    },
    'figure4_stretch': {
        'pose': 'Seated Figure-4 Stretch',
        'description': 'Ankle over thigh with forward hinge.',
        'base_duration': 150,
        'benefits': 'Releases piriformis and sciatic tension.',
        'contraindications': 'Avoid knee pain; support with blocks.',
        'notes': 'Keep foot flexed to protect knee.',
        'avoid_trimester': [],
    },
    'wall_supported_warrior': {
        'pose': 'Wall Supported Warrior II',
        'description': 'Stand wide with back hand on wall for stability.',
        'base_duration': 150,
        'benefits': 'Strengthens legs & improves posture.',
        'contraindications': 'Avoid during pelvic girdle pain flare-ups.',
        'notes': 'Press outer blade of back foot for stability.',
        'avoid_trimester': [3],
    },
    'side_lying_openers': {
        'pose': 'Side-Lying Thoracic Openers',
        'description': 'Lie on side with pillow, sweep top arm in arcs.',
        'base_duration': 150,
        'benefits': 'Opens chest safely in late pregnancy.',
        'contraindications': 'Use ample props for comfort.',
        'notes': 'Great before bedtime to ease breath.',
        'avoid_trimester': [],
    },
    'pelvic_tilts_ball': {
        'pose': 'Pelvic Tilts on Birthing Ball',
        'description': 'Sit tall and rock pelvis front/back and side/side.',
        'base_duration': 180,
        'benefits': 'Mobilizes pelvis and relieves lower-back tension.',
        'contraindications': 'Ensure support if balance issues.',
        'notes': 'Hold chair for extra stability.',
        'avoid_trimester': [],
    },
    'legs_up_chair': {
        'pose': 'Legs Up on Chair',
        'description': 'Lie inclined with calves on chair for drainage.',
        'base_duration': 180,
        'benefits': 'Reduces swelling, calms mind.',
        'contraindications': 'Avoid lying flat after 28 weeks; prop torso.',
        'notes': 'Use pillows to keep head elevated.',
        'avoid_trimester': [],
    },
}


TRIMESTER_YOGA_BLUEPRINTS = {
    1: {
        'focus': 'Grounding breath & nausea relief',
        'summary': 'Gentle mobility, breathwork, and hip openers to stabilise early pregnancy.',
        'morning': ['calm_breath', 'cat_cow', 'bird_dog', 'supported_chair_squat'],
        'evening': ['butterfly', 'supported_child', 'ankle_circles'],
        'tips': 'Pause immediately for spotting, dizziness, or abdominal cramps.',
    },
    2: {
        'focus': 'Strength + pelvic floor coordination',
        'summary': 'Balanced flows to build leg endurance, core integrity, and circulation.',
        'morning': ['calm_breath', 'cat_cow', 'wall_supported_warrior', 'pelvic_tilts_ball'],
        'evening': ['butterfly', 'figure4_stretch', 'supported_child', 'ankle_circles'],
        'tips': 'Use props to avoid overstretching, especially relaxin-related looseness.',
    },
    3: {
        'focus': 'Labor preparation & rest',
        'summary': 'Side-lying and supported shapes that make space for baby while protecting joints.',
        'morning': ['calm_breath', 'pelvic_tilts_ball', 'supported_chair_squat'],
        'evening': ['side_lying_openers', 'legs_up_chair', 'supported_child', 'ankle_circles'],
        'tips': 'Avoid lying flat; keep transitions slow and supported.',
    },
}


SYMPTOM_POSE_MAP = {
    'back pain': ['cat_cow', 'supported_child'],
    'sciatica': ['figure4_stretch', 'pelvic_tilts_ball'],
    'hip pain': ['butterfly', 'supported_child'],
    'swelling': ['ankle_circles', 'legs_up_chair'],
    'leg cramps': ['ankle_circles'],
    'anxiety': ['calm_breath', 'supported_child'],
    'insomnia': ['supported_child', 'side_lying_openers'],
    'pelvic pain': ['pelvic_tilts_ball', 'butterfly'],
}


HIGH_RISK_SYMPTOMS = ['bleeding', 'placenta previa', 'preterm labor', 'severe dizziness']


class RulesEngine:
    """Rules-based recommendation engine"""
    
    def __init__(self):
        self.rules_dir = Path(__file__).parent / 'data' / 'rules'
        self.rules_dir.mkdir(parents=True, exist_ok=True)
        self.nutrition_rules = self._load_nutrition_rules()
        self.yoga_rules = self._load_yoga_rules()
        self.food_database = self._load_food_database()
        self.meal_schedule = {
            'breakfast': '08:00 AM',
            'mid_morning': '11:00 AM',
            'lunch': '01:30 PM',
            'evening_snack': '05:00 PM',
            'dinner': '08:00 PM',
        }
    
    def _load_nutrition_rules(self):
        """Load nutrition rules"""
        return {
            'trimester_modifiers': {
                1: {'calories_add': 0, 'protein_multiplier': 1.0, 'iron_mg': 30, 'folic_acid_mcg': 500},
                2: {'calories_add': 340, 'protein_multiplier': 1.1, 'iron_mg': 35, 'folic_acid_mcg': 600},
                3: {'calories_add': 452, 'protein_multiplier': 1.2, 'iron_mg': 35, 'folic_acid_mcg': 600}
            },
            'symptom_modifiers': {
                'nausea': {'prefer': ['bland', 'dry'], 'avoid': ['spicy', 'oily']},
                'anemia': {'focus': ['iron', 'vitamin_c'], 'foods': ['spinach', 'beetroot']}
            },
            'foods_to_avoid': ['raw_fish', 'raw_eggs', 'unpasteurized_dairy', 'alcohol']
        }
    
    def _load_yoga_rules(self):
        """Return trimester blueprints for yoga sequencing"""
        return TRIMESTER_YOGA_BLUEPRINTS
    
    def _load_food_database(self):
        """ICMR food database"""
        return {
            'breakfast': [
                {'name': 'Poha', 'portion': '1 cup', 'calories': 250, 'protein_g': 6, 'diet_type': ['vegetarian', 'vegan']},
                {'name': 'Idli Sambar', 'portion': '3 idlis', 'calories': 300, 'protein_g': 10, 'diet_type': ['vegetarian']},
                {'name': 'Upma with Vegetables', 'portion': '1 bowl', 'calories': 280, 'protein_g': 8, 'diet_type': ['vegetarian', 'vegan']},
                {'name': 'Paratha with Curd', 'portion': '2 parathas', 'calories': 320, 'protein_g': 12, 'diet_type': ['vegetarian']},
                {'name': 'Dosa with Sambar', 'portion': '2 dosas', 'calories': 290, 'protein_g': 9, 'diet_type': ['vegetarian', 'vegan']},
                {'name': 'Scrambled Eggs with Toast', 'portion': '2 eggs + 2 slices', 'calories': 350, 'protein_g': 18, 'diet_type': ['non_vegetarian']},
                {'name': 'Oats Porridge with Fruits', 'portion': '1 bowl', 'calories': 240, 'protein_g': 7, 'diet_type': ['vegetarian', 'vegan']}
            ],
            'mid_morning': [
                {'name': 'Fruit Yogurt Bowl', 'portion': '1 bowl', 'calories': 220, 'protein_g': 8, 'diet_type': ['vegetarian']},
                {'name': 'Sprouts Chaat', 'portion': '1 cup', 'calories': 180, 'protein_g': 12, 'diet_type': ['vegan', 'vegetarian']}
            ],
            'lunch': [
                {'name': 'Dal Rice', 'portion': '1 cup each', 'calories': 450, 'protein_g': 15, 'diet_type': ['vegetarian']},
                {'name': 'Chicken Curry Rice', 'portion': '1 cup each', 'calories': 550, 'protein_g': 30, 'diet_type': ['non_vegetarian']}
            ],
            'evening_snack': [
                {'name': 'Roasted Makhana', 'portion': '1 cup', 'calories': 200, 'protein_g': 6, 'diet_type': ['vegan', 'vegetarian']},
                {'name': 'Paneer Tikka', 'portion': '100g', 'calories': 260, 'protein_g': 16, 'diet_type': ['vegetarian']}
            ],
            'dinner': [
                {'name': 'Khichdi', 'portion': '1 bowl', 'calories': 380, 'protein_g': 12, 'diet_type': ['vegetarian']},
                {'name': 'Roti Dal', 'portion': '2 rotis + dal', 'calories': 420, 'protein_g': 14, 'diet_type': ['vegetarian']}
            ],
            'snacks': [
                {'name': 'Fruit Salad', 'portion': '1 bowl', 'calories': 120, 'protein_g': 2, 'diet_type': ['vegetarian']},
                {'name': 'Nuts Mix', 'portion': '30g', 'calories': 180, 'protein_g': 6, 'diet_type': ['vegan', 'vegetarian']}
            ]
        }
    
    def apply_nutrition_rules(self, profile: Dict, ai_nutrients: Dict) -> Dict:
        """Apply nutrition rules to AI predictions"""
        import random
        
        diet_type = profile.get('diet_type', 'mixed')
        meals = []
        
        # Ensure breakfast is always first with proper meal slots
        meal_slots = ['breakfast', 'mid_morning', 'lunch', 'evening_snack', 'dinner']
        for meal_type in meal_slots:
            options = [f for f in self.food_database.get(meal_type, []) 
                      if diet_type in f.get('diet_type', []) or 'mixed' in f.get('diet_type', [])]
            if options:
                selected = random.choice(options)
                # Format meal name properly - capitalize first letter
                meal_name = meal_type.replace('_', ' ').title()
                # Ensure breakfast is always "Breakfast" (capitalized)
                if meal_type == 'breakfast':
                    meal_name = 'Breakfast'
                
                meals.append({
                    'name': meal_name,
                    'time': self.meal_schedule.get(meal_type, ''),
                    'items': [selected]
                })

        # If no meals matched diet filters (eg. vegan), fallback to any available options
        if not meals:
            for meal_type in meal_slots:
                options = self.food_database.get(meal_type, [])
                if not options:
                    continue
                selected = random.choice(options)
                meal_name = meal_type.replace('_', ' ').title()
                if meal_type == 'breakfast':
                    meal_name = 'Breakfast'
                
                meals.append({
                    'name': meal_name,
                    'time': self.meal_schedule.get(meal_type, ''),
                    'items': [selected]
                })
                if len(meals) >= 5:
                    break
        
        # Ensure breakfast is always first
        breakfast_meal = next((m for m in meals if m['name'].lower() == 'breakfast'), None)
        if breakfast_meal:
            meals = [breakfast_meal] + [m for m in meals if m['name'].lower() != 'breakfast']
        
        return {
            'calories': ai_nutrients['calories'],
            'protein_g': ai_nutrients['protein_g'],
            'carbs_g': ai_nutrients['carbs_g'],
            'fats_g': ai_nutrients['fats_g'],
            'iron_mg': ai_nutrients['iron_mg'],
            'calcium_mg': ai_nutrients['calcium_mg'],
            'folic_acid_mcg': ai_nutrients['folic_acid_mcg'],
            'vitamin_d_iu': ai_nutrients['vitamin_d_iu'],
            'meals': meals,
            'avoid_foods': self.nutrition_rules['foods_to_avoid']
        }
    
    def apply_yoga_rules(self, profile: Dict) -> Dict:
        """Generate trimester-aware yoga plan with safety screening"""
        trimester = int(profile.get('trimester') or 2)
        activity = profile.get('activity_level', 'light')
        preference = profile.get('preference', 'both')
        symptoms = [s.lower() for s in profile.get('symptoms', [])]
        blueprint = self.yoga_rules.get(trimester, self.yoga_rules.get(2))

        risk_reason, caution_notes = _evaluate_yoga_risk(profile, symptoms)
        if risk_reason:
            return {
                'consult_physician': True,
                'reason': risk_reason,
                'focus': 'Pause movement until cleared by your obstetrician.',
                'summary': '',
            }

        plan = {
            'consult_physician': False,
            'reason': '',
            'focus': blueprint['focus'],
            'summary': blueprint['summary'],
            'tips': blueprint.get('tips', ''),
        }
        if caution_notes:
            plan['cautions'] = caution_notes

        if preference in ['morning', 'both']:
            plan['morning'] = _build_session(
                blueprint['morning'],
                activity_level=activity,
                trimester=trimester
            )
        if preference in ['evening', 'both']:
            plan['evening'] = _build_session(
                blueprint['evening'] + _collect_symptom_sequences(symptoms),
                activity_level=activity,
                trimester=trimester
            )

        # Fallbacks to ensure arrays exist
        plan.setdefault('morning', [])
        plan.setdefault('evening', [])
        return plan


# Global instance
_rules_engine = None

def get_rules_engine():
    global _rules_engine
    if _rules_engine is None:
        _rules_engine = RulesEngine()
    return _rules_engine


def _evaluate_yoga_risk(profile: Dict, symptoms: List[str]) -> tuple[str, List[str]]:
    consult_reasons = []
    caution = []
    bp_sys = profile.get('bp_systolic')
    bp_dia = profile.get('bp_diastolic')
    if bp_sys:
        if bp_sys >= 160:
            consult_reasons.append("Blood pressure (systolic) is at or above 160 mmHg; high-risk.")
        elif bp_sys >= 140:
            caution.append("Blood pressure is slightly elevated; keep the sequence slow and stop if dizzy.")
    if bp_dia:
        if bp_dia >= 110:
            consult_reasons.append("Blood pressure (diastolic) is at or above 110 mmHg; high-risk.")
        elif bp_dia >= 90:
            caution.append("Monitor breathing because diastolic BP is elevated.")

    hemoglobin = profile.get('hemoglobin_g_dl')
    if hemoglobin:
        if hemoglobin < 8:
            consult_reasons.append("Hemoglobin is below 8 g/dL (severe anemia).")
        elif hemoglobin < 10:
            caution.append("Low hemoglobin – favor restorative poses and avoid long holds.")

    for risk in HIGH_RISK_SYMPTOMS:
        if any(risk in symptom for symptom in symptoms):
            consult_reasons.append(f"Reported {risk}; avoid yoga until reviewed.")

    return "; ".join(consult_reasons), caution


def _build_session(
    pose_keys: List[str],
    activity_level: str,
    trimester: int,
    max_poses: int = 6
) -> List[Dict[str, Any]]:
    session = []
    for key in pose_keys:
        pose_cfg = POSE_LIBRARY.get(key)
        if not pose_cfg:
            continue
        if trimester in pose_cfg.get('avoid_trimester', []):
            continue
        session.append(_format_pose(pose_cfg, activity_level))
        if len(session) >= max_poses:
            break
    return session


def _format_pose(pose_cfg: Dict[str, Any], activity_level: str) -> Dict[str, Any]:
    scale = ACTIVITY_DURATION_SCALE.get(activity_level, 1.0)
    duration = int(pose_cfg['base_duration'] * scale)
    return {
        'pose': pose_cfg['pose'],
        'description': pose_cfg['description'],
        'duration_s': duration,
        'benefits': pose_cfg['benefits'],
        'contraindications': pose_cfg['contraindications'],
        'notes': pose_cfg['notes'],
    }


def _collect_symptom_sequences(symptoms: List[str]) -> List[str]:
    extra = []
    for symptom in symptoms:
        for key, poses in SYMPTOM_POSE_MAP.items():
            if key in symptom:
                extra.extend(poses)
    return extra
