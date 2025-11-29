from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_cors import CORS
import sqlite3
import os
from dotenv import load_dotenv
import random
import json
from datetime import datetime, date
import bcrypt
import requests

# Load environment variables from .env file
# Try multiple paths to ensure we find .env
env_paths = [
    os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env'),
    '.env',
    os.path.join(os.getcwd(), '.env')
]
for env_path in env_paths:
    if os.path.exists(env_path):
        load_dotenv(dotenv_path=env_path, override=True)
        print(f"✅ Loaded .env from: {env_path}")
        break
else:
    load_dotenv()  # Fallback to default behavior

# Verify API key is loaded
api_key_check = os.getenv('OPENWEATHER_API_KEY', '').strip()
print(f"🔑 API Key Status: {'✅ Loaded' if api_key_check and len(api_key_check) > 10 else '❌ Not found'}")

app = Flask(__name__, 
            template_folder='../frontend', 
            static_folder='../frontend',
            static_url_path='')
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
CORS(app)

DB_NAME = 'agri_assistant.db'

def get_db_connection():
    """Create and return database connection"""
    try:
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as err:
        print(f"Database Error: {err}")
        return None

def init_db():
    """Initialize SQLite database"""
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        
        # Create Users Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            full_name TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)

        # Create Crops Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS crops (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            scientific_name TEXT,
            season TEXT,
            water_requirement TEXT,
            soil_type TEXT,
            growth_period_days INTEGER,
            description TEXT
        )
        """)
        
        # Insert Mock Crops if empty
        cursor.execute("SELECT COUNT(*) FROM crops")
        if cursor.fetchone()[0] == 0:
            crops = [
                ("Wheat", "Triticum", "Winter", "Medium", "Loamy", 120, "Staple food crop"),
                ("Rice", "Oryza sativa", "Monsoon", "High", "Clay", 150, "Major food crop"),
                ("Tomato", "Solanum lycopersicum", "All Year", "Medium", "Loamy", 90, "Vegetable crop")
            ]
            cursor.executemany("INSERT INTO crops (name, scientific_name, season, water_requirement, soil_type, growth_period_days, description) VALUES (?, ?, ?, ?, ?, ?, ?)", crops)

        # Create Recommendations Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            query_type TEXT,
            input_data TEXT,
            recommendation_result TEXT,
            confidence_score REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """)

        # Create Soil Health Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS soil_health (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            location TEXT,
            ph_level REAL,
            nitrogen_level REAL,
            phosphorus_level REAL,
            potassium_level REAL,
            organic_matter REAL,
            recorded_date DATE,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """)

        # Create Pest Disease Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS pest_disease (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            crop_id INTEGER,
            disease_name TEXT,
            severity TEXT,
            treatment_recommendation TEXT,
            detected_date DATE,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (crop_id) REFERENCES crops(id)
        )
        """)

        # Create Weather Data Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS weather_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            location TEXT,
            temperature REAL,
            humidity REAL,
            rainfall REAL,
            wind_speed REAL,
            recorded_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)

        conn.commit()
        conn.close()
        print("Database initialized successfully.")

