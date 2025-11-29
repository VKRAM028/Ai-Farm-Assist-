# 🔑 Add OpenWeatherMap API Key - Quick Guide

## Step-by-Step Instructions

### 1️⃣ Get Your Free API Key

1. **Visit:** https://openweathermap.org/api
2. **Click:** "Sign Up" button (top right)
3. **Create Account:**
   - Enter your email
   - Choose a password
   - Complete registration
4. **Verify Email:**
   - Check your inbox
   - Click verification link
5. **Get API Key:**
   - Login to your account
   - Go to "API Keys" tab
   - Copy your default API key (or create a new one)

### 2️⃣ Add API Key to Project

**Option A: Using Text Editor**
1. Open `backend/.env` file
2. Find the line: `OPENWEATHER_API_KEY=`
3. Add your key after the `=` sign:
   ```
   OPENWEATHER_API_KEY=your_actual_api_key_here
   ```
4. Save the file

**Option B: Using Terminal**
```bash
cd backend
echo "OPENWEATHER_API_KEY=your_actual_api_key_here" >> .env
```

### 3️⃣ Restart Server

1. Stop the current server (if running)
2. Start it again:
   ```bash
   cd backend
   python3 app.py
   ```

### ✅ Test It!

1. Open: http://localhost:5001
2. Click: "Weather Forecast"
3. Allow: Location access
4. See: **"✅ Real-time Weather Data"** (green banner)
5. Weather will now show real-time data from OpenWeatherMap!

## 📊 Free Tier Limits

- ✅ **1000 API calls per day** (free tier)
- ✅ **60 calls per minute**
- ✅ Perfect for personal use and testing

## 🔒 Security Notes

- ✅ `.env` file is already in `.gitignore` (won't be committed)
- ✅ Never share your API key publicly
- ✅ Keep it private and secure

## 🆘 Troubleshooting

**Problem: Still shows "Estimated Weather Data"**
- ✅ Check that `.env` file exists in `backend` folder
- ✅ Verify API key is correct (no extra spaces)
- ✅ Make sure you restarted the server after adding the key
- ✅ Check server console for error messages

**Problem: API key not working**
- ✅ Verify key is correct (copy-paste from OpenWeatherMap)
- ✅ Check if you've exceeded daily limit (1000 calls)
- ✅ Make sure account is activated (check email)

**Problem: Can't find .env file**
- ✅ Create it manually in `backend` folder
- ✅ Add: `OPENWEATHER_API_KEY=your_key_here`
- ✅ Save as `.env` (with the dot at the beginning)

## 📝 Example .env File

```
# Database Configuration
DB_USER=root
DB_PASSWORD=password
DB_HOST=localhost
DB_NAME=agri_assistant

# OpenWeatherMap API Key
OPENWEATHER_API_KEY=abc123def456ghi789jkl012mno345pqr678
```

## 💡 Quick Links

- **Get API Key:** https://openweathermap.org/api
- **API Documentation:** https://openweathermap.org/api/current
- **Your API Keys Dashboard:** https://home.openweathermap.org/api_keys

