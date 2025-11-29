// API Base URL
const API_BASE_URL = 'http://localhost:5001';

// Check authentication on page load
window.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadFarmingTips();
    loadMarketPrices();
});

// Check if user is authenticated
async function checkAuth() {
    try {
        // In a real app, you'd check session/token
        // For now, we'll just display username if available
        const username = sessionStorage.getItem('username') || 'User';
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = `Welcome, ${username}`;
        }
    } catch (error) {
        console.error('Auth check error:', error);
    }
}

// Logout function
async function logout() {
    try {
        const response = await fetch(`${API_BASE_URL}/logout`, {
            method: 'POST'
        });
        
        sessionStorage.clear();
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        sessionStorage.clear();
        window.location.href = 'index.html';
    }
}

// Dashboard Navigation
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Add active class to clicked tab
    event.target.classList.add('active');
}

// Crop Recommendation
document.getElementById('cropRecommendationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const soilType = document.getElementById('soilType').value;
    const season = document.getElementById('season').value;
    const waterAvailability = document.getElementById('waterAvailability').value;
    const location = document.getElementById('location').value;
    
    const resultsDiv = document.getElementById('cropRecommendations');
    resultsDiv.innerHTML = '<div class="loading"></div> Loading recommendations...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/crop-recommendation`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ soilType, season, waterAvailability, location })
        });
        
        const data = await response.json();
        
        if (data.success && data.recommendations.length > 0) {
            let html = '<h3>Recommended Crops</h3><div class="crop-grid">';
            
            data.recommendations.forEach(crop => {
                html += `
                    <div class="crop-card">
                        <h4>${crop.crop}</h4>
                        <p><strong>Scientific Name:</strong> ${crop.scientific_name}</p>
                        <p><strong>Season:</strong> ${crop.season}</p>
                        <p><strong>Water Requirement:</strong> ${crop.water_requirement}</p>
                        <p><strong>Soil Type:</strong> ${crop.soil_type}</p>
                        <p><strong>Growth Period:</strong> ${crop.growth_period} days</p>
                        <p>${crop.description}</p>
                        <span class="score-badge">Match Score: ${crop.match_score}%</span>
                    </div>
                `;
            });
            
            html += '</div>';
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-info">No recommendations found. Please try different criteria.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">An error occurred. Please try again.</div>';
    }
});

// Weather & Yield
document.getElementById('weatherForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const location = document.getElementById('weatherLocation').value;
    
    const resultsDiv = document.getElementById('weatherResults');
    resultsDiv.innerHTML = '<div class="loading"></div> Loading weather data...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/weather?location=${encodeURIComponent(location)}`);
        const data = await response.json();
        
        if (data.success) {
            const weather = data.weather;
            let html = `
                <div class="result-card">
                    <h3>Weather Information</h3>
                    <div class="result-item">
                        <strong>Location:</strong> ${weather.location}
                    </div>
                    <div class="result-item">
                        <strong>Temperature:</strong> ${weather.temperature}°C
                    </div>
                    <div class="result-item">
                        <strong>Humidity:</strong> ${weather.humidity}%
                    </div>
                    <div class="result-item">
                        <strong>Rainfall:</strong> ${weather.rainfall} mm
                    </div>
                    <div class="result-item">
                        <strong>Wind Speed:</strong> ${weather.wind_speed} km/h
                    </div>
                </div>
                <div class="result-card">
                    <h3>Yield Prediction</h3>
                    <div class="result-item">
                        <strong>Predicted Yield:</strong> ${data.yield_prediction}
                    </div>
                </div>
            `;
            
            if (data.recommendations && data.recommendations.length > 0) {
                html += '<div class="result-card"><h3>Recommendations</h3><ul class="recommendation-list">';
                data.recommendations.forEach(rec => {
                    html += `<li>${rec}</li>`;
                });
                html += '</ul></div>';
            }
            
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-error">Failed to fetch weather data.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">An error occurred. Please try again.</div>';
    }
});