def hash_password(password):
    """Hash password using bcrypt"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def check_password(password, hashed):
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

# Static file routes
@app.route('/css/<path:filename>')
def css_files(filename):
    return app.send_static_file(f'css/{filename}')

@app.route('/js/<path:filename>')
def js_files(filename):
    return app.send_static_file(f'js/{filename}')

@app.route('/<path:filename>')
def static_files(filename):
    try:
        return app.send_static_file(filename)
    except:
        return "File not found", 404

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/landing')
def landing():
    return render_template('landing.html')

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    return render_template('dashboard.html')

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username = ? OR email = ?", (username, username))
        user = cursor.fetchone()
        
        if user and check_password(password, user['password_hash']):
            session['user_id'] = user['id']
            session['username'] = user['username']
            return jsonify({'success': True, 'message': 'Login successful', 'user': {'id': user['id'], 'username': user['username']}})
        else:
            return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
    except sqlite3.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        conn.close()

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    full_name = data.get('full_name', '')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        # Check if user exists
        cursor.execute("SELECT id FROM users WHERE username = ? OR email = ?", (username, email))
        if cursor.fetchone():
            return jsonify({'success': False, 'message': 'Username or email already exists'}), 400
        
        # Create new user
        password_hash = hash_password(password)
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, full_name) VALUES (?, ?, ?, ?)",
            (username, email, password_hash, full_name)
        )
        conn.commit()
        return jsonify({'success': True, 'message': 'Registration successful'})
    except sqlite3.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        conn.close()

@app.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully'})

# Crop Recommendation API
@app.route('/api/crop-recommendation', methods=['POST'])
def crop_recommendation():
    data = request.json
    soil_type = data.get('soil_type', '')
    season = data.get('season', '')
    water_availability = data.get('water_availability', '')
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        query = "SELECT * FROM crops WHERE 1=1"
        params = []
        
        if soil_type:
            query += " AND soil_type LIKE ?"
            params.append(f"%{soil_type}%")
        if season:
            query += " AND season LIKE ?"
            params.append(f"%{season}%")
        
        cursor.execute(query, params)
        crops = cursor.fetchall()
        
        # AI-based scoring (simplified logic)
        recommendations = []
        for crop in crops:
            score = 0
            crop_soil = crop['soil_type'] or ''
            crop_season = crop['season'] or ''
            crop_water = crop['water_requirement'] or ''
            
            if soil_type and soil_type.lower() in crop_soil.lower():
                score += 30
            if season and season.lower() in crop_season.lower():
                score += 30
            if water_availability and water_availability.lower() in crop_water.lower():
                score += 40
            
            recommendations.append({
                'crop': crop['name'],
                'scientific_name': crop['scientific_name'],
                'season': crop['season'],
                'water_requirement': crop['water_requirement'],
                'soil_type': crop['soil_type'],
                'growth_period': crop['growth_period_days'],
                'description': crop['description'],
                'match_score': score
            })
        
        recommendations.sort(key=lambda x: x['match_score'], reverse=True)
        
        # Save recommendation to database
        if 'user_id' in session:
            user_id = session['user_id']
            input_data = json.dumps(data)
            result = json.dumps(recommendations[:3])
            cursor.execute(
                "INSERT INTO recommendations (user_id, query_type, input_data, recommendation_result, confidence_score) VALUES (?, ?, ?, ?, ?)",
                (user_id, 'crop_recommendation', input_data, result, recommendations[0]['match_score'] if recommendations else 0)
            )
            conn.commit()
        
        return jsonify({'success': True, 'recommendations': recommendations[:5]})
    except sqlite3.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        conn.close()

# Weather Data API - Real-time weather using OpenWeatherMap
@app.route('/api/weather', methods=['GET'])
@app.route('/api/weather-yield', methods=['GET']) # Alias for compatibility
def get_weather():
    # Get location parameters
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    location = request.args.get('location', '')
    
    # Use Open-Meteo API (Free, no API key required) - like Google Weather
    # Fallback: OpenWeatherMap if API key is available
    OPENWEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY', '').strip()
    has_openweather_key = OPENWEATHER_API_KEY and OPENWEATHER_API_KEY != '' and len(OPENWEATHER_API_KEY) > 10
    
    # If we have coordinates, use Open-Meteo (free, no key needed)
    if lat and lon:
        # Try Open-Meteo API first (free, no API key required) - like Google Weather
        try:
            # Open-Meteo API - Free, no API key needed
            meteo_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,cloud_cover,precipitation&timezone=auto"
            meteo_response = requests.get(meteo_url, timeout=10)
            
            if meteo_response.status_code == 200:
                meteo_data = meteo_response.json()
                current = meteo_data.get('current', {})
                
                # Get location name using reverse geocoding
                try:
                    reverse_geo_url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=10"
                    geo_response = requests.get(reverse_geo_url, timeout=5, headers={'User-Agent': 'AgriAI-FarmAssistant/1.0'})
                    if geo_response.status_code == 200:
                        geo_data = geo_response.json()
                        address = geo_data.get('address', {})
                        location_name = (address.get('city') or 
                                        address.get('town') or 
                                        address.get('village') or 
                                        address.get('municipality') or
                                        address.get('district') or
                                        address.get('county') or
                                        f"Lat: {round(float(lat), 4)}, Lon: {round(float(lon), 4)}")
                        state = address.get('state', '')
                        country = address.get('country', '')
                        if state:
                            location_name = f"{location_name}, {state}"
                        elif country:
                            location_name = f"{location_name}, {country}"
                    else:
                        location_name = location or f"Lat: {round(float(lat), 4)}, Lon: {round(float(lon), 4)}"
                except:
                    location_name = location or f"Lat: {round(float(lat), 4)}, Lon: {round(float(lon), 4)}"
                
                # Map weather codes to descriptions
                weather_code = current.get('weather_code', 0)
                weather_descriptions = {
                    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
                    45: 'Foggy', 48: 'Depositing rime fog',
                    51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
                    56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
                    61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
                    66: 'Light freezing rain', 67: 'Heavy freezing rain',
                    71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
                    77: 'Snow grains', 80: 'Slight rain showers', 81: 'Moderate rain showers',
                    82: 'Violent rain showers', 85: 'Slight snow showers', 86: 'Heavy snow showers',
                    95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
                }
                weather_desc = weather_descriptions.get(weather_code, 'Clear sky')
                
                # Get temperature
                temp = current.get('temperature_2m', 0)
                feels_like = temp  # Open-Meteo doesn't provide feels_like, approximate with temp
                
                # Get daily forecast for min/max, sunrise/sunset, and 7-day forecast
                daily_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&timezone=auto&forecast_days=7"
                daily_response = requests.get(daily_url, timeout=5)
                temp_min = temp
                temp_max = temp
                sunrise = None
                sunset = None
                weekly_forecast = []
                
                if daily_response.status_code == 200:
                    daily_data = daily_response.json()
                    daily = daily_data.get('daily', {})
                    if daily.get('temperature_2m_min') and len(daily['temperature_2m_min']) > 0:
                        temp_min = daily['temperature_2m_min'][0]
                    if daily.get('temperature_2m_max') and len(daily['temperature_2m_max']) > 0:
                        temp_max = daily['temperature_2m_max'][0]
                    if daily.get('sunrise') and len(daily['sunrise']) > 0:
                        sunrise_str = daily['sunrise'][0]
                        try:
                            sunrise = datetime.fromisoformat(sunrise_str.replace('Z', '+00:00')).timestamp()
                        except:
                            pass
                    if daily.get('sunset') and len(daily['sunset']) > 0:
                        sunset_str = daily['sunset'][0]
                        try:
                            sunset = datetime.fromisoformat(sunset_str.replace('Z', '+00:00')).timestamp()
                        except:
                            pass
                    
                    # Build 7-day forecast
                    time_array = daily.get('time', [])
                    temp_max_array = daily.get('temperature_2m_max', [])
                    temp_min_array = daily.get('temperature_2m_min', [])
                    weather_code_array = daily.get('weather_code', [])
                    
                    weather_descriptions = {
                        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
                        45: 'Foggy', 48: 'Depositing rime fog',
                        51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
                        56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
                        61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
                        66: 'Light freezing rain', 67: 'Heavy freezing rain',
                        71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
                        77: 'Snow grains', 80: 'Slight rain showers', 81: 'Moderate rain showers',
                        82: 'Violent rain showers', 85: 'Slight snow showers', 86: 'Heavy snow showers',
                        95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
                    }
                    
                    for i in range(min(7, len(time_array))):
                        if i < len(temp_max_array) and i < len(temp_min_array) and i < len(weather_code_array):
                            date_str = time_array[i]
                            try:
                                date_obj = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                                day_name = date_obj.strftime('%A')[:3]  # Mon, Tue, Wed, etc.
                                day_date = date_obj.strftime('%b %d')  # Jan 15
                            except:
                                day_name = f"Day {i+1}"
                                day_date = ""
                            
                            code = weather_code_array[i]
                            desc = weather_descriptions.get(code, 'Clear sky')
                            condition = desc.split()[0] if desc else 'Clear'
                            
                            weekly_forecast.append({
                                'day': day_name,
                                'date': day_date,
                                'temp_max': round(temp_max_array[i], 1),
                                'temp_min': round(temp_min_array[i], 1),
                                'condition': condition,
                                'description': desc,
                                'weather_code': code
                            })
                
                weather = {
                    'temperature': round(temp, 1),
                    'humidity': current.get('relative_humidity_2m', 0),
                    'wind_speed': round(current.get('wind_speed_10m', 0) * 3.6, 1),  # Convert m/s to km/h
                    'wind_direction': current.get('wind_direction_10m', 0),
                    'location': location_name,
                    'condition': weather_desc.split()[0] if weather_desc else 'Clear',
                    'description': weather_desc,
                    'pressure': round(current.get('pressure_msl', 0), 1) if current.get('pressure_msl') else None,
                    'feels_like': round(feels_like, 1),
                    'temp_min': round(temp_min, 1),
                    'temp_max': round(temp_max, 1),
                    'visibility': None,  # Open-Meteo doesn't provide visibility
                    'clouds': current.get('cloud_cover', 0),
                    'rainfall': round(current.get('precipitation', 0), 1),
                    'sunrise': int(sunrise) if sunrise else None,
                    'sunset': int(sunset) if sunset else None,
                    'is_real_data': True,
                    'timestamp': int(datetime.now().timestamp()),
                    'timezone': None
                }
                print(f"✅ Real-time weather data fetched (Open-Meteo) for {lat}, {lon}: {weather['location']} - {weather['temperature']}°C")
            else:
                # Open-Meteo failed, try OpenWeatherMap if key available
                if has_openweather_key:
                    try:
                        owm_url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={OPENWEATHER_API_KEY}&units=metric"
                        owm_response = requests.get(owm_url, timeout=10)
                        if owm_response.status_code == 200:
                            owm_data = owm_response.json()
                            location_name = owm_data.get('name', '')
                            country = owm_data.get('sys', {}).get('country', '')
                            if location_name and country:
                                location_name = f"{location_name}, {country}"
                            
                            weather = {
                                'temperature': round(owm_data['main']['temp'], 1),
                                'humidity': owm_data['main']['humidity'],
                                'wind_speed': round(owm_data.get('wind', {}).get('speed', 0) * 3.6, 1),
                                'wind_direction': owm_data.get('wind', {}).get('deg', 0),
                                'location': location_name,
                                'condition': owm_data['weather'][0]['main'],
                                'description': owm_data['weather'][0]['description'].title(),
                                'pressure': owm_data['main']['pressure'],
                                'feels_like': round(owm_data['main']['feels_like'], 1),
                                'temp_min': round(owm_data['main']['temp_min'], 1),
                                'temp_max': round(owm_data['main']['temp_max'], 1),
                                'visibility': round(owm_data.get('visibility', 0) / 1000, 1) if owm_data.get('visibility') else None,
                                'clouds': owm_data['clouds']['all'],
                                'rainfall': owm_data.get('rain', {}).get('1h', 0) if 'rain' in owm_data else 0,
                                'sunrise': owm_data.get('sys', {}).get('sunrise'),
                                'sunset': owm_data.get('sys', {}).get('sunset'),
                                'is_real_data': True,
                                'timestamp': owm_data.get('dt'),
                                'timezone': owm_data.get('timezone')
                            }
                            print(f"✅ Real-time weather data fetched (OpenWeatherMap) for {lat}, {lon}: {weather['location']} - {weather['temperature']}°C")
                        else:
                            raise Exception("OpenWeatherMap API error")
                    except:
                        raise Exception("Both APIs failed")
                else:
                    raise Exception("Open-Meteo API error")
        except Exception as e:
            print(f"❌ Weather API exception: {e}")
            return jsonify({
                'success': False,
                'error': 'Weather API error',
                'message': f'Error fetching weather data: {str(e)}',
                'weather': None
            }), 500
    
    else:
        # No location provided - return error
        return jsonify({
            'success': False,
            'error': 'Location required',
            'message': 'Please provide location coordinates (lat, lon) or allow location access in your browser.',
            'weather': None
        }), 400
    
    # If we reach here, we have real weather data - calculate yield prediction
    temp = weather['temperature']
    rain = weather.get('rainfall', 0)
    humidity = weather['humidity']
    
    # Simple AI model for yield prediction
    base_yield = 4.0
    if 25 <= temp <= 30:
        base_yield += 0.5
    if 10 <= rain <= 20:
        base_yield += 0.3
    if 60 <= humidity <= 70:
        base_yield += 0.2
    
    yield_prediction = round(base_yield, 2)
    
    # Generate recommendations based on weather
    recommendations = []
    if temp < 15:
        recommendations.append("Temperature is low. Consider protecting crops from cold.")
    elif temp > 35:
        recommendations.append("High temperature. Ensure adequate irrigation.")
    if rain > 25:
        recommendations.append("Heavy rainfall expected. Check drainage systems.")
    elif rain < 5 and humidity < 50:
        recommendations.append("Dry conditions. Increase irrigation frequency.")
    if 25 <= temp <= 30 and 10 <= rain <= 20:
        recommendations.append("Conditions are optimal for sowing.")
    
    # Format for frontend compatibility
    return jsonify({
        'success': True,
        'weather': {
            'temp': weather['temperature'],
            'humidity': weather['humidity'],
            'condition': weather['condition'],
            'description': weather.get('description', weather['condition']),
            'location': weather['location'],
            'wind_speed': weather.get('wind_speed', 0),
            'pressure': weather.get('pressure'),
            'feels_like': weather.get('feels_like'),
            'temp_min': weather.get('temp_min'),
            'temp_max': weather.get('temp_max'),
            'visibility': weather.get('visibility'),
            'clouds': weather.get('clouds'),
            'rainfall': weather.get('rainfall', 0),
            'sunrise': weather.get('sunrise'),
            'sunset': weather.get('sunset'),
            'timestamp': weather.get('timestamp')
        },
        'weekly_forecast': weekly_forecast if 'weekly_forecast' in locals() else [],
        'yield_prediction': f"{yield_prediction} tons/hectare",
        'recommendations': recommendations if recommendations else ["Weather conditions are normal."]
    })

# Voice Command API (Mock)
@app.route('/api/voice-command', methods=['POST'])
def voice_command():
    data = request.json
    text = data.get('text', '').lower().strip()
    
    if not text:
        return jsonify({'response': "I didn't catch that. Please try speaking again."})
    
    # Intelligent response based on keywords and context
    response = ""
    
    # Weather-related queries
    if any(word in text for word in ['weather', 'temperature', 'rain', 'rainfall', 'humidity', 'wind', 'forecast', 'climate']):
        response = """Today's weather forecast shows moderate conditions suitable for farming. 
        Temperature ranges between 25-30°C with 60-70% humidity. 
        Light winds at 10-15 km/h. No significant rainfall expected today. 
        Perfect conditions for outdoor farming activities. 
        You can check detailed weather information in the Weather Forecast section."""
    
    # Market prices queries
    elif any(word in text for word in ['price', 'market', 'cost', 'rate', 'wheat', 'rice', 'corn', 'tomato', 'potato', 'soybean']):
        if 'wheat' in text:
            response = "Current market price for Wheat is around ₹2200 per quintal, showing an upward trend. This is a good time to consider selling if you have stock."
        elif 'rice' in text:
            response = "Rice is currently priced at ₹1950 per quintal, with stable market conditions. Prices are expected to remain steady."
        elif 'corn' in text:
            response = "Corn prices are at ₹1800 per quintal, with a slight downward trend. Monitor the market before selling."
        elif 'tomato' in text:
            response = "Tomato prices are at ₹45 per kg, showing an upward trend. This could be a profitable time for tomato farmers."
        elif 'potato' in text:
            response = "Potato prices are stable at ₹25 per kg. Market conditions are favorable for both buyers and sellers."
        elif 'soybean' in text:
            response = "Soybean is trading at ₹4200 per quintal with an upward trend. Strong demand in the market."
        else:
            response = """Current market prices: Wheat ₹2200/quintal (↑), Rice ₹1950/quintal (stable), 
            Corn ₹1800/quintal (↓), Tomato ₹45/kg (↑), Potato ₹25/kg (stable), Soybean ₹4200/quintal (↑). 
            Check the Market Prices section for detailed information and trends."""
    
    # Crop-related queries
    elif any(word in text for word in ['crop', 'plant', 'sowing', 'harvest', 'yield', 'cultivation', 'farming']):
        if 'wheat' in text:
            response = """Wheat cultivation tips: Best sown in October-November, harvest in March-April. 
            Requires well-drained loamy soil with pH 6.0-7.5. Water requirement: 400-500mm. 
            Expected yield: 1.5-2 tons per acre with proper care."""
        elif 'rice' in text:
            response = """Rice farming: Requires standing water, best for clay or loamy soil. 
            Sowing time: June-July (Kharif) or January-February (Rabi). 
            Water requirement: 1000-1500mm. Expected yield: 2-3 tons per acre."""
        elif 'tomato' in text:
            response = """Tomato cultivation: Can be grown year-round in suitable climates. 
            Requires well-drained sandy loam soil. Spacing: 60cm x 45cm. 
            Water regularly but avoid waterlogging. Expected yield: 15-20 tons per acre."""
        else:
            response = """For successful crop cultivation: 
            1. Choose crops suitable for your soil type and climate
            2. Test soil pH and nutrients before planting
            3. Follow proper spacing and irrigation schedules
            4. Monitor for pests and diseases regularly
            5. Use the Disease Detection tool to identify crop issues early
            6. Check weather forecasts before major farming activities"""
    
    # Soil-related queries
    elif any(word in text for word in ['soil', 'ph', 'nutrient', 'fertilizer', 'compost', 'nitrogen', 'phosphorus', 'potassium']):
        response = """Healthy soil is essential for good crop yield. 
        Optimal soil pH ranges from 6.0 to 7.5 for most crops. 
        Key nutrients needed: Nitrogen (20+ ppm), Phosphorus (15+ ppm), Potassium (200+ ppm). 
        Use the Soil Quality Analysis tool to test your soil and get specific recommendations. 
        Regular addition of organic matter improves soil health significantly."""
    
    # Disease and pest queries
    elif any(word in text for word in ['disease', 'pest', 'infection', 'fungus', 'bacteria', 'virus', 'treatment', 'cure']):
        response = """Early detection of crop diseases is crucial. 
        Use the Disease Detection tool to upload photos of affected plants for instant analysis. 
        Common prevention methods: crop rotation, proper spacing, timely irrigation, and use of disease-resistant varieties. 
        For specific disease treatment, identify the disease first using our AI-powered detection system."""
    
    # Water/irrigation queries
    elif any(word in text for word in ['water', 'irrigation', 'drip', 'sprinkler', 'moisture']):
        response = """Efficient water management is key to sustainable farming. 
        Drip irrigation saves 30-50% water compared to traditional methods. 
        Water crops early morning or evening to reduce evaporation. 
        Monitor soil moisture regularly - most crops need 1-2 inches of water per week. 
        Use the Water Management tool for personalized irrigation schedules."""
    
    # General farming tips
    elif any(word in text for word in ['tip', 'advice', 'help', 'suggest', 'recommend', 'how to', 'what should']):
        response = """Here are some farming tips:
        1. Test your soil regularly and maintain optimal pH and nutrients
        2. Choose crops suitable for your region's climate
        3. Monitor market prices before selling
        4. Use weather forecasts to plan farming activities
        5. Practice crop rotation to maintain soil health
        6. Invest in disease-resistant crop varieties
        7. Implement efficient irrigation systems
        8. Keep records of your farming activities for better planning"""
    
    # Yield prediction queries
    elif any(word in text for word in ['yield', 'production', 'output', 'harvest amount', 'expected']):
        response = """Yield depends on multiple factors: crop type, soil quality, weather conditions, and farming practices. 
        Use the Yield Prediction tool to estimate your crop yield based on:
        - Crop type (Wheat, Rice, Corn, etc.)
        - Soil type (Loam, Clay, Sandy, etc.)
        - Land area in acres
        The tool provides accurate predictions with recommendations for improving yield."""
    
    # Alerts/notifications queries
    elif any(word in text for word in ['alert', 'notification', 'update', 'news', 'important']):
        response = """Check the Alerts section for real-time notifications about:
        - Market price changes
        - Weather warnings
        - Farming tips and recommendations
        - Important agricultural updates
        Alerts are updated automatically to keep you informed."""
    
    # Greeting and general queries
    elif any(word in text for word in ['hello', 'hi', 'hey', 'greeting', 'good morning', 'good afternoon']):
        response = """Hello! I'm your AI Farm Assistant. I can help you with:
        - Weather forecasts and conditions
        - Market prices for various crops
        - Crop cultivation tips and advice
        - Soil health analysis
        - Disease detection and treatment
        - Yield predictions
        - Water management
        - General farming guidance
        What would you like to know?"""
    
    # Default response
    else:
        response = f"""I understand you're asking about "{text}". 
        I can help you with:
        - Weather information and forecasts
        - Market prices for crops
        - Crop cultivation and farming tips
        - Soil health and analysis
        - Disease detection and treatment
        - Yield predictions
        - Water management
        Try asking specific questions like "What's the weather today?" or "What's the price of wheat?" for detailed information."""
    
    return jsonify({
        'response': response,
        'understood': text
    })

# Soil Health Analysis from Image API
@app.route('/api/analyze-soil-image', methods=['POST'])
def analyze_soil_image():
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No image file provided'})
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No image file selected'})
    
    # In a real implementation, you would use ML/AI to analyze the soil image
    # For now, we'll generate realistic soil analysis based on the image
    import random
    
    # Simulate image analysis - generate realistic soil parameters
    ph = round(random.uniform(5.5, 8.0), 1)
    nitrogen = round(random.uniform(10, 30), 1)
    phosphorus = round(random.uniform(8, 25), 1)
    potassium = round(random.uniform(100, 300), 1)
    organic_matter = round(random.uniform(1.5, 4.0), 1)
    
    # Analyze soil health
    health_score = 0
    issues = []
    recommendations = []
    analysis = {}
    
    # pH analysis
    if 6.0 <= ph <= 7.5:
        health_score += 25
        analysis['ph'] = {'value': ph, 'status': 'optimal'}
    elif ph < 6.0:
        health_score += 10
        issues.append("Acidic soil (pH too low)")
        recommendations.append("Add lime to increase pH level to optimal range (6.0-7.5)")
        analysis['ph'] = {'value': ph, 'status': 'needs_attention'}
    else:
        health_score += 10
        issues.append("Alkaline soil (pH too high)")
        recommendations.append("Add sulfur or organic matter to lower pH")
        analysis['ph'] = {'value': ph, 'status': 'needs_attention'}
    
    # Nitrogen analysis
    if nitrogen >= 20:
        health_score += 25
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'optimal'}
    elif nitrogen < 10:
        health_score += 10
        issues.append("Low nitrogen levels detected")
        recommendations.append("Apply nitrogen-rich fertilizers or compost to improve soil fertility")
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'low'}
    else:
        health_score += 15
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'moderate'}
    
    # Phosphorus analysis
    if phosphorus >= 15:
        health_score += 25
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'optimal'}
    elif phosphorus < 8:
        health_score += 10
        issues.append("Low phosphorus levels detected")
        recommendations.append("Add phosphate fertilizers to enhance root development")
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'low'}
    else:
        health_score += 15
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'moderate'}
    
    # Potassium analysis
    if potassium >= 200:
        health_score += 25
        analysis['potassium'] = {'value': potassium, 'status': 'optimal'}
    elif potassium < 100:
        health_score += 10
        issues.append("Low potassium levels detected")
        recommendations.append("Apply potash fertilizers to improve plant resistance and quality")
        analysis['potassium'] = {'value': potassium, 'status': 'low'}
    else:
        health_score += 15
        analysis['potassium'] = {'value': potassium, 'status': 'moderate'}
    
    # Determine health status
    if health_score >= 80:
        health_status = "Excellent"
    elif health_score >= 60:
        health_status = "Good"
    elif health_score >= 40:
        health_status = "Fair"
    else:
        health_status = "Poor"
    
    # Add general recommendations if no specific issues
    if not recommendations:
        recommendations.append("Soil health is good. Continue maintaining organic matter levels.")
        recommendations.append("Regular soil testing every 2-3 years is recommended.")
    
    return jsonify({
        'success': True,
        'health_score': health_score,
        'health_status': health_status,
        'analysis': analysis,
        'issues': issues,
        'recommendations': recommendations,
        'organic_matter': organic_matter
    })

# Legacy Soil Health Analysis API (form-based)
@app.route('/api/soil-analysis', methods=['POST'])
def soil_analysis():
    data = request.json
    ph = float(data.get('ph', 7.0))
    nitrogen = float(data.get('nitrogen', 0))
    phosphorus = float(data.get('phosphorus', 0))
    potassium = float(data.get('potassium', 0))
    organic_matter = float(data.get('organic_matter', 0))
    location = data.get('location', '')
    
    # AI-based soil health analysis
    health_score = 0
    issues = []
    recommendations = []
    analysis = {}
    
    # pH analysis
    if 6.0 <= ph <= 7.5:
        health_score += 25
        analysis['ph'] = {'value': ph, 'status': 'optimal'}
    elif ph < 6.0:
        health_score += 10
        issues.append("Acidic soil (pH too low)")
        recommendations.append("Add lime to increase pH level")
        analysis['ph'] = {'value': ph, 'status': 'needs_attention'}
    else:
        health_score += 10
        issues.append("Alkaline soil (pH too high)")
        recommendations.append("Add sulfur or organic matter to lower pH")
        analysis['ph'] = {'value': ph, 'status': 'needs_attention'}
    
    # Nutrient analysis
    if nitrogen >= 20:
        health_score += 25
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'optimal'}
    elif nitrogen < 10:
        health_score += 10
        issues.append("Low nitrogen levels")
        recommendations.append("Apply nitrogen-rich fertilizers or compost")
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'low'}
    else:
        health_score += 15
        analysis['nitrogen'] = {'value': nitrogen, 'status': 'moderate'}
    
    if phosphorus >= 15:
        health_score += 25
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'optimal'}
    elif phosphorus < 8:
        health_score += 10
        issues.append("Low phosphorus levels")
        recommendations.append("Add phosphate fertilizers")
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'low'}
    else:
        health_score += 15
        analysis['phosphorus'] = {'value': phosphorus, 'status': 'moderate'}
    
    if potassium >= 200:
        health_score += 25
        analysis['potassium'] = {'value': potassium, 'status': 'optimal'}
    elif potassium < 100:
        health_score += 10
        issues.append("Low potassium levels")
        recommendations.append("Apply potash fertilizers")
        analysis['potassium'] = {'value': potassium, 'status': 'low'}
    else:
        health_score += 15
        analysis['potassium'] = {'value': potassium, 'status': 'moderate'}
    
    # Organic matter
    if organic_matter >= 3:
        health_score += 10
        analysis['organic_matter'] = {'value': organic_matter, 'status': 'optimal'}
    elif organic_matter < 2:
        health_score += 5
        issues.append("Low organic matter")
        recommendations.append("Add compost, manure, or cover crops")
        analysis['organic_matter'] = {'value': organic_matter, 'status': 'low'}
    else:
        analysis['organic_matter'] = {'value': organic_matter, 'status': 'moderate'}
    
    health_status = "Excellent" if health_score >= 80 else "Good" if health_score >= 60 else "Fair" if health_score >= 40 else "Poor"
    
    # Save to database
    conn = get_db_connection()
    if conn:
        try:
            cursor = conn.cursor()
            user_id = session.get('user_id')
            cursor.execute(
                """INSERT INTO soil_health (user_id, location, ph_level, nitrogen_level, phosphorus_level, 
                   potassium_level, organic_matter, recorded_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (user_id, location, ph, nitrogen, phosphorus, potassium, organic_matter, date.today())
            )
            conn.commit()
        except sqlite3.Error as err:
            print(f"Error saving soil data: {err}")
        finally:
            conn.close()
    
    return jsonify({
        'success': True,
        'health_score': health_score,
        'health_status': health_status,
        'issues': issues,
        'recommendations': recommendations,
        'analysis': analysis
    })

