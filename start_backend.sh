#!/bin/bash

# Startup script for the backend server
# Make sure MySQL is running and database is set up before running this

echo "Starting AI Agriculture Assistant Backend..."
echo "Make sure MySQL is running and .env file is configured!"

cd backend

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found!"
    echo "Please create .env file from config.example.txt"
    echo "Copy config.example.txt to .env and update with your database credentials"
fi

# Start Flask server
echo "Starting Flask server on http://localhost:5000"
python app.py

