# AI Farm Assistant - Sustainable Agriculture Platform

A comprehensive, modern web application for sustainable agriculture management with AI-powered features for crop disease detection, soil analysis, weather forecasting, market prices, and yield prediction.

## 🌟 Live Demo

[Deploy to Railway](https://railway.app) | [Deploy to Render](https://render.com) | [Deploy to Heroku](https://heroku.com)

## ✨ Features

- 🔍 **Disease Detection**: AI-powered crop disease detection from photos with detailed analysis
- 🌤️ **Weather Forecast**: Real-time 7-day weather forecast with location-based predictions
- 🌱 **Soil Health Analysis**: Camera-based soil analysis with nutrient recommendations
- 📈 **Market Prices**: Real-time commodity prices with trend indicators
- 🎤 **Voice Assistant**: Natural language voice commands for farming queries
- 🔔 **Smart Alerts**: Real-time notifications for market price changes and farming tips
- 📊 **Yield Prediction**: Accurate crop yield estimation based on soil and crop type

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla) with modern UI/UX
- **Backend**: Python 3.11+ with Flask
- **Database**: SQLite (easily upgradeable to PostgreSQL)
- **APIs**: Open-Meteo (Weather), Real-time location services
- **Features**: Camera API, Speech Recognition, Geolocation

## Project Structure

```
Sustainable AI agriculture/
├── backend/
│   ├── app.py                 # Flask application
│   ├── requirements.txt        # Python dependencies
│   └── .env.example           # Environment variables template
├── frontend/
│   ├── index.html             # Landing page
│   ├── dashboard.html         # Main dashboard
│   ├── styles.css             # Styling
│   ├── script.js              # Landing page JavaScript
│   └── dashboard.js           # Dashboard JavaScript
├── database/
│   └── schema.sql             # Database schema
└── README.md                  # This file
```

## Prerequisites

- Python 3.7 or higher
- MySQL 5.7 or higher
- pip (Python package manager)
- Web browser (Chrome, Firefox, Safari, or Edge)

## Installation & Setup

### 1. Database Setup

1. Install MySQL if not already installed:
   ```bash
   # On macOS
   brew install mysql
   
   # On Ubuntu/Debian
   sudo apt-get install mysql-server
   
   # On Windows
   # Download from https://dev.mysql.com/downloads/mysql/
   ```

2. Start MySQL service:
   ```bash
   # On macOS/Linux
   sudo systemctl start mysql
   # or
   brew services start mysql
   ```

3. Create database and tables:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

   Or manually:
   ```bash
   mysql -u root -p
   ```
   Then run:
   ```sql
   source database/schema.sql;
   ```

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python3 -m venv venv
   
   # Activate virtual environment
   # On macOS/Linux:
   source venv/bin/activate
   
   # On Windows:
   venv\Scripts\activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

5. Edit `.env` file with your database credentials:
   ```
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_HOST=localhost
   DB_NAME=sustainable_agriculture
   SECRET_KEY=your-secret-key-here
   ```

### 3. Frontend Setup

The frontend files are static HTML/CSS/JavaScript files. No additional setup is required, but make sure the API base URL in `script.js` and `dashboard.js` matches your backend server URL (default: `http://localhost:5000`).

## Running the Application

### 1. Start the Backend Server

```bash
cd backend
python app.py
```

The Flask server will start on `http://localhost:5000`

### 2. Open the Frontend

Open `frontend/index.html` in your web browser, or use a local server:

```bash
# Using Python's built-in server
cd frontend
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

**Note**: For CORS to work properly, it's recommended to serve the frontend through a web server rather than opening the HTML file directly.

## Usage

### Registration & Login

1. Click "Register" on the homepage
2. Fill in your details (Full Name, Username, Email, Password)
3. Click "Register" to create an account
4. Login with your credentials

### Using the Dashboard

Once logged in, you can access various features:

- **Crop Recommendation**: Enter soil type, season, water availability, and location to get AI-powered crop recommendations
- **Weather & Yield**: Enter location to get weather data and yield predictions
- **Soil Analysis**: Input soil parameters (pH, nitrogen, phosphorus, potassium, organic matter) for comprehensive analysis
- **Disease Detection**: Upload a crop image and select crop type to detect diseases
- **Water Management**: Get irrigation recommendations based on crop type, soil moisture, and weather
- **Farming Tips**: View sustainable farming practices and tips
- **Market Prices**: Check current market prices for various crops

## API Endpoints

### Authentication
- `POST /login` - User login
- `POST /register` - User registration
- `POST /logout` - User logout

### Features
- `POST /api/crop-recommendation` - Get crop recommendations
- `GET /api/weather` - Get weather data and yield prediction
- `POST /api/soil-analysis` - Analyze soil health
- `POST /api/detect-disease` - Detect crop diseases from images
- `POST /api/water-management` - Get water management recommendations
- `GET /api/farming-tips` - Get sustainable farming tips
- `GET /api/market-prices` - Get market prices

## Database Schema

The database includes the following tables:
- `users` - User accounts
- `crops` - Crop information
- `recommendations` - User query history
- `weather_data` - Weather records
- `soil_health` - Soil analysis records
- `pest_disease` - Disease detection records

## Development Notes

- The AI features use simplified algorithms for demonstration. In production, you would integrate trained ML models.
- Image upload for disease detection currently uses mock detection. Integrate a trained model (e.g., TensorFlow, PyTorch) for real detection.
- Session management is basic. Consider implementing JWT tokens for production.
- The application uses bcrypt for password hashing.

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running: `sudo systemctl status mysql`
- Check database credentials in `.env` file
- Ensure database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### Port Already in Use
- Change the port in `app.py`: `app.run(debug=True, port=5001)`
- Update API_BASE_URL in frontend JavaScript files

### CORS Errors
- Ensure Flask-CORS is installed: `pip install Flask-CORS`
- Check that backend is running before accessing frontend

## Future Enhancements

- [ ] Real ML model integration for disease detection
- [ ] Real-time weather API integration
- [ ] Mobile responsive design improvements
- [ ] User profile management
- [ ] Historical data visualization
- [ ] Export reports functionality
- [ ] Multi-language support
- [ ] Push notifications for alerts

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please check the code comments or create an issue in the repository.

---

**Built with ❤️ for Sustainable Agriculture**