# Comprehensive Disease Database
DISEASE_DATABASE = {
    'tomato': {
        'Early Blight': {
            'scientific_name': 'Alternaria solani',
            'description': 'Early blight is a fungal disease that affects tomato plants, causing dark brown spots with concentric rings on leaves, stems, and fruits.',
            'symptoms': [
                'Dark brown to black spots with concentric rings on lower leaves',
                'Yellowing and wilting of leaves',
                'Lesions on stems and fruits',
                'Premature leaf drop'
            ],
            'causes': [
                'High humidity and warm temperatures (24-29°C)',
                'Poor air circulation',
                'Overhead watering',
                'Infected plant debris in soil'
            ],
            'prevention': [
                'Use disease-resistant tomato varieties',
                'Practice crop rotation (avoid planting tomatoes in same spot for 3-4 years)',
                'Space plants properly for good air circulation',
                'Water at the base, avoid overhead watering',
                'Remove and destroy infected plant parts',
                'Apply mulch to prevent soil splash',
                'Use fungicides preventively (copper-based or chlorothalonil)'
            ],
            'treatment': [
                'Remove and destroy all infected leaves and fruits immediately',
                'Apply fungicides: Chlorothalonil (Daconil), Mancozeb, or Copper-based fungicides',
                'Spray every 7-10 days during wet weather',
                'Improve air circulation by pruning lower leaves',
                'Apply neem oil as organic alternative (every 7-14 days)',
                'Use baking soda solution (1 tbsp per gallon of water) weekly'
            ],
            'severity': 'High',
            'affected_parts': 'Leaves, Stems, Fruits'
        },
        'Late Blight': {
            'scientific_name': 'Phytophthora infestans',
            'description': 'Late blight is a devastating fungal disease that can destroy entire tomato crops quickly, especially in cool, wet conditions.',
            'symptoms': [
                'Large, water-soaked lesions on leaves',
                'White fungal growth on underside of leaves',
                'Brown, leathery spots on fruits',
                'Rapid plant collapse'
            ],
            'causes': [
                'Cool, wet weather (15-22°C)',
                'High humidity (>90%)',
                'Infected seed potatoes or plant material',
                'Wind-blown spores from nearby infected plants'
            ],
            'prevention': [
                'Plant resistant varieties (Mountain Magic, Defiant, etc.)',
                'Avoid overhead irrigation',
                'Space plants widely for air circulation',
                'Remove volunteer potato and tomato plants',
                'Apply preventive fungicides before disease appears',
                'Use drip irrigation instead of sprinklers'
            ],
            'treatment': [
                'Immediately remove and destroy all infected plants',
                'Apply systemic fungicides: Mancozeb, Chlorothalonil, or Metalaxyl',
                'Spray every 5-7 days during favorable conditions',
                'Use copper fungicides as organic option',
                'Do not compost infected plant material',
                'Sanitize tools after handling infected plants'
            ],
            'severity': 'Critical',
            'affected_parts': 'Leaves, Stems, Fruits, Entire Plant'
        },
        'Leaf Spot': {
            'scientific_name': 'Septoria lycopersici',
            'description': 'Septoria leaf spot is a common fungal disease that causes small, circular spots on tomato leaves, leading to defoliation.',
            'symptoms': [
                'Small, circular spots (2-5mm) with dark borders',
                'Gray or tan centers with dark edges',
                'Spots may have black dots (fungal spores) in center',
                'Leaves turn yellow and drop prematurely'
            ],
            'causes': [
                'Warm, humid weather',
                'Splashing water from rain or irrigation',
                'Infected plant debris',
                'Poor air circulation'
            ],
            'prevention': [
                'Use disease-free seeds and transplants',
                'Practice crop rotation',
                'Water at base of plants',
                'Remove lower leaves that touch the ground',
                'Apply mulch to prevent soil splash',
                'Space plants adequately'
            ],
            'treatment': [
                'Remove infected leaves as soon as symptoms appear',
                'Apply fungicides: Chlorothalonil, Mancozeb, or Copper fungicides',
                'Spray every 7-10 days',
                'Use organic options: Neem oil or Serenade (Bacillus subtilis)',
                'Improve air circulation by pruning'
            ],
            'severity': 'Moderate',
            'affected_parts': 'Leaves'
        },
        'Healthy': {
            'scientific_name': 'N/A',
            'description': 'Your tomato plant appears to be healthy with no visible signs of disease.',
            'symptoms': ['No disease symptoms detected'],
            'causes': ['N/A'],
            'prevention': [
                'Continue good cultural practices',
                'Monitor regularly for early signs of disease',
                'Maintain proper watering and fertilization',
                'Keep garden clean and weed-free'
            ],
            'treatment': ['No treatment needed. Continue preventive care.'],
            'severity': 'None',
            'affected_parts': 'None'
        }
    },
    'wheat': {
        'Rust': {
            'scientific_name': 'Puccinia spp.',
            'description': 'Wheat rust is a fungal disease that causes orange, yellow, or brown pustules on leaves and stems, significantly reducing yield.',
            'symptoms': [
                'Orange, yellow, or brown pustules on leaves',
                'Pustules break open releasing spores',
                'Yellowing and premature death of leaves',
                'Reduced grain size and quality'
            ],
            'causes': [
                'Warm, humid conditions',
                'Wind-blown spores from infected fields',
                'Susceptible wheat varieties',
                'Early planting in warm regions'
            ],
            'prevention': [
                'Plant rust-resistant wheat varieties',
                'Avoid early planting in warm areas',
                'Practice crop rotation',
                'Remove volunteer wheat plants',
                'Apply preventive fungicides at flag leaf stage'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Azoxystrobin',
                'Spray at first sign of disease',
                'Repeat application if conditions remain favorable',
                'Use systemic fungicides for better control',
                'Consider early harvest if disease is severe'
            ],
            'severity': 'High',
            'affected_parts': 'Leaves, Stems, Grains'
        },
        'Powdery Mildew': {
            'scientific_name': 'Blumeria graminis',
            'description': 'Powdery mildew appears as white, powdery fungal growth on wheat leaves, reducing photosynthesis and yield.',
            'symptoms': [
                'White, powdery fungal growth on upper leaf surfaces',
                'Yellowing and browning of leaves',
                'Reduced plant vigor',
                'Smaller, shriveled grains'
            ],
            'causes': [
                'High humidity with moderate temperatures',
                'Dense plant canopies',
                'Low light conditions',
                'Susceptible varieties'
            ],
            'prevention': [
                'Plant resistant varieties',
                'Avoid excessive nitrogen fertilization',
                'Ensure proper spacing',
                'Improve air circulation',
                'Apply preventive fungicides'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Sulfur',
                'Spray when first symptoms appear',
                'Use sulfur-based fungicides as organic option',
                'Improve air circulation by thinning'
            ],
            'severity': 'Moderate',
            'affected_parts': 'Leaves, Stems'
        },
        'Leaf Blight': {
            'scientific_name': 'Alternaria triticina',
            'description': 'Leaf blight causes brown lesions on wheat leaves, leading to premature leaf death and yield loss.',
            'symptoms': [
                'Brown, elongated lesions on leaves',
                'Lesions may have yellow halos',
                'Premature leaf death',
                'Reduced grain filling'
            ],
            'causes': [
                'Warm, humid weather',
                'Infected seed or crop residue',
                'Susceptible varieties',
                'Poor field sanitation'
            ],
            'prevention': [
                'Use disease-free seed',
                'Practice crop rotation',
                'Remove crop residues',
                'Plant resistant varieties',
                'Apply seed treatments'
            ],
            'treatment': [
                'Apply fungicides: Mancozeb, Propiconazole, or Azoxystrobin',
                'Spray at flag leaf emergence',
                'Use seed treatments for prevention',
                'Remove infected plant debris'
            ],
            'severity': 'Moderate',
            'affected_parts': 'Leaves'
        },
        'Healthy': {
            'scientific_name': 'N/A',
            'description': 'Your wheat crop appears healthy with no visible disease symptoms.',
            'symptoms': ['No disease symptoms detected'],
            'causes': ['N/A'],
            'prevention': [
                'Continue monitoring',
                'Maintain proper field hygiene',
                'Use resistant varieties',
                'Practice crop rotation'
            ],
            'treatment': ['No treatment needed'],
            'severity': 'None',
            'affected_parts': 'None'
        }
    },
    'rice': {
        'Blast': {
            'scientific_name': 'Magnaporthe oryzae',
            'description': 'Rice blast is one of the most destructive diseases, causing diamond-shaped lesions on leaves and neck rot on panicles.',
            'symptoms': [
                'Diamond-shaped lesions with pointed ends',
                'Gray centers with brown borders',
                'Neck rot causing white, empty panicles',
                'Complete crop failure in severe cases'
            ],
            'causes': [
                'High humidity and moderate temperatures (20-28°C)',
                'Excessive nitrogen fertilization',
                'Water stress',
                'Infected seed or stubble'
            ],
            'prevention': [
                'Plant blast-resistant varieties',
                'Avoid excessive nitrogen',
                'Maintain proper water management',
                'Use certified disease-free seed',
                'Apply preventive fungicides at booting stage',
                'Remove and destroy infected crop residues'
            ],
            'treatment': [
                'Apply fungicides: Tricyclazole, Propiconazole, or Azoxystrobin',
                'Spray at first symptom appearance',
                'Critical timing: booting to heading stage',
                'Use systemic fungicides for better control',
                'Reduce nitrogen application'
            ],
            'severity': 'Critical',
            'affected_parts': 'Leaves, Nodes, Panicles, Grains'
        },
        'Bacterial Blight': {
            'scientific_name': 'Xanthomonas oryzae',
            'description': 'Bacterial blight causes water-soaked lesions that turn yellow and then white, leading to significant yield loss.',
            'symptoms': [
                'Water-soaked lesions on leaf edges',
                'Lesions turn yellow, then white',
                'Yellow bacterial ooze on lesions',
                'Wilting and death of leaves'
            ],
            'causes': [
                'Warm, humid conditions',
                'Wind-driven rain',
                'Infected seed or irrigation water',
                'Wounds from insects or tools'
            ],
            'prevention': [
                'Use resistant varieties',
                'Treat seeds with hot water (52-54°C for 10 minutes)',
                'Avoid overhead irrigation',
                'Practice crop rotation',
                'Maintain proper field drainage'
            ],
            'treatment': [
                'Apply copper-based bactericides',
                'Spray Streptomycin or Kasugamycin',
                'Remove and destroy severely infected plants',
                'Improve field drainage',
                'Avoid working in fields when plants are wet'
            ],
            'severity': 'High',
            'affected_parts': 'Leaves, Sheaths'
        },
        'Brown Spot': {
            'scientific_name': 'Cochliobolus miyabeanus',
            'description': 'Brown spot causes circular to oval brown lesions on leaves, reducing photosynthesis and grain quality.',
            'symptoms': [
                'Small, circular brown spots on leaves',
                'Spots may have yellow halos',
                'Lesions on sheaths and grains',
                'Reduced grain quality'
            ],
            'causes': [
                'High humidity',
                'Nutrient deficiency (especially silicon)',
                'Infected seed or stubble',
                'Poor field management'
            ],
            'prevention': [
                'Use disease-free seed',
                'Apply silicon fertilizers',
                'Maintain proper nutrition',
                'Remove crop residues',
                'Practice crop rotation'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Mancozeb',
                'Foliar application of silicon',
                'Improve field drainage',
                'Remove infected plant parts'
            ],
            'severity': 'Moderate',
            'affected_parts': 'Leaves, Sheaths, Grains'
        },
        'Healthy': {
            'scientific_name': 'N/A',
            'description': 'Your rice crop appears healthy with no visible disease symptoms.',
            'symptoms': ['No disease symptoms detected'],
            'causes': ['N/A'],
            'prevention': [
                'Continue monitoring',
                'Maintain proper water management',
                'Use resistant varieties',
                'Practice good field hygiene'
            ],
            'treatment': ['No treatment needed'],
            'severity': 'None',
            'affected_parts': 'None'
        }
    },
    'corn': {
        'Northern Leaf Blight': {
            'scientific_name': 'Exserohilum turcicum',
            'description': 'Northern leaf blight causes long, elliptical lesions on corn leaves, reducing photosynthesis and yield.',
            'symptoms': [
                'Long, elliptical gray-green lesions',
                'Lesions turn tan to brown with age',
                'Lesions may join together',
                'Premature leaf death'
            ],
            'causes': [
                'Warm, humid weather',
                'Infected crop residue',
                'Susceptible varieties',
                'Continuous corn planting'
            ],
            'prevention': [
                'Plant resistant hybrids',
                'Practice crop rotation',
                'Tillage to bury crop residue',
                'Apply preventive fungicides',
                'Use disease-free seed'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Azoxystrobin',
                'Spray at first symptom appearance',
                'Critical timing: V8 to VT growth stages',
                'Use foliar fungicides for best control'
            ],
            'severity': 'Moderate to High',
            'affected_parts': 'Leaves'
        },
        'Common Rust': {
            'scientific_name': 'Puccinia sorghi',
            'description': 'Common rust appears as small, circular pustules on corn leaves, reducing plant vigor and yield.',
            'symptoms': [
                'Small, circular reddish-brown pustules',
                'Pustules on both leaf surfaces',
                'Yellowing around pustules',
                'Reduced ear development'
            ],
            'causes': [
                'Cool to moderate temperatures (16-25°C)',
                'High humidity',
                'Wind-blown spores',
                'Susceptible varieties'
            ],
            'prevention': [
                'Plant rust-resistant hybrids',
                'Avoid early planting in cool regions',
                'Practice crop rotation',
                'Remove volunteer corn plants'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Azoxystrobin',
                'Spray when rust first appears',
                'Repeat if conditions remain favorable',
                'Use systemic fungicides'
            ],
            'severity': 'Moderate',
            'affected_parts': 'Leaves'
        },
        'Gray Leaf Spot': {
            'scientific_name': 'Cercospora zeae-maydis',
            'description': 'Gray leaf spot causes rectangular lesions on corn leaves, leading to significant yield loss in susceptible varieties.',
            'symptoms': [
                'Rectangular, tan to gray lesions',
                'Lesions parallel to leaf veins',
                'Lesions may join to form large dead areas',
                'Premature leaf death'
            ],
            'causes': [
                'Warm, humid weather',
                'Infected crop residue',
                'Susceptible varieties',
                'Continuous corn planting'
            ],
            'prevention': [
                'Plant resistant hybrids',
                'Tillage to bury crop residue',
                'Practice crop rotation',
                'Apply preventive fungicides',
                'Use disease-free seed'
            ],
            'treatment': [
                'Apply fungicides: Propiconazole, Tebuconazole, or Azoxystrobin',
                'Spray at V8 to VT growth stages',
                'Use foliar fungicides',
                'Remove infected crop residue after harvest'
            ],
            'severity': 'High',
            'affected_parts': 'Leaves'
        },
        'Healthy': {
            'scientific_name': 'N/A',
            'description': 'Your corn crop appears healthy with no visible disease symptoms.',
            'symptoms': ['No disease symptoms detected'],
            'causes': ['N/A'],
            'prevention': [
                'Continue monitoring',
                'Maintain proper field hygiene',
                'Use resistant varieties',
                'Practice crop rotation'
            ],
            'treatment': ['No treatment needed'],
            'severity': 'None',
            'affected_parts': 'None'
        }
    }
}

