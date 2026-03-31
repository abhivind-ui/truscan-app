# 🏥 TruScan - Ultrasound Appointment Booking App

**Version:** 1.1.0  
**Platform:** Android (Expo React Native)  
**Status:** Production Ready ✅

---

## 📱 About TruScan

TruScan is a complete mobile appointment booking system for ultrasound services. Built with Expo React Native and FastAPI, it provides a seamless booking experience for patients and powerful management tools for administrators.

---

## ✨ Features

### **For Patients:**
- ✅ User registration & login
- ✅ Browse 6 ultrasound service types
- ✅ Interactive calendar-based booking
- ✅ Real-time availability checking
- ✅ View & manage appointments
- ✅ Appointment history
- ✅ Profile management

### **For Administrators:**
- ✅ Comprehensive dashboard with statistics
- ✅ View all patient appointments
- ✅ Patient information (name, age, phone)
- ✅ Complete/cancel appointments
- ✅ Filter by status
- ✅ **Time slot management** (Enable/Disable specific slots)
- ✅ **Block lunch breaks & holidays**
- ✅ Visual calendar-based slot management

---

## 🚀 Build APK (Quick Start)

### Prerequisites
- Node.js 18+ 
- Yarn package manager
- EAS CLI (Expo Application Services)

### Setup & Build

```bash
# Clone repository
git clone https://github.com/abhivind-ui/truscan-app.git
cd truscan-app

# Install dependencies
yarn install

# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo
eas login

# Build Android APK
eas build --platform android --profile preview

# Wait ~15 minutes, then download APK from the link provided
```

---

## 📦 Tech Stack

**Frontend:**
- Expo React Native
- React Navigation (Tab & Stack)
- React Native Calendars
- Axios for API calls
- AsyncStorage for local data
- TypeScript

**Backend:**
- FastAPI (Python)
- MongoDB
- JWT Authentication
- BCrypt password hashing

---

## 🎨 Branding

- **Colors:** Apple Green (#7CB342) & Stone Grey (#757575)
- **Logo:** Medical icon with two-tone "TruScan" text
- **Package ID:** com.truscan.appointments

---

## 🧪 Testing

### Test Credentials

**Admin Account:**
```
Email: admin@truscan.com
Password: admin123
```

**Patient Account:**  
Register through the app

---

## 📱 Distribution Options

### Option 1: Direct APK Distribution
1. Build APK using `eas build`
2. Upload to Google Drive/Dropbox
3. Create QR code with download link
4. Display in clinic for patients to scan

### Option 2: Google Play Store
1. Build production APK
2. Submit to Google Play Console
3. Patients download from Play Store

### Option 3: Web App
- Access via browser on mobile devices
- Add to home screen for app-like experience

---

## 🏥 Services Offered

1. **Pregnancy Ultrasound** (30 mins)
2. **Abdominal Ultrasound** (30 mins)
3. **Pelvic Ultrasound** (30 mins)
4. **Thyroid Ultrasound** (20 mins)
5. **Cardiac Ultrasound** (45 mins)
6. **Breast Ultrasound** (30 mins)

**Working Hours:** Monday-Saturday, 9:00 AM - 6:00 PM  
**Time Slots:** 30-minute intervals

---

## 🆕 What's New in v1.1

- ✨ Admin time slot management feature
- ✨ Enable/disable specific time slots
- ✨ Quick action: Block lunch breaks
- ✨ Visual calendar-based management
- ✨ Patient age now required and prominently displayed
- 🐛 Bug fixes and performance improvements

---

## 📞 Support

For issues, questions, or feature requests:
- **Email:** abhivind@gmail.com
- **GitHub Issues:** [Create an issue](https://github.com/abhivind-ui/truscan-app/issues)

---

**Ready to build?** Clone the repo and run `eas build`! 🚀
