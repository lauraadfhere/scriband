# Scriband Health - Demo Access Credentials

## Quick Start
This document provides demo credentials for testing the healthcare platform with patient, doctor, and admin roles.

**Platform URL:** `http://localhost:3000`
**API URL:** `http://localhost:3001`

---

## 🔐 Seeded Demo Accounts

These accounts are created by `backend/prisma/seed.ts`. They are also available as one-tap **Demo access** chips on every sign-in screen (login popup, portal sign-ins, health app sign-in gate).

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Patient | `patient@demo.com` | `Demo123!` | `/dashboard/patient` |
| Doctor | `doctor@demo.com` | `Demo123!` | `/dashboard/doctor` |
| Admin | `admin@demo.com` | `Demo123!` | `/dashboard/admin` |

> Note: the seed is not idempotent — run it once on a fresh database. Re-running it will fail on duplicate email.

---

## 🚀 Getting Started

### 1. **Access the Application**
Navigate to: `http://localhost:3000`

### 2. **Sign In**
- Click **"Sign In"** on the home page
- Select your role: **Patient** or **Doctor**
- Enter email and password from above
- Click **"Sign In"**

### 3. **Patient Dashboard**
After signing in as a patient, you can:
- Browse available doctors
- Request consultations
- View appointments
- Access medical records
- Manage prescriptions
- Check lab results

### 4. **Doctor Dashboard**
After signing in as a doctor, you can:
- View pending consultations
- Manage patient appointments
- Write prescriptions
- Generate reports
- Track earnings
- View patient profiles

### 5. **Admin Dashboard**
After signing in as admin, you can:
- View platform analytics
- Manage users and doctors
- Monitor consultations
- Check payment metrics
- Access system settings

---

## 📋 Test Scenarios

### Scenario 1: Patient Books Consultation
1. Sign in as **Patient 1** (John Smith)
2. Go to "Find Doctors" section
3. Select **Doctor 1** (Dr. Emily Rodriguez)
4. Click "Book Consultation"
5. Fill in medical details
6. Submit consultation request

### Scenario 2: Doctor Reviews Consultation
1. Sign in as **Doctor 1** (Dr. Emily Rodriguez)
2. Check "Pending Consultations"
3. Review patient case
4. Provide diagnosis/recommendation
5. Schedule appointment if needed

### Scenario 3: Admin Monitors Platform
1. Sign in as **Admin**
2. View dashboard analytics
3. Check patient and doctor metrics
4. Review pending verifications
5. Monitor payment transactions

### Scenario 4: Patient-Doctor Interaction
1. Patient requests consultation from doctor
2. Doctor receives notification
3. Doctor responds with initial assessment
4. Patient books appointment
5. System sends appointment reminders

---

## 🔔 Notifications

All demo users have notifications enabled:
- **Patients receive:** Appointment confirmations, prescription updates, lab result notifications
- **Doctors receive:** New consultation requests, appointment reminders, payment notifications
- **Admin receives:** User registration alerts, verification requests, platform alerts

---

## 💾 Demo Data Features

### Available Specializations
- General Medicine
- Cardiology
- Neurology
- Dermatology
- Pediatrics
- Psychiatry
- Orthopedics
- Ophthalmology

### Sample Medical Conditions
- Hypertension
- Diabetes
- Asthma
- Migraine
- Anxiety Disorder
- Joint Pain
- Skin Conditions
- Vision Issues

### Consultation Types
- Video Call
- Audio Call
- Chat/Messaging
- Document Review

---

## 🛠️ Backend Services

### API Base URL
`http://localhost:3001` (or configured backend port)

### Key Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /notifications` - Fetch notifications
- `POST /consultations` - Create consultation request
- `GET /doctors` - List available doctors
- `PATCH /notifications/:id/read` - Mark notification as read

### Authentication
All API requests (except auth endpoints) require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## ⚙️ Configuration

### Environment Variables
The demo uses default configuration:
- **Database:** PostgreSQL (configured in .env)
- **JWT Secret:** Set in backend .env
- **Email Service:** Configured for demo notifications
- **File Storage:** R2/S3 storage for medical documents

### Ports
- **Frontend:** `http://localhost:3000` (Astro)
- **Backend:** `http://localhost:3001` (NestJS)
- **Database:** `localhost:5432` (PostgreSQL)

---

## 🔐 Security Notes

⚠️ **Important:** These are demo credentials only.
- Do **NOT** use these credentials in production
- Change passwords before any production deployment
- Enable two-factor authentication for real accounts
- Implement proper access controls
- Use environment variables for sensitive data

---

## 📝 Creating Additional Demo Users

To create more demo users, use the registration form:

1. **For Patients:**
   - Go to Sign Up page
   - Select "Patient" role
   - Fill in profile details
   - Complete email verification (auto-verified in demo)

2. **For Doctors:**
   - Go to Sign Up page
   - Select "Doctor" role
   - Fill in medical credentials
   - Upload license (demo accepts any document)
   - Await admin verification (auto-approved in demo)

---

## 🆘 Troubleshooting

### Cannot Sign In?
- Verify email and password are correct
- Check if backend server is running
- Clear browser cache and cookies
- Try a different browser

### Consultations Not Showing?
- Refresh the page
- Check if doctor is available
- Verify consultation dates are in the future
- Check notification settings

### Notifications Not Working?
- Enable browser notifications
- Check notification bell in header
- Verify backend is running
- Check browser console for errors

### Document Upload Issues?
- Ensure file size is under 10MB
- Use supported formats: PDF, JPG, PNG, DOC
- Check internet connection
- Verify R2/S3 storage is configured

---

## 📞 Support

For issues or questions:
- Check backend logs: `npm run start:dev` in backend directory
- Check frontend logs: Browser developer console (F12)
- Review error messages in UI
- Contact development team for debugging

---

## 📅 Session Duration

- **Access Token:** 24 hours
- **Refresh Token:** 7 days
- **Session Timeout:** 30 minutes of inactivity
- All demo accounts reset daily (can be configured)

---

## ✅ Demo Features Checklist

- [x] User registration (patient & doctor)
- [x] Multi-role login system
- [x] Patient dashboard with doctor search
- [x] Doctor dashboard with consultations
- [x] Admin analytics dashboard
- [x] Appointment booking system
- [x] Notification system
- [x] Medical records storage
- [x] Prescription management
- [x] Lab results tracking
- [x] Payment processing
- [x] Doctor verification workflow
- [x] Multi-language support (EN, AR, FR)
- [x] Responsive mobile design

---

**Last Updated:** August 24, 2026  
**Version:** 1.0  
**Platform:** BILLIANT Healthcare Platform
