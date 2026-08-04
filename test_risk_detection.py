"""
Test script for Risk Detection API endpoints
Run this after starting the Django server
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000/api"
TEST_EMAIL = "test@example.com"
TEST_PASSWORD = "testpassword123"

def print_section(title):
    """Print a formatted section header"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60 + "\n")

def print_response(response):
    """Pretty print API response"""
    print(f"Status Code: {response.status_code}")
    try:
        print(json.dumps(response.json(), indent=2))
    except:
        print(response.text)

def test_risk_detection():
    """Test the risk detection endpoints"""
    
    print_section("RISK DETECTION API TEST")
    
    # Step 1: Login
    print_section("1. Login")
    login_data = {
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    }
    
    print(f"Attempting login with: {TEST_EMAIL}")
    response = requests.post(f"{BASE_URL}/auth/login/", json=login_data)
    print_response(response)
    
    if response.status_code != 200:
        print("\n❌ Login failed. Please ensure:")
        print("1. Django server is running")
        print("2. User account exists")
        print("3. Credentials are correct")
        return
    
    # Get token
    data = response.json()
    if 'requires_otp' in data:
        print("\n⚠️ OTP required. Please complete OTP verification first.")
        return
    
    token = data.get('access')
    if not token:
        print("\n❌ No access token received")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    print("\n✅ Login successful!")
    
    # Step 2: Test Miscarriage Risk Prediction
    print_section("2. Miscarriage Risk Prediction")
    
    risk_data = {
        "age": 28,
        "systolic_bp": 120,
        "diastolic_bp": 80,
        "blood_sugar": 6.5,
        "body_temp": 98.6,
        "heart_rate": 75
    }
    
    print("Sending risk assessment data:")
    print(json.dumps(risk_data, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/risk-detection/miscarriage/predict/",
        headers=headers,
        json=risk_data
    )
    print_response(response)
    
    if response.status_code == 201:
        print("\n✅ Miscarriage risk prediction successful!")
        result = response.json()
        print(f"\n📊 Risk Level: {result.get('risk_level', 'N/A').upper()}")
        print(f"📈 Risk Score: {result.get('risk_score', 0):.2%}")
        print(f"🎯 Confidence: {result.get('confidence', 0):.2%}")
        print(f"\n💡 Recommendations:")
        for rec in result.get('recommendations', []):
            print(f"   {rec}")
    else:
        print("\n❌ Prediction failed")
        if response.status_code == 500:
            print("⚠️ This might be because the ML model hasn't been trained yet.")
            print("   Please run: python backend/api/ml_models/train_miscarriage_model.py")
    
    # Step 3: Get Assessment History
    print_section("3. Get Assessment History")
    
    response = requests.get(
        f"{BASE_URL}/risk-detection/miscarriage/assessments/",
        headers=headers
    )
    print_response(response)
    
    if response.status_code == 200:
        data = response.json()
        count = len(data.get('assessments', []))
        print(f"\n✅ Retrieved {count} assessment(s)")
    
    # Step 4: Test Ultrasound Risk Prediction
    print_section("4. Ultrasound Risk Prediction")
    
    ultrasound_data = {
        "gestational_age": 20,
        "fetal_heart_rate": 145,
        "amniotic_fluid_index": 12.5,
        "placental_position": "anterior",
        "fetal_weight_estimate": 350,
        "biparietal_diameter": 48.5,
        "femur_length": 32.0,
        "abdominal_circumference": 165.0,
        "ultrasound_date": "2024-01-15",
        "notes": "Regular checkup"
    }
    
    print("Sending ultrasound data:")
    print(json.dumps(ultrasound_data, indent=2))
    
    response = requests.post(
        f"{BASE_URL}/risk-detection/ultrasound/predict/",
        headers=headers,
        json=ultrasound_data
    )
    print_response(response)
    
    if response.status_code == 201:
        print("\n✅ Ultrasound risk prediction successful!")
        result = response.json().get('assessment', {})
        print(f"\n📊 Risk Level: {result.get('risk_level', 'N/A').upper()}")
        print(f"📈 Risk Score: {result.get('risk_score', 0):.2%}")
        abnormalities = result.get('detected_abnormalities', [])
        if abnormalities:
            print(f"\n⚠️ Detected Issues:")
            for issue in abnormalities:
                print(f"   - {issue}")
        else:
            print("\n✅ No abnormalities detected")
    
    # Summary
    print_section("TEST SUMMARY")
    print("✅ All tests completed!")
    print("\nFor more information, see:")
    print("- RISK_DETECTION_API.md - API documentation")
    print("- RISK_DETECTION_COMPLETE.md - Full feature guide")

if __name__ == "__main__":
    try:
        test_risk_detection()
    except requests.exceptions.ConnectionError:
        print("\n❌ Connection Error!")
        print("Please ensure the Django server is running:")
        print("  python backend/manage.py runserver")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