// Soil Analysis
document.getElementById('soilAnalysisForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const ph = parseFloat(document.getElementById('soilPH').value);
    const nitrogen = parseFloat(document.getElementById('nitrogen').value);
    const phosphorus = parseFloat(document.getElementById('phosphorus').value);
    const potassium = parseFloat(document.getElementById('potassium').value);
    const organicMatter = parseFloat(document.getElementById('organicMatter').value);
    const location = document.getElementById('soilLocation').value;
    
    const resultsDiv = document.getElementById('soilResults');
    resultsDiv.innerHTML = '<div class="loading"></div> Analyzing soil...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/soil-analysis`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ph, nitrogen, phosphorus, potassium, organic_matter: organicMatter, location })
        });
        
        const data = await response.json();
        
        if (data.success) {
            const analysis = data.analysis;
            let html = `
                <div class="result-card">
                    <h3>Soil Health Analysis</h3>
                    <div class="result-item">
                        <strong>Overall Health Score:</strong> ${data.health_score}%
                        <span class="status-badge status-${data.health_status.toLowerCase()}">${data.health_status}</span>
                    </div>
                </div>
                <div class="result-card">
                    <h3>Detailed Analysis</h3>
                    <div class="result-item">
                        <strong>pH Level:</strong> ${analysis.ph.value}
                        <span class="status-badge status-${analysis.ph.status === 'optimal' ? 'optimal' : 'low'}">${analysis.ph.status}</span>
                    </div>
                    <div class="result-item">
                        <strong>Nitrogen:</strong> ${analysis.nitrogen.value} ppm
                        <span class="status-badge status-${analysis.nitrogen.status === 'optimal' ? 'optimal' : 'low'}">${analysis.nitrogen.status}</span>
                    </div>
                    <div class="result-item">
                        <strong>Phosphorus:</strong> ${analysis.phosphorus.value} ppm
                        <span class="status-badge status-${analysis.phosphorus.status === 'optimal' ? 'optimal' : 'low'}">${analysis.phosphorus.status}</span>
                    </div>
                    <div class="result-item">
                        <strong>Potassium:</strong> ${analysis.potassium.value} ppm
                        <span class="status-badge status-${analysis.potassium.status === 'optimal' ? 'optimal' : 'low'}">${analysis.potassium.status}</span>
                    </div>
                    <div class="result-item">
                        <strong>Organic Matter:</strong> ${analysis.organic_matter.value}%
                        <span class="status-badge status-${analysis.organic_matter.status === 'optimal' ? 'optimal' : 'low'}">${analysis.organic_matter.status}</span>
                    </div>
                </div>
            `;
            
            if (data.issues && data.issues.length > 0) {
                html += '<div class="result-card"><h3>Issues Detected</h3><ul class="recommendation-list">';
                data.issues.forEach(issue => {
                    html += `<li>${issue}</li>`;
                });
                html += '</ul></div>';
            }
            
            if (data.recommendations && data.recommendations.length > 0) {
                html += '<div class="result-card"><h3>Recommendations</h3><ul class="recommendation-list">';
                data.recommendations.forEach(rec => {
                    html += `<li>${rec}</li>`;
                });
                html += '</ul></div>';
            }
            
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-error">Failed to analyze soil.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">An error occurred. Please try again.</div>';
    }
});

// Disease Detection
document.getElementById('diseaseDetectionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cropType = document.getElementById('cropType').value;
    const fileInput = document.getElementById('diseaseImage');
    
    if (!fileInput.files[0]) {
        alert('Please select an image file');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    formData.append('crop_type', cropType);
    
    const resultsDiv = document.getElementById('diseaseResults');
    resultsDiv.innerHTML = '<div class="loading"></div> Analyzing image...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/detect-disease`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            const severityClass = data.severity === 'moderate' ? 'status-low' : 'status-optimal';
            let html = `
                <div class="result-card">
                    <h3>Detection Results</h3>
                    <div class="result-item">
                        <strong>Detected Disease:</strong> ${data.disease}
                    </div>
                    <div class="result-item">
                        <strong>Confidence:</strong> ${data.confidence}%
                    </div>
                    <div class="result-item">
                        <strong>Severity:</strong> 
                        <span class="status-badge ${severityClass}">${data.severity}</span>
                    </div>
                </div>
                <div class="result-card">
                    <h3>Treatment Recommendation</h3>
                    <p>${data.treatment}</p>
                </div>
            `;
            
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-error">Failed to detect disease.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">An error occurred. Please try again.</div>';
    }
});

