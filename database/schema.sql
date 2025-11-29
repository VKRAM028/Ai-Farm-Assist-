-- Sustainable Agriculture AI Assistant Database Schema
-- MySQL Database Setup

CREATE DATABASE IF NOT EXISTS sustainable_agriculture;
USE sustainable_agriculture;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Crops table
CREATE TABLE IF NOT EXISTS crops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    scientific_name VARCHAR(150),
    season VARCHAR(50),
    water_requirement VARCHAR(50),
    soil_type VARCHAR(100),
    growth_period_days INT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User queries/recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    query_type VARCHAR(50) NOT NULL,
    input_data JSON,
    recommendation_result TEXT,
    confidence_score DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Weather data table
CREATE TABLE IF NOT EXISTS weather_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    location VARCHAR(100) NOT NULL,
    temperature DECIMAL(5,2),
    humidity DECIMAL(5,2),
    rainfall DECIMAL(6,2),
    wind_speed DECIMAL(5,2),
    recorded_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Soil health records
CREATE TABLE IF NOT EXISTS soil_health (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    location VARCHAR(100),
    ph_level DECIMAL(3,1),
    nitrogen_level DECIMAL(5,2),
    phosphorus_level DECIMAL(5,2),
    potassium_level DECIMAL(5,2),
    organic_matter DECIMAL(5,2),
    recorded_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Pest and disease records
CREATE TABLE IF NOT EXISTS pest_disease (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    crop_id INT,
    pest_name VARCHAR(100),
    disease_name VARCHAR(100),
    severity VARCHAR(20),
    treatment_recommendation TEXT,
    detected_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL
);

-- Insert sample crops data
INSERT INTO crops (name, scientific_name, season, water_requirement, soil_type, growth_period_days, description) VALUES
('Wheat', 'Triticum aestivum', 'Winter', 'Moderate', 'Loamy, Well-drained', 120, 'Staple cereal crop, requires moderate water and fertile soil'),
('Rice', 'Oryza sativa', 'Monsoon', 'High', 'Clay, Waterlogged', 150, 'Main food crop, requires abundant water and warm climate'),
('Tomato', 'Solanum lycopersicum', 'All seasons', 'Moderate', 'Sandy loam, Well-drained', 90, 'Popular vegetable, requires consistent watering and good drainage'),
('Corn', 'Zea mays', 'Summer', 'Moderate-High', 'Loamy, Fertile', 100, 'Versatile crop, needs warm weather and adequate moisture'),
('Potato', 'Solanum tuberosum', 'Cool season', 'Moderate', 'Sandy loam, Well-drained', 90, 'Tuber crop, prefers cool temperatures and loose soil'),
('Soybean', 'Glycine max', 'Summer', 'Moderate', 'Loamy, Well-drained', 100, 'Legume crop, fixes nitrogen and improves soil health'),
('Cotton', 'Gossypium hirsutum', 'Summer', 'High', 'Black soil, Well-drained', 180, 'Fiber crop, requires long warm season and adequate water'),
('Sugarcane', 'Saccharum officinarum', 'All seasons', 'Very High', 'Heavy clay, Retentive', 365, 'Perennial crop, requires abundant water and warm climate');

-- Insert sample weather data
INSERT INTO weather_data (location, temperature, humidity, rainfall, wind_speed, recorded_date) VALUES
('Farm A', 28.5, 65.0, 15.2, 12.5, CURDATE()),
('Farm B', 32.0, 58.0, 8.5, 15.0, CURDATE()),
('Farm C', 25.0, 72.0, 22.3, 10.0, CURDATE());

