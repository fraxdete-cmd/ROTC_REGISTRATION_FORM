# 11RCDG Retired Personnel Registration System

A professional military-themed registration system for SMCTI Tagum College with real Firebase backend, secure admin portal, and military UI design.

## 🎖️ Features

### Registration Form (`index.html`)
- ✅ Professional military fatigue/camo design
- ✅ Exact replica of 11RCDG RPDS form fields
- ✅ ID photo upload with preview
- ✅ Digital signature capture
- ✅ Retirement order document upload
- ✅ Real-time Firebase data storage
- ✅ Mobile responsive design

### Admin Portal (`admin.html`)
- ✅ Secure Firebase Authentication login
- ✅ Real-time statistics dashboard
- ✅ View all registrations in table format
- ✅ Detailed view of each submission
- ✅ Approve/Reject/Delete capabilities
- ✅ Search and filter functionality
- ✅ Export data to CSV
- ✅ Military-themed UI throughout

## 📁 File Structure

```
11rcdg-registration-system/
├── index.html              # Main registration form
├── admin.html              # Admin portal
├── styles.css              # Registration form styles
├── admin-styles.css        # Admin portal styles
├── script.js               # Registration form logic
├── admin-script.js         # Admin portal logic
├── firebase-config.js      # Firebase configuration (YOU MUST EDIT THIS)
└── README.md               # This file
```

## 🚀 Setup Instructions

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Name it "11RCDG-Registration" (or your preferred name)
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Firebase Services

#### Enable Authentication
1. In Firebase Console, go to **Authentication** → **Get Started**
2. Click **Sign-in method** tab
3. Enable **Email/Password** authentication
4. Save changes

#### Create Admin User
1. Go to **Authentication** → **Users** tab
2. Click "Add user"
3. Enter admin email: `admin@smcti.edu.ph` (or your choice)
4. Enter a strong password
5. Click "Add user"

#### Enable Firestore Database
1. Go to **Firestore Database** → **Create database**
2. Start in **Production mode**
3. Choose location closest to you (e.g., asia-southeast1)
4. Click "Enable"

#### Set Firestore Rules
1. Go to **Firestore Database** → **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to write registrations
    match /registrations/{document=**} {
      allow read, write: if request.auth != null;
      allow create: if true;
    }
  }
}
```
3. Click "Publish"

#### Enable Storage
1. Go to **Storage** → **Get Started**
2. Start in **Production mode**
3. Click "Done"

#### Set Storage Rules
1. Go to **Storage** → **Rules** tab
2. Replace with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /photos/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if true;
    }
    match /signatures/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if true;
    }
    match /documents/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if true;
    }
  }
}
```
3. Click "Publish"

### Step 3: Get Firebase Configuration

1. Go to **Project Settings** (gear icon) → **General** tab
2. Scroll down to "Your apps"
3. Click the **Web icon** (`</>`)
4. Register app nickname: "11RCDG Registration"
5. Check "Also set up Firebase Hosting" (optional)
6. Click "Register app"
7. Copy the configuration object

### Step 4: Update firebase-config.js

1. Open `firebase-config.js` in your code editor
2. Replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

3. Save the file

### Step 5: Test Locally

1. Open a terminal in your project folder
2. If you have Python installed, run:
   ```bash
   python -m http.server 8000
   ```
   Or if you have Node.js:
   ```bash
   npx http-server
   ```

3. Open browser to `http://localhost:8000`
4. Test the registration form
5. Go to `http://localhost:8000/admin.html`
6. Login with your admin credentials
7. Check if data appears in admin portal

### Step 6: Deploy to GitHub Pages

1. Create a new repository on GitHub
2. Initialize git in your project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: 11RCDG Registration System"
   ```

3. Add your GitHub repository:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/11rcdg-registration.git
   git branch -M main
   git push -u origin main
   ```

4. Go to repository Settings → Pages
5. Under "Source", select **main** branch
6. Click "Save"
7. Your site will be live at: `https://YOUR_USERNAME.github.io/11rcdg-registration/`

## 🔐 Security Notes

### Important Security Measures

1. **Firebase Rules**: The current rules allow public form submission but restrict admin access to authenticated users only
2. **Admin Credentials**: Keep admin email and password secure
3. **API Keys**: The Firebase API key in `firebase-config.js` is safe to expose publicly (it only identifies your Firebase project)
4. **Storage Rules**: Files are only readable by authenticated admins

### Recommended Additional Security

1. Add rate limiting to prevent spam submissions
2. Add CAPTCHA to registration form
3. Enable email verification for admin accounts
4. Regularly backup Firestore data

## 📧 Admin Account Management

### Adding More Admins
1. Go to Firebase Console → Authentication → Users
2. Click "Add user"
3. Enter new admin email and password
4. Share credentials securely

### Resetting Admin Password
1. Go to Firebase Console → Authentication → Users
2. Find the admin user
3. Click three dots → Reset password
4. Copy the password reset link and send to admin

## 🎨 Customization

### Changing Colors
Edit the CSS variables in `styles.css` and `admin-styles.css`:
```css
:root {
    --camo-dark: #2d3a2e;
    --military-green: #3d4f3d;
    --gold-accent: #d4af37;
    /* etc... */
}
```

### Changing Form Fields
1. Edit `index.html` to add/remove fields
2. Update `script.js` to include new fields in data object
3. Update `admin-script.js` to display new fields in detail view

## 🐛 Troubleshooting

### "Permission denied" errors
- Check Firestore and Storage rules
- Ensure admin is logged in for admin portal
- Verify Firebase configuration is correct

### Data not saving
- Check browser console for errors
- Verify internet connection
- Check Firebase project quota limits
- Ensure all Firebase services are enabled

### Admin can't login
- Verify email/password authentication is enabled
- Check that admin user exists in Authentication
- Try password reset if needed

### Signature not capturing
- Ensure browser supports HTML5 Canvas
- Check if JavaScript is enabled
- Try different browser

## 📱 Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

## 📊 Data Export

Admins can export registration data to CSV from the admin portal:
1. Login to admin portal
2. Filter/search as needed
3. Click "📥 Export CSV" button
4. CSV file will download with all visible records

## 🔄 Backup Strategy

### Recommended Backup Schedule
1. Weekly manual exports to CSV
2. Monthly Firestore database exports via Firebase Console
3. Keep backups in secure cloud storage

### How to Export Firestore Data
1. Go to Firebase Console → Firestore Database
2. Click "Import/Export" tab
3. Click "Export"
4. Choose collections to export
5. Select Cloud Storage bucket
6. Click "Export"

## 📞 Support

For technical support or questions:
- Email: admin@smcti.edu.ph
- Review Firebase documentation: https://firebase.google.com/docs

## 📝 License

This system is for exclusive use by SMCTI Tagum College - 11RCDG.

---

**Built with ❤️ for SMCTI Tagum College**
**11th Reserve Command Davao Group**
