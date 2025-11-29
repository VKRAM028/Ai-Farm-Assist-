# OpenWeatherMap API Setup Guide

## 🌤️ Get Real-Time Weather Data

### Step 1: Get Free API Key

1. Visit: **https://openweathermap.org/api**
2. Click **"Sign Up"** (top right)
3. Create a free account
4. Verify your email
5. Go to **"API Keys"** section
6. Copy your API key

### Step 2: Add API Key to Project

1. Open the `backend` folder
2. Create a file named `.env` (if it doesn't exist)
3. Add this line:
   ```
   OPENWEATHER_API_KEY=your_actual_api_key_here
   ```
4. Replace `your_actual_api_key_here` with your actual API key

### Step 3: Restart Server

1. Stop the current server (if running)
2. Start it again:
   ```bash
   cd backend
   python3 app.py
   ```

### ✅ That's It!

Now when you use Weather Forecast:
- ✅ Real-time weather data
- ✅ Accurate location-based predictions
- ✅ Current conditions for your exact location

### 📊 Free Tier Limits

- **1000 API calls per day** (free tier)
- **60 calls per minute**
- Perfect for personal use and testing

### 🔒 Security Note

- Never commit `.env` file to git
- Keep your API key private
- The `.env` file is already in `.gitignore`

### 🆘 Troubleshooting

**If weather still shows "Estimated Data":**
1. Check that `.env` file exists in `backend` folder
2. Verify API key is correct (no extra spaces)
3. Restart the server after adding the key
4. Check server console for error messages

**API Key Format:**
```
OPENWEATHER_API_KEY=abc123def456ghi789
```
(No quotes, no spaces around the = sign)

