# SafePreg - Smart Pregnancy Care and Monitoring System 💕

A comprehensive full-stack web application for pregnancy care and monitoring, built with Django (backend) and React.js (frontend).

## 🌟 Features

### Authentication & Security
- **JWT Authentication** with access and refresh tokens
- **2-Way OTP Verification** via email during login
- **Role-based Access Control** (Patient and Doctor roles)

### Patient Features
- **Personalized Dashboard** with AI-generated meal plans and health insights
- **Health Logging** - Track weight, blood pressure, blood sugar, and mood
- **Risk Assessment** - AI-powered pregnancy risk prediction
- **Diet Planning** - Customized Indian diet plans based on trimester and preferences
- **Doctor Advice** - Receive recommendations from healthcare providers
- **Gamification** - Earn badges for healthy habits (Yoga Star, Healthy Streak, etc.)
- **Emergency SOS** - One-click emergency alerts with live location sharing
- **Offline Mode** - Access cached content (videos, articles, diet plans) without internet

### Doctor Features
- **Patient Dashboard** - View all registered patients
- **Health Trends** - Interactive charts showing patient vitals over time
- **Risk Monitoring** - Real-time risk assessments for each patient
- **Send Advice** - Communicate recommendations directly to patients

### AI/ML Features
- **Diet Prediction** - Personalized meal plans based on trimester and diet type
- **Risk Prediction** - Health risk scoring using patient vitals
- **Sentiment Analysis** - Mood tracking and mental health insights
- **Miscarriage Risk Detection** - ML-powered risk assessment using XGBoost (NEW)
- **Ultrasound Risk Detection** - Maternal-fetal risk assessment from ultrasound data (NEW)

### Emergency Features
- **SOS System** - GPS location tracking and emergency alerts
- **SMS/Email Notifications** - Alert family and hospitals via Twilio/SendGrid
- **Google Maps Integration** - Share live location during emergencies

### PWA & Offline Support
- **Service Worker** - Cache-first strategy for offline access
- **Auto-Sync** - Automatically sync data when connection is restored
- **Cached Content** - Yoga videos, diet plans, and educational articles

## 🛠️ Tech Stack

### Backend
- **Django 4.2.7** - Web framework
- **Django REST Framework** - API development
- **JWT Authentication** - djangorestframework-simplejwt
- **SQLite/PostgreSQL** - Database
- **Twilio** - SMS notifications
- **SendGrid** - Email services
- **scikit-learn** - ML model integration

### Frontend
- **React 18.2** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Chart.js** - Data visualization
- **Lucide React** - Icons
- **CSS3** - Styling with gradients and animations

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- pip and npm

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create `.env` file from example:
```bash
copy .env.example .env
```

6. Configure environment variables in `.env`:
```env
SECRET_KEY=your-secret-key
DEBUG=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
SENDGRID_API_KEY=your-sendgrid-key
GOOGLE_MAPS_API_KEY=your-maps-key
GROK_API_KEY=your-grok-api-key
GROK_API_URL=https://api.x.ai/v1/chat/completions
GROK_MODEL=grok-4.1
```

7. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

8. Create superuser:
```bash
python manage.py createsuperuser
```

9. Start development server:
```bash
python manage.py runserver
```

Backend will run at: `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
copy .env.example .env
```

4. Configure API URL in `.env`:
```env
REACT_APP_API_URL=http://localhost:8000/api
```

5. Start development server:
```bash
npm start
```

Frontend will run at: `http://localhost:3000`

## 🚀 Usage

### Patient Workflow

1. **Sign Up**
   - Register with email, name, password
   - Provide age, weight, trimester, diet preferences
   - Verify email with OTP

2. **Login**
   - Enter email and password
   - Receive OTP via email
   - Verify OTP to access dashboard

3. **Dashboard**
   - View personalized diet plan
   - Check risk assessment
   - Log daily health data (weight, BP, sugar)
   - Track streak and earn badges
   - Read doctor's advice

4. **Profile**
   - Update personal information
   - Add emergency contacts
   - Set expected delivery date
   - View health log history

5. **Emergency SOS**
   - Enable location services
   - Press SOS button in emergency
   - Alerts sent to family and hospitals with live location

### Doctor Workflow

1. **Login as Doctor**
   - Use doctor credentials
   - Access doctor dashboard

2. **View Patients**
   - See list of all registered patients
   - Click on patient to view details

3. **Monitor Health**
   - View health trends (charts)
   - Check risk assessment
   - Review recent health logs

