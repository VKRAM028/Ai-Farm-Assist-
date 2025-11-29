# 🚀 GitHub Setup & Deployment Guide

## Step 1: Initialize Git Repository

Run these commands in your terminal:

```bash
cd "/Users/vikramfakke/Downloads/Sustainable AI agriculture "

# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: AI Farm Assistant - Professional Agriculture Platform"
```

## Step 2: Create GitHub Repository

1. **Go to GitHub**: https://github.com/new
2. **Repository name**: `ai-farm-assistant` (or your preferred name)
3. **Description**: "AI-powered sustainable agriculture platform with disease detection, weather forecasting, and soil analysis"
4. **Visibility**: Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click **"Create repository"**

## Step 3: Connect and Push to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

**Replace:**
- `YOUR_USERNAME` with your GitHub username
- `YOUR_REPO_NAME` with your repository name

## Step 4: Deploy to Live Server

### Option A: Railway (Recommended - Easiest & Free)

1. **Sign up**: https://railway.app (use GitHub to sign in)
2. **New Project** → **Deploy from GitHub repo**
3. **Select your repository**
4. **Add Environment Variable** (optional):
   - Key: `OPENWEATHER_API_KEY`
   - Value: Your API key (if you have one)
5. **Deploy** - Railway auto-detects Python and deploys!
6. **Get your live URL** from Railway dashboard

### Option B: Render (Free Tier Available)

1. **Sign up**: https://render.com (use GitHub to sign in)
2. **New** → **Web Service**
3. **Connect your GitHub repository**
4. **Settings**:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `cd backend && python3 app.py`
5. **Environment Variables**:
   - Add `OPENWEATHER_API_KEY` (optional)
6. **Deploy** - Get your live URL!

### Option C: Heroku (Paid, but reliable)

```bash
# Install Heroku CLI first
brew install heroku/brew/heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variable (optional)
heroku config:set OPENWEATHER_API_KEY=your_key

# Deploy
git push heroku main
```

## Step 5: Update Frontend API URL

After deployment, update the API URL in your frontend:

**File**: `frontend/js/script.js`

Change:
```javascript
const API_BASE_URL = 'http://localhost:5001';
```

To:
```javascript
const API_BASE_URL = 'https://your-app-name.railway.app'; // or your Render/Heroku URL
```

Then commit and push:
```bash
git add frontend/js/script.js
git commit -m "Update API URL for production"
git push
```

## Quick Commands Reference

```bash
# Check git status
git status

# Add files
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# View remote
git remote -v
```

## Troubleshooting

### Git Authentication Issues
- Use GitHub Personal Access Token instead of password
- Generate token: GitHub → Settings → Developer settings → Personal access tokens

### Deployment Issues
- Check platform logs for errors
- Ensure `requirements.txt` has all dependencies
- Verify `Procfile` is correct
- Check environment variables are set

### CORS Issues
- Make sure backend URL is correct in frontend
- Verify CORS is enabled in Flask (already done)

## Need Help?

- Check `DEPLOYMENT.md` for detailed deployment options
- Review platform-specific documentation
- Check error logs in your deployment platform

---

**🎉 Once deployed, you'll have a live URL like:**
- Railway: `https://your-app.railway.app`
- Render: `https://your-app.onrender.com`
- Heroku: `https://your-app.herokuapp.com`

