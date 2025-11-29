# Deployment Guide

## 🚀 Deploy Your AI Farm Assistant

This guide will help you deploy your application to a live server so you can access it with a proper URL instead of localhost.

### Option 1: Railway (Recommended - Free & Easy)

1. **Sign up at [Railway.app](https://railway.app)**
   - Use GitHub to sign in

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Environment Variables**
   - Go to your project settings
   - Add environment variable: `OPENWEATHER_API_KEY` (optional, for weather)
   - Railway will auto-detect Python and install dependencies

4. **Deploy**
   - Railway will automatically deploy
   - Get your live URL from the project dashboard

### Option 2: Render (Free Tier Available)

1. **Sign up at [Render.com](https://render.com)**
   - Use GitHub to sign in

2. **Create New Web Service**
   - Connect your GitHub repository
   - Select "Python 3" as environment
   - Build command: `pip install -r requirements.txt`
   - Start command: `cd backend && python3 app.py`

3. **Configure Environment Variables**
   - Add `OPENWEATHER_API_KEY` in Environment section

4. **Deploy**
   - Render will build and deploy automatically
   - Get your live URL (e.g., `yourapp.onrender.com`)

### Option 3: Heroku (Free Tier Discontinued, Paid)

1. **Install Heroku CLI**
   ```bash
   brew install heroku/brew/heroku
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create App**
   ```bash
   heroku create your-app-name
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set OPENWEATHER_API_KEY=your_key_here
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 4: PythonAnywhere (Free Tier Available)

1. **Sign up at [PythonAnywhere.com](https://www.pythonanywhere.com)**

2. **Upload Files**
   - Use the Files tab to upload your project
   - Or clone from GitHub

3. **Configure Web App**
   - Go to Web tab
   - Create new web app
   - Point to your `app.py` file

4. **Set Environment Variables**
   - Add in Web app configuration

### Option 5: Vercel (For Frontend) + Backend Separately

**Note:** Vercel is great for frontend, but you'll need to deploy the Flask backend separately.

### Quick Setup Commands

After pushing to GitHub, use these commands:

```bash
# Initialize git (if not done)
git init
git add .
git commit -m "Initial commit: AI Farm Assistant"

# Add your GitHub repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### Environment Variables to Set

- `OPENWEATHER_API_KEY` (optional - for enhanced weather features)

### Important Notes

1. **Database**: The app uses SQLite which works for small deployments. For production, consider PostgreSQL.
2. **Static Files**: Make sure Flask is configured to serve static files correctly.
3. **CORS**: CORS is enabled for API access.
4. **Port**: Update `app.py` to use `os.environ.get('PORT', 5001)` for cloud platforms.

### Testing Your Deployment

After deployment, test these features:
- ✅ Disease Detection
- ✅ Weather Forecast
- ✅ Soil Quality Analysis
- ✅ Market Prices
- ✅ Voice Assistant
- ✅ Alerts
- ✅ Yield Prediction

### Need Help?

- Check platform-specific documentation
- Review error logs in your deployment platform
- Ensure all dependencies are in `requirements.txt`