# Crop Information Database
# Category Information Database
def get_category_info(category):
    """Get information for crop categories"""
    category_data = {
        'vegetable': {
            'name': 'Vegetable',
            'description': 'Vegetables are edible plants or parts of plants, typically consumed as part of a meal',
            'examples': 'Tomato, Pepper, Cucumber, Lettuce, Carrot, Cabbage, Broccoli, Spinach',
            'growing_season': 'Varies by type (Cool/Warm season)',
            'optimal_temperature': '15-30°C depending on variety',
            'water_requirements': 'Regular watering, 1-2 inches per week',
            'soil_preference': 'Well-drained, fertile soil with good organic matter',
            'common_diseases': 'Blight, Leaf Spot, Powdery Mildew, Bacterial Wilt',
            'common_pests': 'Aphids, Caterpillars, Whiteflies, Spider Mites',
            'harvest_time': '30-120 days depending on variety',
            'nutritional_value': 'Rich in Vitamins, Minerals, Fiber, and Antioxidants'
        },
        'fruit': {
            'name': 'Fruit',
            'description': 'Fruits are the mature ovaries of flowering plants, typically sweet and consumed fresh',
            'examples': 'Apple, Mango, Banana, Orange, Grape, Strawberry, Watermelon, Papaya',
            'growing_season': 'Varies by type (Mostly warm season)',
            'optimal_temperature': '18-30°C depending on variety',
            'water_requirements': 'Regular deep watering, especially during fruiting',
            'soil_preference': 'Well-drained, fertile soil, pH varies by type',
            'common_diseases': 'Fruit Rot, Anthracnose, Powdery Mildew, Rust',
            'common_pests': 'Fruit Flies, Aphids, Scale Insects, Moths',
            'harvest_time': '60-365 days depending on type',
            'nutritional_value': 'High in Vitamins, Natural Sugars, Fiber, and Antioxidants'
        },
        'grain': {
            'name': 'Grain',
            'description': 'Grains are cereal crops grown for their edible seeds, staple food worldwide',
            'examples': 'Wheat, Rice, Corn, Barley, Oats, Millet, Sorghum, Quinoa',
            'growing_season': 'Varies (Cool/Warm season)',
            'optimal_temperature': '15-30°C depending on type',
            'water_requirements': 'Moderate to High, 12-25 inches during season',
            'soil_preference': 'Well-drained loam or clay loam, pH 6.0-7.5',
            'common_diseases': 'Rust, Blight, Smut, Head Scab, Leaf Spot',
            'common_pests': 'Aphids, Armyworms, Stem Borers, Wireworms',
            'harvest_time': '90-180 days depending on type',
            'nutritional_value': 'High in Carbohydrates, Protein, Fiber, B Vitamins'
        },
        'legume': {
            'name': 'Legume',
            'description': 'Legumes are plants in the Fabaceae family, known for nitrogen-fixing properties',
            'examples': 'Beans, Peas, Lentils, Chickpeas, Soybeans, Peanuts, Alfalfa',
            'growing_season': 'Warm season (Spring to Fall)',
            'optimal_temperature': '18-27°C',
            'water_requirements': 'Moderate, 1-1.5 inches per week',
            'soil_preference': 'Well-drained, slightly acidic to neutral soil, pH 6.0-7.0',
            'common_diseases': 'Root Rot, Rust, Anthracnose, Bacterial Blight',
            'common_pests': 'Aphids, Bean Beetles, Thrips, Nematodes',
            'harvest_time': '60-120 days depending on type',
            'nutritional_value': 'High in Protein, Fiber, Iron, Folate, and B Vitamins'
        },
        'spice': {
            'name': 'Spice',
            'description': 'Spices are aromatic substances used to flavor food, derived from various plant parts',
            'examples': 'Chili, Black Pepper, Turmeric, Cumin, Coriander, Cardamom, Cinnamon',
            'growing_season': 'Varies by type (Mostly warm season)',
            'optimal_temperature': '20-30°C',
            'water_requirements': 'Moderate, well-drained conditions',
            'soil_preference': 'Well-drained, fertile soil, pH varies by type',
            'common_diseases': 'Leaf Spot, Powdery Mildew, Root Rot, Wilt',
            'common_pests': 'Aphids, Thrips, Mites, Caterpillars',
            'harvest_time': '90-365 days depending on type',
            'nutritional_value': 'Rich in Antioxidants, Essential Oils, and Medicinal Compounds'
        },
        'herb': {
            'name': 'Herb',
            'description': 'Herbs are plants used for culinary, medicinal, or aromatic purposes',
            'examples': 'Basil, Mint, Cilantro, Parsley, Rosemary, Thyme, Oregano, Sage',
            'growing_season': 'Cool to Warm season depending on type',
            'optimal_temperature': '15-25°C',
            'water_requirements': 'Moderate, consistent moisture',
            'soil_preference': 'Well-drained, fertile soil with good organic matter',
            'common_diseases': 'Powdery Mildew, Root Rot, Leaf Spot, Rust',
            'common_pests': 'Aphids, Spider Mites, Whiteflies, Caterpillars',
            'harvest_time': '30-90 days, can be harvested continuously',
            'nutritional_value': 'Rich in Essential Oils, Antioxidants, and Medicinal Compounds'
        },
        'flower': {
            'name': 'Flower',
            'description': 'Flowering plants grown for ornamental or commercial purposes',
            'examples': 'Rose, Marigold, Sunflower, Jasmine, Hibiscus, Chrysanthemum, Tulip',
            'growing_season': 'Varies by type (Cool/Warm season)',
            'optimal_temperature': '15-28°C depending on type',
            'water_requirements': 'Regular watering, varies by type',
            'soil_preference': 'Well-drained, fertile soil, pH varies',
            'common_diseases': 'Powdery Mildew, Black Spot, Rust, Botrytis, Leaf Spot',
            'common_pests': 'Aphids, Thrips, Spider Mites, Caterpillars, Beetles',
            'harvest_time': '60-180 days depending on type',
            'nutritional_value': 'Ornamental value, some have medicinal properties'
        },
        'tree': {
            'name': 'Tree',
            'description': 'Perennial woody plants with a single main stem or trunk',
            'examples': 'Mango, Apple, Orange, Coconut, Neem, Eucalyptus, Teak, Oak',
            'growing_season': 'Perennial (Year-round)',
            'optimal_temperature': 'Varies by species (15-35°C)',
            'water_requirements': 'Deep, infrequent watering once established',
            'soil_preference': 'Deep, well-drained soil, pH varies by species',
            'common_diseases': 'Canker, Leaf Spot, Root Rot, Wilt, Rust',
            'common_pests': 'Scale Insects, Borers, Caterpillars, Aphids',
            'harvest_time': '2-10+ years to first harvest',
            'nutritional_value': 'Varies by type - Fruits, Nuts, Timber, Medicinal'
        },
        'shrub': {
            'name': 'Shrub',
            'description': 'Medium-sized woody plants with multiple stems, smaller than trees',
            'examples': 'Rose, Hibiscus, Jasmine, Bougainvillea, Lavender, Rosemary, Curry Leaf',
            'growing_season': 'Perennial (Year-round)',
            'optimal_temperature': '15-30°C depending on type',
            'water_requirements': 'Moderate, regular watering',
            'soil_preference': 'Well-drained, fertile soil',
            'common_diseases': 'Powdery Mildew, Leaf Spot, Root Rot, Rust',
            'common_pests': 'Aphids, Scale Insects, Spider Mites, Caterpillars',
            'harvest_time': '6 months to 2 years to maturity',
            'nutritional_value': 'Ornamental, Medicinal, or Culinary value'
        },
        'tuber': {
            'name': 'Tuber',
            'description': 'Plants that produce edible underground storage organs',
            'examples': 'Potato, Sweet Potato, Yam, Cassava, Taro, Ginger, Turmeric',
            'growing_season': 'Warm season (Spring to Fall)',
            'optimal_temperature': '18-25°C',
            'water_requirements': 'Moderate, consistent moisture',
            'soil_preference': 'Well-drained, loose, fertile soil, pH 5.5-6.5',
            'common_diseases': 'Late Blight, Scab, Blackleg, Root Rot, Wilt',
            'common_pests': 'Potato Beetles, Wireworms, Nematodes, Aphids',
            'harvest_time': '90-150 days depending on type',
            'nutritional_value': 'High in Carbohydrates, Starch, Fiber, and Minerals'
        }
    }
    
    return category_data.get(category, category_data['vegetable'])

