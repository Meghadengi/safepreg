import random
import string
from datetime import timedelta
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .models import OTPVerification


def generate_otp(length=6):
    """Generate a random OTP"""
    return ''.join(random.choices(string.digits, k=length))


def create_otp(email):
    """Create and save OTP for email verification"""
    otp = generate_otp()
    expires_at = timezone.now() + timedelta(minutes=10)
    
    # Invalidate previous OTPs
    OTPVerification.objects.filter(email=email, is_verified=False).update(is_verified=True)
    
    # Create new OTP
    otp_obj = OTPVerification.objects.create(
        email=email,
        otp=otp,
        expires_at=expires_at
    )
    
    return otp


def send_otp_email(email, otp):
    """Send OTP via email with HTML template"""
    subject = 'SafePreg - Your Login OTP'
    
    # Plain text message
    text_message = f'''
Hello,

Your OTP for SafePreg is: {otp}

This OTP will expire in 10 minutes.

If you didn't request this, please ignore this email.

Best regards,
SafePreg Team
    '''
    
    # HTML message
    html_message = f'''
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #f8cdda 0%, #1fc8db 100%); 
                   padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
        .header h1 {{ color: white; margin: 0; }}
        .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
        .otp-box {{ background: white; padding: 20px; text-align: center; 
                    border: 2px dashed #1fc8db; border-radius: 10px; margin: 20px 0; }}
        .otp-code {{ font-size: 32px; font-weight: bold; color: #1fc8db; 
                     letter-spacing: 5px; }}
        .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
        .warning {{ background: #fff3cd; padding: 15px; border-radius: 5px; 
                    border-left: 4px solid #ffc107; margin: 20px 0; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💕 SafePreg</h1>
            <p style="color: white; margin: 10px 0 0 0;">Your Pregnancy Care Partner</p>
        </div>
        <div class="content">
            <h2>Hello!</h2>
            <p>You requested an OTP to access your SafePreg account.</p>
            
            <div class="otp-box">
                <p style="margin: 0; color: #666;">Your OTP Code:</p>
                <div class="otp-code">{otp}</div>
            </div>
            
            <div class="warning">
                <strong>⏰ Important:</strong> This OTP will expire in <strong>10 minutes</strong>.
            </div>
            
            <p>If you didn't request this OTP, please ignore this email or contact support if you have concerns.</p>
            
            <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>SafePreg Team</strong>
            </p>
        </div>
        <div class="footer">
            <p>This is an automated email. Please do not reply.</p>
            <p>© 2025 SafePreg. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    '''
    
    try:
        from django.core.mail import EmailMultiAlternatives
        
        # Create email with both plain text and HTML
        email_msg = EmailMultiAlternatives(
            subject=subject,
            body=text_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[email]
        )
        email_msg.attach_alternative(html_message, "text/html")
        email_msg.send(fail_silently=False)
        
        print(f"✅ OTP email sent successfully to {email}")
        print(f"📧 OTP Code: {otp} (expires in 10 minutes)")
        return True
    except Exception as e:
        print(f"❌ Error sending email to {email}: {e}")
        print(f"📧 OTP Code (for testing): {otp}")
        return False


def verify_otp(email, otp):
    """Verify OTP for email"""
    try:
        otp_obj = OTPVerification.objects.filter(
            email=email,
            otp=otp,
            is_verified=False
        ).latest('created_at')
        
        if otp_obj.is_valid():
            otp_obj.is_verified = True
            otp_obj.save()
            return True
        return False
    except OTPVerification.DoesNotExist:
        return False


def send_sos_alert(user, latitude, longitude, location_address=''):
    """Send SOS alert via SMS and Email"""
    from twilio.rest import Client
    
    message = f'''
    🚨 EMERGENCY ALERT 🚨
    
    {user.name} has triggered an SOS alert!
    
    Location: {location_address if location_address else f'Lat: {latitude}, Lng: {longitude}'}
    Time: {timezone.now().strftime('%Y-%m-%d %H:%M:%S')}
    
    Google Maps: https://www.google.com/maps?q={latitude},{longitude}
    
    Please respond immediately.
    '''
    
    # Send Email
    try:
        if hasattr(user, 'profile') and user.profile.emergency_contact_name:
            send_mail(
                'SafePreg - EMERGENCY SOS ALERT',
                message,
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
    except Exception as e:
        print(f"Error sending SOS email: {e}")
    
    # Send SMS via Twilio
    try:
        if settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN:
            client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            
            if hasattr(user, 'profile') and user.profile.emergency_contact_phone:
                sms_message = f"🚨 EMERGENCY: {user.name} needs help! Location: https://www.google.com/maps?q={latitude},{longitude}"
                client.messages.create(
                    body=sms_message,
                    from_=settings.TWILIO_PHONE_NUMBER,
                    to=user.profile.emergency_contact_phone
                )
    except Exception as e:
        print(f"Error sending SOS SMS: {e}")
    
    return True


def calculate_risk_score(user):
    """Calculate pregnancy risk score based on health data"""
    risk_score = 0
    risk_factors = []
    
    # Age-based risk
    if user.age:
        if user.age < 18 or user.age > 35:
            risk_score += 20
            risk_factors.append("Age outside optimal range")
    
    # Get latest health log
    latest_log = user.health_logs.first()
    
    if latest_log:
        # Blood pressure risk
        if latest_log.bp_systolic and latest_log.bp_diastolic:
            if latest_log.bp_systolic > 140 or latest_log.bp_diastolic > 90:
                risk_score += 30
                risk_factors.append("High blood pressure")
            elif latest_log.bp_systolic < 90 or latest_log.bp_diastolic < 60:
                risk_score += 15
                risk_factors.append("Low blood pressure")
        
        # Sugar level risk
        if latest_log.sugar_level:
            if latest_log.sugar_level > 140:
                risk_score += 25
                risk_factors.append("High blood sugar")
            elif latest_log.sugar_level < 70:
                risk_score += 15
                risk_factors.append("Low blood sugar")
    
    # Profile-based risk
    if hasattr(user, 'profile'):
        profile = user.profile
        if profile.hemoglobin and profile.hemoglobin < 11:
            risk_score += 20
            risk_factors.append("Low hemoglobin (anemia)")
    
    # Determine risk level
    if risk_score >= 50:
        risk_level = "high"
    elif risk_score >= 25:
        risk_level = "medium"
    else:
        risk_level = "low"
    
    return {
        'risk_score': min(risk_score, 100),
        'risk_level': risk_level,
        'risk_factors': risk_factors
    }


def award_badge(user, badge_type):
    """Award a badge to user if not already earned"""
    from .models import Badge
    
    badge_info = {
        'yoga_star': {
            'title': 'Yoga Star ⭐',
            'description': 'Completed 7 days of yoga practice'
        },
        'healthy_streak': {
            'title': 'Healthy Streak 🔥',
            'description': 'Logged health data for 7 consecutive days'
        },
        'diet_master': {
            'title': 'Diet Master 🥗',
            'description': 'Followed diet plan for 14 days'
        },
        'checkup_champion': {
            'title': 'Checkup Champion 🏆',
            'description': 'Attended all scheduled checkups'
        },
        'hydration_hero': {
            'title': 'Hydration Hero 💧',
            'description': 'Maintained proper hydration for 7 days'
        }
    }
    
    if badge_type in badge_info:
        # Check if user already has this badge
        existing = Badge.objects.filter(user=user, badge_type=badge_type).exists()
        if not existing:
            Badge.objects.create(
                user=user,
                badge_type=badge_type,
                title=badge_info[badge_type]['title'],
                description=badge_info[badge_type]['description']
            )
            return True
    return False