4. **Send Advice**
   - Write personalized messages
   - Provide recommendations
   - Patient receives advice on dashboard

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login with OTP
- `POST /api/auth/verify-otp/` - Verify OTP
- `POST /api/auth/resend-otp/` - Resend OTP
- `POST /api/auth/token/refresh/` - Refresh JWT token

### User & Profile
- `GET /api/profile/` - Get user profile
- `PUT /api/profile/` - Update profile
- `GET /api/dashboard/` - Get dashboard data

### Health Logs
- `GET /api/health-logs/` - Get all health logs
- `POST /api/health-logs/` - Create health log

### Doctor
- `GET /api/patients/` - Get all patients (doctor only)
- `GET /api/patients/{id}/` - Get patient details
- `GET /api/doctor-advice/` - Get advice
- `POST /api/doctor-advice/` - Send advice

### SOS
- `GET /api/sos/` - Get SOS alerts
- `POST /api/sos/` - Create SOS alert

### AI/ML
- `POST /api/predict-diet/` - Get diet predictions
- `POST /api/predict-risk/` - Get risk assessment
- `POST /api/sentiment/` - Analyze mood/sentiment

### Risk Detection (NEW)
- `POST /api/risk-detection/miscarriage/predict/` - Predict miscarriage risk
- `GET /api/risk-detection/miscarriage/assessments/` - Get assessment history
- `GET /api/risk-detection/miscarriage/assessments/<id>/` - Get assessment detail
- `POST /api/risk-detection/ultrasound/predict/` - Predict ultrasound risk
- `GET /api/risk-detection/ultrasound/assessments/` - Get ultrasound assessments

### Badges
- `GET /api/badges/` - Get user badges

## 🎨 UI/UX Design

### Color Scheme
- **Primary Pink**: `#f8cdda` - Maternal, caring theme
- **Accent Teal**: `#1fc8db` - Fresh, modern touch
- **Background**: Gradient from `#fef5f8` to `#f0f9ff`

### Key Design Elements
- Rounded corners (8-16px border-radius)
- Soft shadows for depth
- Gradient buttons and cards
- Responsive grid layouts
- Mobile-first approach

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with Django's built-in system
- CORS protection
- Email OTP verification
- Environment variable configuration
- SQL injection protection (Django ORM)

## 📊 Database Models

### User
- Email, name, password (hashed)
- Role (patient/doctor)
- Age, weight, trimester
- Diet type, symptoms

### Profile
- Blood pressure, sugar level, hemoglobin
- Emergency contacts
- Expected delivery date
- Address

### HealthLog
- Weight, BP, sugar level
- Mood, notes
- Timestamp

### DoctorAdvice
- Patient, doctor references
- Message, recommendation
- Read status

### SOS
- User reference
- Latitude, longitude
- Status (pending/acknowledged/resolved)
- Timestamp

### Badge
- User reference
- Badge type, title, description
- Earned date

## 🌐 Deployment

### Backend (Django)

**Using Gunicorn:**
```bash
gunicorn safepreg.wsgi:application --bind 0.0.0.0:8000
```

**Using Docker:**
```dockerfile
FROM python:3.9
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["gunicorn", "safepreg.wsgi:application", "--bind", "0.0.0.0:8000"]
```

### Frontend (React)

**Build for production:**
```bash
npm run build
```

**Serve with static server:**
```bash
npm install -g serve
serve -s build -l 3000
```

## 🧪 Testing

### Backend Tests
```bash
python manage.py test
```

### Frontend Tests
```bash
npm test
```

## 📝 Environment Variables

### Backend (.env)
```env
SECRET_KEY=django-secret-key
DEBUG=True/False
ALLOWED_HOSTS=localhost,127.0.0.1
EMAIL_HOST_USER=email@example.com
EMAIL_HOST_PASSWORD=app-password
TWILIO_ACCOUNT_SID=twilio-sid
TWILIO_AUTH_TOKEN=twilio-token
TWILIO_PHONE_NUMBER=+1234567890
SENDGRID_API_KEY=sendgrid-key
GOOGLE_MAPS_API_KEY=maps-key
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- **SafePreg Team** - Full-stack pregnancy care solution

## 🤝 Contributors

- [Kavyajk2003](https://github.com/Kavyajk2003)
- [laxmishapeti](https://github.com/laxmishapeti)
- [Kaverishapeti](https://github.com/Kaverishapeti)

## 🙏 Acknowledgments

- Django and React communities
- Medical professionals for pregnancy care insights
- Open-source contributors

## 📞 Support

For support, email support@safepreg.com or create an issue in the repository.

---

**Made with 💕 for maternal health and wellness**