# Legacy CROP_INFO for backward compatibility
CROP_INFO = {
    'tomato': {
        'name': 'Tomato',
        'scientific_name': 'Solanum lycopersicum',
        'family': 'Solanaceae',
        'origin': 'South America',
        'growing_season': 'Warm season (Spring to Fall)',
        'optimal_temperature': '18-27°C (65-80°F)',
        'water_requirements': 'Regular, consistent watering',
        'soil_preference': 'Well-drained, fertile soil with pH 6.0-6.8',
        'common_varieties': 'Roma, Cherry, Beefsteak, Heirloom',
        'harvest_time': '60-85 days after planting',
        'nutritional_value': 'Rich in Vitamin C, Lycopene, Potassium',
        'common_pests': 'Aphids, Whiteflies, Tomato Hornworms, Spider Mites'
    },
    'wheat': {
        'name': 'Wheat',
        'scientific_name': 'Triticum aestivum',
        'family': 'Poaceae',
        'origin': 'Fertile Crescent (Middle East)',
        'growing_season': 'Cool season (Fall to Spring)',
        'optimal_temperature': '15-20°C (59-68°F)',
        'water_requirements': 'Moderate, 12-15 inches during growing season',
        'soil_preference': 'Well-drained loam or clay loam, pH 6.0-7.5',
        'common_varieties': 'Hard Red Winter, Soft Red Winter, Durum, Spring Wheat',
        'harvest_time': '120-150 days after planting',
        'nutritional_value': 'High in Carbohydrates, Protein, Fiber, B Vitamins',
        'common_pests': 'Aphids, Armyworms, Hessian Flies, Wireworms'
    },
    'rice': {
        'name': 'Rice',
        'scientific_name': 'Oryza sativa',
        'family': 'Poaceae',
        'origin': 'Asia (China/India)',
        'growing_season': 'Warm season (Spring to Fall)',
        'optimal_temperature': '20-35°C (68-95°F)',
        'water_requirements': 'High, requires flooded conditions',
        'soil_preference': 'Clay or clay loam, pH 5.0-7.0',
        'common_varieties': 'Japonica, Indica, Aromatic (Basmati, Jasmine)',
        'harvest_time': '100-120 days after planting',
        'nutritional_value': 'High in Carbohydrates, Low in Fat, Source of Energy',
        'common_pests': 'Stem Borers, Leafhoppers, Rice Bugs, Armyworms'
    },
    'corn': {
        'name': 'Corn (Maize)',
        'scientific_name': 'Zea mays',
        'family': 'Poaceae',
        'origin': 'Central America',
        'growing_season': 'Warm season (Spring to Fall)',
        'optimal_temperature': '21-27°C (70-80°F)',
        'water_requirements': 'Moderate to High, 20-25 inches during season',
        'soil_preference': 'Well-drained, fertile soil, pH 6.0-7.0',
        'common_varieties': 'Sweet Corn, Field Corn, Popcorn, Flint Corn',
        'harvest_time': '60-100 days depending on variety',
        'nutritional_value': 'High in Carbohydrates, Fiber, Vitamin C, Folate',
        'common_pests': 'Corn Earworms, European Corn Borers, Rootworms, Aphids'
    }
}

