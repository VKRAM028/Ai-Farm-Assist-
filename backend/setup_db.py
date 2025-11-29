import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

db_config = {
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', 'password'),
    'host': os.getenv('DB_HOST', 'localhost')
}

def create_database():
    conn = None
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()
        
        # Create Database
        db_name = os.getenv('DB_NAME', 'sustainable_agriculture')
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
        print(f"Database '{db_name}' created or already exists.")
        
        # Connect to the new database
        conn.database = db_name
        
        # Create Users Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) NOT NULL UNIQUE,
            email VARCHAR(100) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            full_name VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        print("Table 'users' created.")

        # Create Crops Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS crops (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            scientific_name VARCHAR(100),
            season VARCHAR(50),
            water_requirement VARCHAR(50),
            soil_type VARCHAR(100),
            growth_period_days INT,
            description TEXT
        )
        """)
        print("Table 'crops' created.")
        
        # Insert Mock Crops
        cursor.execute("SELECT COUNT(*) FROM crops")
        if cursor.fetchone()[0] == 0:
            sql = "INSERT INTO crops (name, scientific_name, season, water_requirement, soil_type, growth_period_days, description) VALUES (%s, %s, %s, %s, %s, %s, %s)"
            val = [
                ("Wheat", "Triticum", "Winter", "Medium", "Loamy", 120, "Staple food crop"),
                ("Rice", "Oryza sativa", "Monsoon", "High", "Clay", 150, "Major food crop"),
                ("Tomato", "Solanum lycopersicum", "All Year", "Medium", "Loamy", 90, "Vegetable crop")
            ]
            cursor.executemany(sql, val)
            print("Mock crops inserted.")

        # Create Recommendations Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS recommendations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            query_type VARCHAR(50),
            input_data JSON,
            recommendation_result JSON,
            confidence_score FLOAT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """)
        print("Table 'recommendations' created.")

        # Create Soil Health Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS soil_health (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            location VARCHAR(100),
            ph_level FLOAT,
            nitrogen_level FLOAT,
            phosphorus_level FLOAT,
            potassium_level FLOAT,
            organic_matter FLOAT,
            recorded_date DATE,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
        """)
        print("Table 'soil_health' created.")

        # Create Pest Disease Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS pest_disease (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            crop_id INT,
            disease_name VARCHAR(100),
            severity VARCHAR(50),
            treatment_recommendation TEXT,
            detected_date DATE,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (crop_id) REFERENCES crops(id)
        )
        """)
        print("Table 'pest_disease' created.")

        # Create Weather Data Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS weather_data (
            id INT AUTO_INCREMENT PRIMARY KEY,
            location VARCHAR(100),
            temperature FLOAT,
            humidity FLOAT,
            rainfall FLOAT,
            wind_speed FLOAT,
            recorded_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        print("Table 'weather_data' created.")

        conn.commit()
        print("Database setup completed successfully.")

    except Error as err:
        print(f"Error: {err}")
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    create_database()
