from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Profile, HealthLog, DoctorAdvice, SOS, Badge

User = get_user_model()


class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = '/api/auth/register/'
        self.login_url = '/api/auth/login/'
        
    def test_user_registration(self):
        """Test user registration"""
        data = {
            'email': 'test@example.com',
            'name': 'Test User',
            'password': 'Test@1234',
            'password_confirm': 'Test@1234',
            'role': 'patient',
            'age': 28,
            'weight': 65,
            'trimester': 2,
            'diet_type': 'vegetarian'
        }
        response = self.client.post(self.register_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='test@example.com').exists())
        
    def test_user_login(self):
        """Test user login"""
        # Create user
        user = User.objects.create_user(
            email='test@example.com',
            name='Test User',
            password='Test@1234'
        )
        
        data = {
            'email': 'test@example.com',
            'password': 'Test@1234'
        }
        response = self.client.post(self.login_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue('requires_otp' in response.data or 'access' in response.data)


class HealthLogTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='patient@example.com',
            name='Patient User',
            password='Test@1234',
            role='patient'
        )
        self.client.force_authenticate(user=self.user)
        
    def test_create_health_log(self):
        """Test creating a health log"""
        data = {
            'weight': 65.5,
            'bp_systolic': 120,
            'bp_diastolic': 80,
            'sugar_level': 95,
            'mood': 'happy',
            'notes': 'Feeling good today'
        }
        response = self.client.post('/api/health-logs/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(HealthLog.objects.count(), 1)
        
    def test_get_health_logs(self):
        """Test retrieving health logs"""
        HealthLog.objects.create(
            user=self.user,
            weight=65.5,
            bp_systolic=120,
            bp_diastolic=80
        )
        response = self.client.get('/api/health-logs/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


class DoctorTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.doctor = User.objects.create_user(
            email='doctor@example.com',
            name='Doctor User',
            password='Test@1234',
            role='doctor'
        )
        self.patient = User.objects.create_user(
            email='patient@example.com',
            name='Patient User',
            password='Test@1234',
            role='patient'
        )
        
    def test_doctor_can_view_patients(self):
        """Test doctor can view patient list"""
        self.client.force_authenticate(user=self.doctor)
        response = self.client.get('/api/patients/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
    def test_patient_cannot_view_patients(self):
        """Test patient cannot view patient list"""
        self.client.force_authenticate(user=self.patient)
        response = self.client.get('/api/patients/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        
    def test_doctor_can_send_advice(self):
        """Test doctor can send advice to patient"""
        self.client.force_authenticate(user=self.doctor)
        data = {
            'patient': self.patient.id,
            'message': 'Take rest and stay hydrated',
            'recommendation': 'Drink 8 glasses of water daily'
        }
        response = self.client.post('/api/doctor-advice/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class SOSTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='patient@example.com',
            name='Patient User',
            password='Test@1234',
            role='patient'
        )
        self.client.force_authenticate(user=self.user)
        
    def test_create_sos_alert(self):
        """Test creating SOS alert"""
        data = {
            'latitude': 28.6139,
            'longitude': 77.2090,
            'location_address': 'New Delhi, India'
        }
        response = self.client.post('/api/sos/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(SOS.objects.count(), 1)
        
    def test_get_sos_alerts(self):
        """Test retrieving SOS alerts"""
        SOS.objects.create(
            user=self.user,
            latitude=28.6139,
            longitude=77.2090
        )
        response = self.client.get('/api/sos/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


class ProfileTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='patient@example.com',
            name='Patient User',
            password='Test@1234',
            role='patient'
        )
        Profile.objects.create(user=self.user)
        self.client.force_authenticate(user=self.user)
        
    def test_get_profile(self):
        """Test getting user profile"""
        response = self.client.get('/api/profile/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['email'], 'patient@example.com')
        
    def test_update_profile(self):
        """Test updating user profile"""
        data = {
            'age': 30,
            'weight': 70,
            'emergency_contact_name': 'John Doe',
            'emergency_contact_phone': '+911234567890'
        }
        response = self.client.put('/api/profile/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