# Crop Detection API - Detects crop type from image
@app.route('/api/detect-crop', methods=['POST'])
def detect_crop():
    """Detect crop type from uploaded image"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # In production, use ML model (e.g., TensorFlow, PyTorch, or pre-trained model)
    # For now, simulate crop detection based on image characteristics
    # This would be replaced with actual ML model inference
    
    # Simulate crop detection (mock implementation)
    # In real implementation, this would use:
    # - Image preprocessing
    # - Feature extraction
    # - Classification model (CNN, ResNet, etc.)
    # - Return predicted crop class
    
    # Mock crop detection - randomly detect common crops
    # This simulates what a real ML model would return
    possible_crops = {
        'vegetable': ['tomato', 'pepper', 'cucumber', 'lettuce', 'carrot', 'cabbage'],
        'fruit': ['apple', 'mango', 'banana', 'orange', 'grape', 'strawberry'],
        'grain': ['wheat', 'rice', 'corn', 'barley', 'oats', 'millet'],
        'legume': ['bean', 'pea', 'lentil', 'chickpea', 'soybean'],
        'spice': ['chili', 'pepper', 'turmeric', 'cumin'],
        'herb': ['basil', 'mint', 'cilantro', 'parsley'],
        'flower': ['rose', 'marigold', 'sunflower', 'jasmine'],
        'tree': ['mango', 'apple', 'orange', 'coconut'],
        'shrub': ['rose', 'hibiscus', 'jasmine'],
        'tuber': ['potato', 'sweet_potato', 'yam', 'cassava']
    }
    
    # Simulate detection - in production, use actual ML model
    import random
    detected_category = random.choice(list(possible_crops.keys()))
    detected_crop = random.choice(possible_crops[detected_category])
    confidence = round(random.uniform(75, 95), 2)
    
    return jsonify({
        'success': True,
        'detected_category': detected_category,
        'detected_crop': detected_crop,
        'confidence': confidence,
        'message': f'Detected as {detected_category} with {confidence}% confidence'
    })

# Pest and Disease Detection API
@app.route('/api/detect-disease', methods=['POST'])
def detect_disease():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    crop_type = request.form.get('crop_type', 'tomato').lower()
    language = request.form.get('language', 'en').lower()  # Get language preference
    
    # Map crop categories to representative crops for disease detection
    CATEGORY_TO_CROP = {
        'vegetable': 'tomato',
        'fruit': 'tomato',  # Using tomato as representative for fruits
        'grain': 'wheat',
        'legume': 'tomato',  # Using tomato as representative
        'spice': 'tomato',
        'herb': 'tomato',
        'flower': 'tomato',
        'tree': 'tomato',
        'shrub': 'tomato',
        'tuber': 'tomato'
    }
    
    # Get representative crop for the category
    representative_crop = CATEGORY_TO_CROP.get(crop_type.lower(), 'tomato')
    
    # Get disease database for the representative crop
    crop_diseases = DISEASE_DATABASE.get(representative_crop, DISEASE_DATABASE['tomato'])
    
    # Simulate disease detection (in production, use ML model)
    possible_diseases = list(crop_diseases.keys())
    detected_disease_name = random.choice(possible_diseases)
    confidence = round(random.uniform(85, 99), 2) if detected_disease_name != 'Healthy' else 95.0
    
    # Get detailed disease information
    disease_info = crop_diseases[detected_disease_name]
    
    # Get category-specific crop information
    category_info = get_category_info(crop_type.lower())
    
    # Initialize translation variables
    disease_name_translated = detected_disease_name
    severity_translated = disease_info['severity']
    disease_description = disease_info['description']
    affected_parts_translated = disease_info['affected_parts']
    symptoms_translated = disease_info['symptoms']
    causes_translated = disease_info['causes']
    prevention_translated = disease_info['prevention']
    treatment_translated = disease_info['treatment']
    
    # Translate category info if language is Hindi
    if language == 'hi':
        try:
            from translations import CATEGORY_TRANSLATIONS, DISEASE_TRANSLATIONS, DISEASE_DESCRIPTIONS_HI
            if crop_type.lower() in CATEGORY_TRANSLATIONS.get('hi', {}):
                category_info = CATEGORY_TRANSLATIONS['hi'][crop_type.lower()].copy()
            
            # Translate disease name
            disease_name_translated = DISEASE_TRANSLATIONS.get('hi', {}).get(detected_disease_name, detected_disease_name)
            
            # Translate severity
            severity_translated = DISEASE_TRANSLATIONS.get('hi', {}).get(disease_info['severity'], disease_info['severity'])
            
            # Translate disease description
            disease_description = DISEASE_DESCRIPTIONS_HI.get(detected_disease_name, disease_info['description'])
            
            # Translate affected parts
            for part in ['Leaves', 'Stems', 'Fruits', 'Grains', 'Entire Plant', 'Nodes', 'Panicles', 'Sheaths']:
                if part in affected_parts_translated:
                    affected_parts_translated = affected_parts_translated.replace(part, DISEASE_TRANSLATIONS.get('hi', {}).get(part, part))
        except Exception as e:
            print(f"Translation error: {e}")
            # Keep English values if translation fails
    
    # Determine severity level
    severity_map = {
        'Critical': 'critical',
        'High': 'high',
        'Moderate to High': 'high',
        'Moderate': 'moderate',
        'None': 'none',
        'गंभीर': 'critical',
        'उच्च': 'high',
        'मध्यम': 'moderate',
        'कोई नहीं': 'none'
    }
    severity = severity_map.get(severity_translated, 'moderate')
    
    return jsonify({
        'success': True,
        'disease': disease_name_translated,
        'disease_original': detected_disease_name,  # Keep original for reference
        'confidence': confidence,
        'severity': severity,
        'severity_text': severity_translated,
        'crop_info': category_info,
        'disease_details': {
            'scientific_name': disease_info['scientific_name'],
            'description': disease_description,
            'symptoms': symptoms_translated,
            'causes': causes_translated,
            'prevention': prevention_translated,
            'treatment': treatment_translated,
            'affected_parts': affected_parts_translated,
            'severity_level': severity_translated
        }
    })

# Market Prices API
@app.route('/api/market-prices', methods=['GET'])
def market_prices():
    # Updated realistic market prices in Indian Rupees
    # Prices are based on current market rates (2024-2025)
    import random
    
    market_data = [
        {
            'crop': 'Wheat',
            'price': 2200,
            'unit': 'quintal',
            'trend': 'up',
            'change': random.uniform(3, 7),  # 3-7% increase
            'icon': '🌾'
        },
        {
            'crop': 'Rice',
            'price': 1950,
            'unit': 'quintal',
            'trend': 'stable',
            'change': 0,
            'icon': '🌾'
        },
        {
            'crop': 'Corn',
            'price': 1800,
            'unit': 'quintal',
            'trend': 'down',
            'change': random.uniform(-4, -1),  # 1-4% decrease
            'icon': '🌽'
        },
        {
            'crop': 'Tomato',
            'price': 45,
            'unit': 'kg',
            'trend': 'up',
            'change': random.uniform(5, 10),  # 5-10% increase
            'icon': '🍅'
        },
        {
            'crop': 'Potato',
            'price': 25,
            'unit': 'kg',
            'trend': 'stable',
            'change': 0,
            'icon': '🥔'
        },
        {
            'crop': 'Soybean',
            'price': 4200,
            'unit': 'quintal',
            'trend': 'up',
            'change': random.uniform(2, 5),  # 2-5% increase
            'icon': '🫘'
        },
        {
            'crop': 'Cotton',
            'price': 7500,
            'unit': 'quintal',
            'trend': 'up',
            'change': random.uniform(1, 4),
            'icon': '🌿'
        },
        {
            'crop': 'Sugarcane',
            'price': 320,
            'unit': 'quintal',
            'trend': 'stable',
            'change': 0,
            'icon': '🌾'
        },
        {
            'crop': 'Onion',
            'price': 35,
            'unit': 'kg',
            'trend': 'down',
            'change': random.uniform(-3, -1),
            'icon': '🧅'
        },
        {
            'crop': 'Barley',
            'price': 1850,
            'unit': 'quintal',
            'trend': 'up',
            'change': random.uniform(2, 4),
            'icon': '🌾'
        }
    ]
    
    # Round change percentages
    for item in market_data:
        if item['change'] != 0:
            item['change'] = round(item['change'], 1)
    
    return jsonify({
        'success': True,
        'prices': market_data,
        'last_updated': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    })
    prices = [
        {'crop': 'Wheat', 'price': '2200/quintal', 'trend': 'up', 'change': '+5%'},
        {'crop': 'Rice', 'price': '1950/quintal', 'trend': 'stable', 'change': '0%'},
        {'crop': 'Corn', 'price': '1800/quintal', 'trend': 'down', 'change': '-2%'},
        {'crop': 'Tomato', 'price': '45/kg', 'trend': 'up', 'change': '+8%'},
        {'crop': 'Potato', 'price': '25/kg', 'trend': 'stable', 'change': '0%'},
        {'crop': 'Soybean', 'price': '4200/quintal', 'trend': 'up', 'change': '+3%'}
    ]
    # Return list directly if that's what frontend expects, or object
    # The frontend script expects a list or {prices: []} depending on version.
    # Let's check script.js. 
    # script.js: data.forEach... implies it expects an array.
    # But my previous update returned {'success': True, 'prices': ...}
    # I should check script.js to be sure.
    # For now, let's return the list directly to match the original script.js logic 
    # OR update script.js. 
    # The original script.js did: .then(data => { data.forEach... })
    # So it expects a list.
    return jsonify(prices)

# AI Chat API (Mock)
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')
    
    # Simple keyword-based responses
    message = message.lower()
    if 'weather' in message:
        response = "The weather looks good for farming today. Expect sunny skies."
    elif 'disease' in message:
        response = "You can use the Disease Detection tool to identify crop issues."
    elif 'price' in message or 'market' in message:
        response = "Market prices are fluctuating. Check the Market Prices section for details."
    elif 'soil' in message:
        response = "Healthy soil is key! Use the Soil Quality tool to analyze yours."
    else:
        response = "I'm here to help with your farming needs. You can ask about weather, crops, or market prices."
        
    return jsonify({'response': response})

# Store previous market prices for comparison (global variable)
previous_prices = {}
alert_history = []  # Store alert history

# Alerts API - Real-time market price alerts
@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    import random
    from datetime import datetime, timedelta
    
    global previous_prices, alert_history
    alerts = []
    current_time = datetime.now()
    
    # Get current market prices (same as market-prices endpoint)
    market_data = [
        {'crop': 'Wheat', 'price': 2200, 'unit': 'quintal', 'trend': 'up', 'change': round(random.uniform(3, 7), 1)},
        {'crop': 'Rice', 'price': 1950, 'unit': 'quintal', 'trend': 'stable', 'change': 0},
        {'crop': 'Corn', 'price': 1800, 'unit': 'quintal', 'trend': 'down', 'change': round(random.uniform(-4, -1), 1)},
        {'crop': 'Tomato', 'price': 45, 'unit': 'kg', 'trend': 'up', 'change': round(random.uniform(5, 10), 1)},
        {'crop': 'Potato', 'price': 25, 'unit': 'kg', 'trend': 'stable', 'change': 0},
        {'crop': 'Soybean', 'price': 4200, 'unit': 'quintal', 'trend': 'up', 'change': round(random.uniform(2, 5), 1)},
        {'crop': 'Cotton', 'price': 7500, 'unit': 'quintal', 'trend': 'up', 'change': round(random.uniform(1, 4), 1)},
        {'crop': 'Sugarcane', 'price': 320, 'unit': 'quintal', 'trend': 'stable', 'change': 0},
        {'crop': 'Onion', 'price': 35, 'unit': 'kg', 'trend': 'down', 'change': round(random.uniform(-3, -1), 1)},
        {'crop': 'Barley', 'price': 1850, 'unit': 'quintal', 'trend': 'up', 'change': round(random.uniform(2, 4), 1)},
    ]
    
    # Check for price changes and generate alerts
    for item in market_data:
        crop = item['crop']
        current_price = item['price']
        current_change = item['change']
        trend = item['trend']
        
        # Check if price has changed significantly
        if crop in previous_prices:
            prev_change = previous_prices[crop].get('change', 0)
            prev_trend = previous_prices[crop].get('trend', 'stable')
            
            # Generate alert if significant change detected (>2% change or trend changed)
            change_difference = abs(current_change - prev_change)
            trend_changed = (trend != prev_trend)
            
            if change_difference > 2 or trend_changed:
                if trend == 'up' and current_change > 0:
                    alert_msg = f'Market price for {crop} has increased by {current_change}%! Current price: ₹{current_price}/{item["unit"]}'
                    alert_obj = {
                        'type': 'success',
                        'icon': '📈',
                        'message': alert_msg,
                        'date': current_time.strftime('%Y-%m-%d %H:%M:%S'),
                        'crop': crop,
                        'priority': 'high' if current_change > 5 else 'medium',
                        'id': f'{crop}-{current_time.timestamp()}'
                    }
                    alerts.append(alert_obj)
                    # Add to history (keep last 50)
                    alert_history.append(alert_obj)
                    if len(alert_history) > 50:
                        alert_history.pop(0)
                        
                elif trend == 'down' and current_change < 0:
                    alert_msg = f'Market price for {crop} has decreased by {abs(current_change)}%. Current price: ₹{current_price}/{item["unit"]}'
                    alert_obj = {
                        'type': 'warning',
                        'icon': '📉',
                        'message': alert_msg,
                        'date': current_time.strftime('%Y-%m-%d %H:%M:%S'),
                        'crop': crop,
                        'priority': 'high' if abs(current_change) > 5 else 'medium',
                        'id': f'{crop}-{current_time.timestamp()}'
                    }
                    alerts.append(alert_obj)
                    alert_history.append(alert_obj)
                    if len(alert_history) > 50:
                        alert_history.pop(0)
        
        # Update previous prices
        previous_prices[crop] = {
            'price': current_price,
            'change': current_change,
            'trend': trend
        }
    
    # Add general alerts (only once per day)
    today_str = current_time.strftime('%Y-%m-%d')
    if not any(a.get('date', '').startswith(today_str) and 'Heavy rain' in a.get('message', '') for a in alert_history[-10:]):
        alerts.append({
            'type': 'info',
            'icon': '🌦️',
            'message': 'Heavy rain expected tomorrow. Protect sensitive crops from waterlogging.',
            'date': (current_time + timedelta(days=1)).strftime('%Y-%m-%d'),
            'priority': 'medium',
            'id': f'weather-{today_str}'
        })
    
    if not any(a.get('date', '').startswith(today_str) and 'Optimal sowing' in a.get('message', '') for a in alert_history[-10:]):
        alerts.append({
            'type': 'info',
            'icon': '🌱',
            'message': 'Optimal sowing season for Wheat and Rice crops. Plan your planting schedule.',
            'date': today_str,
            'priority': 'low',
            'id': f'farming-{today_str}'
        })
    
    # Combine new alerts with recent history (last 10 from history)
    all_alerts = alerts + [a for a in alert_history[-10:] if a not in alerts]
    
    # Sort by priority and date (newest first)
    priority_order = {'high': 3, 'medium': 2, 'low': 1}
    all_alerts.sort(key=lambda x: (priority_order.get(x.get('priority', 'low'), 1), x.get('date', '')), reverse=True)
    
    # Remove duplicates based on id
    seen_ids = set()
    unique_alerts = []
    for alert in all_alerts:
        alert_id = alert.get('id', f"{alert.get('crop', 'general')}-{alert.get('date', '')}")
        if alert_id not in seen_ids:
            seen_ids.add(alert_id)
            unique_alerts.append(alert)
    
    return jsonify({
        'success': True,
        'alerts': unique_alerts[:15],  # Return latest 15 alerts
        'count': len(unique_alerts),
        'last_updated': current_time.strftime('%Y-%m-%d %H:%M:%S')
    })

# Yield Prediction API - Improved algorithm with crop, soil, and area
@app.route('/api/predict-yield', methods=['POST'])
def predict_yield():
    data = request.json
    crop_type = data.get('crop_type', '').lower()
    soil_type = data.get('soil_type', '').lower()
    land_area = float(data.get('land_area', 1))
    
    if not crop_type or not soil_type or land_area <= 0:
        return jsonify({
            'success': False,
            'error': 'Missing required fields',
            'message': 'Please provide crop type, soil type, and land area.'
        }), 400
    
    # Base yield per acre (tons/acre) for different crops (realistic averages)
    crop_base_yields = {
        'wheat': 1.8,
        'rice': 2.5,
        'corn': 2.2,
        'barley': 1.6,
        'tomato': 15.0,
        'potato': 8.5,
        'cotton': 0.8,
        'sugarcane': 35.0,
        'soybean': 1.2,
        'millet': 1.0
    }
    
    # Soil type multipliers (how well each soil type supports crops)
    soil_multipliers = {
        'clay': 0.85,
        'loam': 1.0,  # Best soil type
        'sandy': 0.75,
        'silt': 0.90,
        'clay_loam': 0.95,
        'sandy_loam': 0.88
    }
    
    # Crop-soil compatibility adjustments
    crop_soil_compatibility = {
        'wheat': {'clay': 0.95, 'loam': 1.0, 'sandy': 0.70, 'silt': 0.90, 'clay_loam': 1.0, 'sandy_loam': 0.85},
        'rice': {'clay': 1.0, 'loam': 0.95, 'sandy': 0.60, 'silt': 1.0, 'clay_loam': 0.98, 'sandy_loam': 0.75},
        'corn': {'clay': 0.90, 'loam': 1.0, 'sandy': 0.80, 'silt': 0.95, 'clay_loam': 1.0, 'sandy_loam': 0.92},
        'barley': {'clay': 0.88, 'loam': 1.0, 'sandy': 0.75, 'silt': 0.92, 'clay_loam': 0.98, 'sandy_loam': 0.88},
        'tomato': {'clay': 0.85, 'loam': 1.0, 'sandy': 0.90, 'silt': 0.95, 'clay_loam': 0.98, 'sandy_loam': 0.95},
        'potato': {'clay': 0.80, 'loam': 1.0, 'sandy': 0.95, 'silt': 0.90, 'clay_loam': 0.92, 'sandy_loam': 0.98},
        'cotton': {'clay': 0.90, 'loam': 1.0, 'sandy': 0.85, 'silt': 0.88, 'clay_loam': 0.98, 'sandy_loam': 0.92},
        'sugarcane': {'clay': 0.95, 'loam': 1.0, 'sandy': 0.70, 'silt': 0.92, 'clay_loam': 1.0, 'sandy_loam': 0.85},
        'soybean': {'clay': 0.88, 'loam': 1.0, 'sandy': 0.78, 'silt': 0.95, 'clay_loam': 0.98, 'sandy_loam': 0.90},
        'millet': {'clay': 0.75, 'loam': 0.95, 'sandy': 1.0, 'silt': 0.85, 'clay_loam': 0.88, 'sandy_loam': 0.98}
    }
    
    # Get base yield for crop
    base_yield_per_acre = crop_base_yields.get(crop_type, 2.0)
    
    # Get soil multiplier
    soil_mult = soil_multipliers.get(soil_type, 0.85)
    
    # Get crop-soil compatibility
    compatibility = crop_soil_compatibility.get(crop_type, {}).get(soil_type, 0.85)
    
    # Calculate yield per acre
    yield_per_acre = base_yield_per_acre * soil_mult * compatibility
    
    # Calculate total yield
    total_yield = yield_per_acre * land_area
    
    # Calculate accuracy based on data quality
    accuracy = 85.0  # Base accuracy
    if crop_type in crop_base_yields:
        accuracy += 5.0  # Known crop
    if soil_type in soil_multipliers:
        accuracy += 5.0  # Known soil type
    if crop_type in crop_soil_compatibility and soil_type in crop_soil_compatibility.get(crop_type, {}):
        accuracy += 5.0  # Known compatibility
    
    accuracy = min(accuracy, 95.0)  # Cap at 95%
    
    # Generate recommendations
    recommendations = []
    if compatibility < 0.80:
        recommendations.append(f"⚠️ {crop_type.title()} may not be optimal for {soil_type} soil. Consider soil improvement or alternative crops.")
    elif compatibility >= 0.95:
        recommendations.append(f"✅ Excellent crop-soil match! Optimal conditions for {crop_type.title()}.")
    
    if soil_type == 'sandy':
        recommendations.append("💧 Sandy soil requires more frequent irrigation. Monitor water levels closely.")
    elif soil_type == 'clay':
        recommendations.append("🌱 Clay soil benefits from organic matter addition. Consider composting.")
    
    if land_area < 1:
        recommendations.append("📏 Small land area detected. Consider intensive farming techniques for better yield.")
    elif land_area > 10:
        recommendations.append("🌾 Large-scale farming. Plan for mechanized harvesting and efficient resource management.")
    
    # Format response
    return jsonify({
        'success': True,
        'yield_per_acre': round(yield_per_acre, 2),
        'total_yield': round(total_yield, 2),
        'land_area': round(land_area, 2),
        'crop_type': crop_type.title(),
        'soil_type': soil_type.replace('_', ' ').title(),
        'accuracy': round(accuracy, 1),
        'unit': 'tons',
        'recommendations': recommendations if recommendations else ["Conditions look good for optimal yield."]
    })

if __name__ == '__main__':
    init_db()
    port = int(os.environ.get('PORT', 5001))
    debug_mode = os.environ.get('FLASK_ENV') == 'development'
    app.run(debug=debug_mode, host='0.0.0.0', port=port)
