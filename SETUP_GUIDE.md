# Quick Setup Guide

## Step-by-Step Installation

### 1. Database Setup (5 minutes)

```bash
# Start MySQL (if not running)
sudo systemctl start mysql
# or on macOS:
brew services start mysql

# Create database
mysql -u root -p < database/schema.sql

# Or manually:
mysql -u root -p
# Then run: source database/schema.sql;
```

### 2. Backend Configuration (2 minutes)

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Copy config.example.txt to .env and edit with your MySQL credentials:
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# DB_HOST=localhost
# DB_NAME=sustainable_agriculture
# SECRET_KEY=any-random-string-here
```

### 3. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # If not already activated
python app.py
```

**Terminal 2 - Frontend (Optional, for better CORS handling):**
```bash
cd frontend
python3 -m http.server 8000
```

Then open: `http://localhost:8000` in your browser

**OR** simply open `frontend/index.html` directly in your browser (may have CORS limitations)

### 4. Test the Application

1. Open the application in your browser
2. Click "Register" and create an account
3. Login with your credentials
4. Explore the dashboard features:
   - Crop Recommendation
   - Weather & Yield
   - Soil Analysis
   - Disease Detection
   - Water Management
   - Farming Tips
   - Market Prices

## Troubleshooting

### "Module not found" errors
- Make sure virtual environment is activated
- Run: `pip install -r requirements.txt`

### Database connection errors
- Verify MySQL is running: `sudo systemctl status mysql`
- Check credentials in `.env` file
- Test connection: `mysql -u root -p`

### Port 5000 already in use
- Change port in `app.py`: `app.run(debug=True, port=5001)`
- Update `API_BASE_URL` in frontend JavaScript files

### CORS errors in browser
- Use a local web server for frontend (see step 3)
- Or ensure Flask-CORS is installed: `pip install Flask-CORS`

## Default Test Data

The database includes sample crops:
- Wheat, Rice, Tomato, Corn, Potato, Soybean, Cotton, Sugarcane

Sample weather data is also included for testing.

## Next Steps

- Customize the AI algorithms in `backend/app.py`
- Add real ML models for disease detection
- Integrate real weather APIs
- Enhance the UI with additional features

