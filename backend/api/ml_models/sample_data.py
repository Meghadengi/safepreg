"""
Sample data generator for testing risk detection without trained model
"""

import random

def generate_sample_maternal_data(risk_level='random'):
    """
    Generate sample maternal health data
    
    Args:
        risk_level: 'low', 'mid', 'high', or 'random'
    
    Returns:
        Dictionary with maternal health vitals
    """
    
    if risk_level == 'random':
        risk_level = random.choice(['low', 'mid', 'high'])
    
    if risk_level == 'low':
        # Normal healthy vitals
        data = {
            'age': random.randint(20, 35),
            'systolic_bp': random.randint(90, 120),
            'diastolic_bp': random.randint(60, 80),
            'blood_sugar': round(random.uniform(4.0, 6.0), 1),
            'body_temp': round(random.uniform(97.0, 99.0), 1),
            'heart_rate': random.randint(60, 80)
        }
    
    elif risk_level == 'mid':
        # Slightly elevated vitals
        data = {
            'age': random.randint(25, 40),
            'systolic_bp': random.randint(120, 140),
            'diastolic_bp': random.randint(80, 90),
            'blood_sugar': round(random.uniform(6.0, 8.0), 1),
            'body_temp': round(random.uniform(98.0, 100.0), 1),
            'heart_rate': random.randint(80, 100)
        }
    
    else:  # high risk
        # Concerning vitals
        data = {
            'age': random.randint(35, 45),
            'systolic_bp': random.randint(140, 180),
            'diastolic_bp': random.randint(90, 110),
            'blood_sugar': round(random.uniform(8.0, 15.0), 1),
            'body_temp': round(random.uniform(99.0, 102.0), 1),
            'heart_rate': random.randint(100, 120)
        }
    
    return data


def generate_sample_ultrasound_data(risk_level='random'):
    """
    Generate sample ultrasound data
    
    Args:
        risk_level: 'low', 'medium', 'high', or 'random'
    
    Returns:
        Dictionary with ultrasound measurements
    """
    
    if risk_level == 'random':
        risk_level = random.choice(['low', 'medium', 'high'])
    
    gestational_age = random.randint(15, 35)
    
    if risk_level == 'low':
        # Normal measurements
        data = {
            'gestational_age': gestational_age,
            'fetal_heart_rate': random.randint(120, 160),
            'amniotic_fluid_index': round(random.uniform(8.0, 18.0), 1),
            'placental_position': random.choice(['anterior', 'posterior', 'fundal']),
            'fetal_weight_estimate': int(gestational_age * 50 + random.randint(-50, 50)),
            'biparietal_diameter': round(gestational_age * 2.5 + random.uniform(-2, 2), 1),
            'femur_length': round(gestational_age * 1.8 + random.uniform(-2, 2), 1),
            'abdominal_circumference': round(gestational_age * 8 + random.uniform(-10, 10), 1)
        }
    
    elif risk_level == 'medium':
        # Slightly concerning measurements
        data = {
            'gestational_age': gestational_age,
            'fetal_heart_rate': random.choice([random.randint(100, 119), random.randint(161, 180)]),
            'amniotic_fluid_index': round(random.uniform(5.0, 7.9), 1),
            'placental_position': random.choice(['anterior', 'posterior', 'low-lying']),
            'fetal_weight_estimate': int(gestational_age * 45 + random.randint(-80, -40)),
            'biparietal_diameter': round(gestational_age * 2.3 + random.uniform(-3, -1), 1),
            'femur_length': round(gestational_age * 1.6 + random.uniform(-3, -1), 1),
            'abdominal_circumference': round(gestational_age * 7.5 + random.uniform(-15, -5), 1)
        }
    
    else:  # high risk
        # Concerning measurements
        data = {
            'gestational_age': gestational_age,
            'fetal_heart_rate': random.choice([random.randint(80, 99), random.randint(181, 200)]),
            'amniotic_fluid_index': round(random.uniform(2.0, 4.9), 1),
            'placental_position': random.choice(['low-lying', 'previa']),
            'fetal_weight_estimate': int(gestational_age * 40 + random.randint(-100, -60)),
            'biparietal_diameter': round(gestational_age * 2.0 + random.uniform(-5, -3), 1),
            'femur_length': round(gestational_age * 1.4 + random.uniform(-4, -2), 1),
            'abdominal_circumference': round(gestational_age * 7 + random.uniform(-20, -10), 1)
        }
    
    return data


def print_sample_data():
    """Print sample data for all risk levels"""
    
    print("=" * 60)
    print("SAMPLE MATERNAL HEALTH DATA")
    print("=" * 60)
    
    for risk in ['low', 'mid', 'high']:
        print(f"\n{risk.upper()} RISK:")
        data = generate_sample_maternal_data(risk)
        for key, value in data.items():
            print(f"  {key}: {value}")
    
    print("\n" + "=" * 60)
    print("SAMPLE ULTRASOUND DATA")
    print("=" * 60)
    
    for risk in ['low', 'medium', 'high']:
        print(f"\n{risk.upper()} RISK:")
        data = generate_sample_ultrasound_data(risk)
        for key, value in data.items():
            print(f"  {key}: {value}")


if __name__ == "__main__":
    print_sample_data()