// Water Management
document.getElementById('waterManagementForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cropType = document.getElementById('waterCropType').value;
    const soilMoisture = parseFloat(document.getElementById('soilMoisture').value);
    const weatherCondition = document.getElementById('weatherCondition').value;
    const growthStage = document.getElementById('growthStage').value;
    
    const resultsDiv = document.getElementById('waterResults');
    resultsDiv.innerHTML = '<div class="loading"></div> Calculating water requirements...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/water-management`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ crop_type: cropType, soil_moisture: soilMoisture, weather_condition: weatherCondition, growth_stage: growthStage })
        });
        
        const data = await response.json();
        
        if (data.success) {
            const moistureStatus = data.soil_moisture_status;
            let html = `
                <div class="result-card">
                    <h3>Water Management Recommendations</h3>
                    <div class="result-item">
                        <strong>Water Requirement:</strong> ${data.water_requirement}
                    </div>
                    <div class="result-item">
                        <strong>Irrigation Frequency:</strong> ${data.irrigation_frequency}
                    </div>
                    <div class="result-item">
                        <strong>Current Soil Moisture Status:</strong> 
                        <span class="status-badge status-${moistureStatus}">${moistureStatus}</span>
                    </div>
                </div>
            `;
            
            if (data.recommendations && data.recommendations.length > 0) {
                html += '<div class="result-card"><h3>Recommendations</h3><ul class="recommendation-list">';
                data.recommendations.forEach(rec => {
                    html += `<li>${rec}</li>`;
                });
                html += '</ul></div>';
            }
            
            resultsDiv.innerHTML = html;
        } else {
            resultsDiv.innerHTML = '<div class="alert alert-error">Failed to get water recommendations.</div>';
        }
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">An error occurred. Please try again.</div>';
    }
});

// Load Farming Tips
async function loadFarmingTips() {
    const resultsDiv = document.getElementById('tipsResults');
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/farming-tips`);
        const data = await response.json();
        
        if (data.success && data.tips) {
            let html = '<div class="crop-grid">';
            data.tips.forEach(tip => {
                const impactClass = tip.impact === 'High' ? 'status-optimal' : 'status-low';
                html += `
                    <div class="crop-card">
                        <h4>${tip.category}</h4>
                        <p>${tip.tip}</p>
                        <span class="status-badge ${impactClass}">Impact: ${tip.impact}</span>
                    </div>
                `;
            });
            html += '</div>';
            resultsDiv.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading tips:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">Failed to load farming tips.</div>';
    }
}

// Load Market Prices
async function loadMarketPrices() {
    const resultsDiv = document.getElementById('marketResults');
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/market-prices`);
        const data = await response.json();
        
        if (data.success && data.prices) {
            let html = '<div class="result-card"><h3>Current Market Prices</h3>';
            data.prices.forEach(price => {
                const trendClass = price.trend === 'up' ? 'status-optimal' : price.trend === 'down' ? 'status-poor' : 'status-low';
                html += `
                    <div class="result-item">
                        <strong>${price.crop}:</strong> ${price.price}
                        <span class="status-badge ${trendClass}">${price.change}</span>
                    </div>
                `;
            });
            html += '</div>';
            resultsDiv.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading prices:', error);
        resultsDiv.innerHTML = '<div class="alert alert-error">Failed to load market prices.</div>';
    }
}

