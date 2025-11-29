# Troubleshooting 403 Forbidden Error

## Common Causes and Solutions

### 1. Flask Server Not Running
**Problem**: You're trying to access the app but Flask isn't running.

**Solution**: Start the Flask server first:
```bash
cd backend
python3 app.py
```

You should see output like:
```
 * Running on http://0.0.0.0:5001
 * Debug mode: on
```

### 2. Accessing Files Directly (file:// protocol)
**Problem**: Opening HTML files directly in browser (double-clicking) won't work because:
- Flask template syntax `{{ url_for() }}` won't be processed
- CORS issues with API calls
- Static files won't load correctly

**Solution**: Always access through Flask server:
- Start Flask: `cd backend && python3 app.py`
- Open browser: `http://localhost:5001`

### 3. Wrong Port Number
**Problem**: Frontend JavaScript is calling port 5000 but server is on 5001.

**Solution**: I've already updated all JavaScript files to use port 5001. Make sure you:
- Start Flask on port 5001 (already configured in app.py)
- Access via `http://localhost:5001`

### 4. Database Connection Issues
**Problem**: Flask might be failing silently if database isn't connected.

**Solution**: 
1. Make sure MySQL is running:
   ```bash
   # Check MySQL status
   brew services list | grep mysql
   # or
   sudo systemctl status mysql
   ```

2. Create .env file in backend folder:
   ```bash
   cd backend
   cp config.example.txt .env
   # Edit .env with your MySQL credentials
   ```

3. Test database connection:
   ```bash
   mysql -u root -p
   # Then: USE sustainable_agriculture;
   ```

### 5. Missing Dependencies
**Problem**: Python packages not installed.

**Solution**:
```bash
cd backend
pip3 install -r requirements.txt
```

### 6. Permission Issues
**Problem**: Files don't have read permissions.

**Solution**: 
```bash
chmod -R 755 "/Users/vikramfakke/Downloads/Sustainable AI agriculture /frontend"
chmod -R 755 "/Users/vikramfakke/Downloads/Sustainable AI agriculture /backend"
```

## Quick Start Checklist

1. ✅ MySQL is running
2. ✅ Database is created (`mysql -u root -p < database/schema.sql`)
3. ✅ .env file exists in backend folder with correct credentials
4. ✅ Python dependencies installed (`pip install -r requirements.txt`)
5. ✅ Flask server is running (`python app.py` in backend folder)
6. ✅ Accessing via `http://localhost:5001` (NOT file://)

## Testing the Server

1. Start Flask:
   ```bash
   cd backend
   python3 app.py
   ```

2. In another terminal, test the API:
   ```bash
   curl http://localhost:5001/api/market-prices
   ```
   
   Should return JSON data.

3. Open browser to: `http://localhost:5001`

## Still Having Issues?

Check Flask console output for error messages. Common errors:
- `ModuleNotFoundError`: Install missing packages
- `mysql.connector.Error`: Check database credentials in .env
- `Address already in use`: Port 5001 is taken, change port in app.py

