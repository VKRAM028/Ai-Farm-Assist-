const API_BASE_URL = 'http://localhost:5001';

// Get weather icon based on weather code
function getWeatherIcon(weatherCode) {
    const iconMap = {
        0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
        45: '🌫️', 48: '🌫️',
        51: '🌦️', 53: '🌦️', 55: '🌦️',
        56: '🌨️', 57: '🌨️',
        61: '🌧️', 63: '🌧️', 65: '⛈️',
        66: '🌨️', 67: '🌨️',
        71: '🌨️', 73: '🌨️', 75: '❄️',
        77: '❄️', 80: '🌦️', 81: '🌧️',
        82: '⛈️', 85: '🌨️', 86: '❄️',
        95: '⛈️', 96: '⛈️', 99: '⛈️'
    };
    return iconMap[weatherCode] || '☀️';
}

// Yield Prediction Function
function calculateYield() {
    const cropType = document.getElementById('yield-crop-type')?.value;
    const soilType = document.getElementById('yield-soil-type')?.value;
    const landArea = parseFloat(document.getElementById('yield-land-area')?.value);
    
    if (!cropType || !soilType || !landArea || landArea <= 0) {
        alert('Please fill in all fields with valid values.');
        return;
    }
    
    const resultDiv = document.getElementById('yield-result');
    if (resultDiv) {
        resultDiv.classList.remove('hidden');
        resultDiv.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <div class="loading" style="margin: 0 auto 1rem;"></div>
                <p style="color: #666;">Calculating yield prediction...</p>
            </div>
        `;
    }
    
    fetch(`${API_BASE_URL}/api/predict-yield`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            crop_type: cropType,
            soil_type: soilType,
            land_area: landArea
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const resultDiv = document.getElementById('yield-result');
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <div class="yield-result-card">
                        <div class="yield-result-header">
                            <h3>
                                <i class="fas fa-chart-line"></i> Predicted Yield
                            </h3>
                            <div class="accuracy-badge">
                                ${data.accuracy}% Accuracy
                            </div>
                        </div>
                        
                        <div class="yield-value">
                            ${data.total_yield} ${data.unit}
                        </div>
                        
                        <div style="text-align: center; color: #666; margin-bottom: 1.5rem; font-size: 1.1rem;">
                            for ${data.land_area} acres of ${data.crop_type}
                        </div>
                        
                        <div class="yield-details">
                            <div class="yield-detail-item">
                                <div class="label">Yield per Acre</div>
                                <div class="value">${data.yield_per_acre} ${data.unit}</div>
                            </div>
                            <div class="yield-detail-item">
                                <div class="label">Crop Type</div>
                                <div class="value">${data.crop_type}</div>
                            </div>
                            <div class="yield-detail-item">
                                <div class="label">Soil Type</div>
                                <div class="value">${data.soil_type}</div>
                            </div>
                            <div class="yield-detail-item">
                                <div class="label">Land Area</div>
                                <div class="value">${data.land_area} acres</div>
                            </div>
                        </div>
                        
                        ${data.recommendations && data.recommendations.length > 0 ? `
                        <div style="background: #fff3e0; padding: 1rem; border-radius: 8px; margin-top: 1.5rem; border-left: 4px solid #ff9800;">
                            <h4 style="margin: 0 0 0.5rem 0; color: #e65100; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-lightbulb"></i> Recommendations
                            </h4>
                            <ul style="margin: 0; padding-left: 1.5rem; color: #5d4037;">
                                ${data.recommendations.map(rec => `<li style="margin: 0.5rem 0;">${rec}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                    </div>
                `;
            }
        } else {
            const resultDiv = document.getElementById('yield-result');
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <div style="background: #ffebee; color: #c62828; padding: 1rem; border-radius: 8px; border-left: 4px solid #c62828;">
                        <p style="margin: 0;">
                            <i class="fas fa-exclamation-triangle"></i> ${data.message || 'Error calculating yield. Please try again.'}
                        </p>
                    </div>
                `;
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        const resultDiv = document.getElementById('yield-result');
        if (resultDiv) {
            resultDiv.innerHTML = `
                <div style="background: #ffebee; color: #c62828; padding: 1rem; border-radius: 8px; border-left: 4px solid #c62828;">
                    <p style="margin: 0;">
                        <i class="fas fa-exclamation-triangle"></i> Error connecting to server. Please check your connection and try again.
                    </p>
                </div>
            `;
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Market Prices Fetch
    fetchMarketPrices();

    // Weather Fetch
    fetchWeather();

    // Load alerts mute state
    loadAlertsMuteState();

    // Start real-time alerts monitoring
    startAlertsMonitoring();

    // Initialize voice recognition
    initVoiceRecognition();

    // Initialize event listeners
    initializeEventListeners();
});

function initializeEventListeners() {
    // File Input Handler for Disease Detection
    const fileInput = document.getElementById('file-input');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileUpload);
    }

    const modalFileInput = document.getElementById('modal-file-input');
    if (modalFileInput) {
        modalFileInput.addEventListener('change', handleDiseaseUpload);
    }

    // Voice Assistant Handler
    const micBtn = document.getElementById('mic-btn');
    if (micBtn) {
        micBtn.addEventListener('click', handleVoiceCommand);
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Soil Form
    // Soil form removed - now using image-based analysis
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
    
    // If weather modal, fetch weather data
    if (modalId === 'weather-modal') {
        fetchWeatherData();
    }
    
    // If alerts modal, fetch alerts and update mute button
    if (modalId === 'alerts-modal') {
        fetchAlerts();
        updateMuteButtonUI();
    }
    
    // If voice modal, initialize voice recognition if not already done
    if (modalId === 'voice-modal') {
        if (!recognition) {
            initVoiceRecognition();
        }
        // Reset UI to idle state
        updateVoiceUI('idle');
    }
    
    // Update UI language when modal opens
    if (typeof updateUI === 'function') {
        // Small delay to ensure DOM is ready
        setTimeout(function() {
            updateUI();
            console.log('Modal opened, UI updated. Current language:', typeof currentLanguage !== 'undefined' ? currentLanguage : 'unknown');
        }, 100);
    }
}

function openDiseaseDetection() {
    openModal('disease-modal');
}

function openWeatherForecast() {
    document.getElementById('weather-modal').style.display = 'block';
    fetchWeatherData();
}

function openSoilQuality() {
    document.getElementById('soil-modal').style.display = 'block';
}

function openMarketPrices() {
    document.getElementById('market-modal').style.display = 'block';
    fetchMarketPrices();
}

// AI Chat Support removed

// Alerts Functions
let alertsCheckInterval = null;
let lastAlertsCount = 0;
let shownAlertIds = new Set();
let alertsMuted = false;

// Load mute state from localStorage
function loadAlertsMuteState() {
    const savedState = localStorage.getItem('alertsMuted');
    alertsMuted = savedState === 'true';
    updateMuteButtonUI();
}

// Save mute state to localStorage
function saveAlertsMuteState() {
    localStorage.setItem('alertsMuted', alertsMuted.toString());
}

// Toggle alerts mute/unmute
function toggleAlertsMute() {
    alertsMuted = !alertsMuted;
    saveAlertsMuteState();
    updateMuteButtonUI();
    
    // Show feedback
    const statusBanner = document.getElementById('mute-status-banner');
    if (statusBanner) {
        if (alertsMuted) {
            statusBanner.classList.remove('hidden');
            statusBanner.innerHTML = '<i class="fas fa-volume-mute"></i> <span>Alert notifications are muted</span>';
        } else {
            statusBanner.classList.add('hidden');
            // Show a brief confirmation
            statusBanner.innerHTML = '<i class="fas fa-volume-up"></i> <span>Alert notifications enabled</span>';
            statusBanner.classList.remove('hidden');
            setTimeout(() => {
                statusBanner.classList.add('hidden');
            }, 2000);
        }
    }
}

// Update mute button UI
function updateMuteButtonUI() {
    const muteBtn = document.getElementById('mute-alerts-btn');
    const muteText = document.getElementById('mute-status-text');
    const statusBanner = document.getElementById('mute-status-banner');
    
    if (muteBtn && muteText) {
        if (alertsMuted) {
            muteBtn.classList.add('muted');
            muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i> <span>Unmute</span>';
            muteBtn.title = 'Click to enable alert notifications';
            if (statusBanner) {
                statusBanner.classList.remove('hidden');
            }
        } else {
            muteBtn.classList.remove('muted');
            muteBtn.innerHTML = '<i class="fas fa-volume-up"></i> <span>Mute</span>';
            muteBtn.title = 'Click to mute alert notifications';
            if (statusBanner) {
                statusBanner.classList.add('hidden');
            }
        }
    }
}

function fetchAlerts() {
    fetch(`${API_BASE_URL}/api/alerts`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.alerts) {
                displayAlerts(data.alerts);
                
                // Check for new alerts and show notifications (only if not muted)
                if (data.alerts.length > lastAlertsCount && !alertsMuted) {
                    const newAlerts = data.alerts.slice(0, data.alerts.length - lastAlertsCount);
                    newAlerts.forEach(alert => {
                        const alertId = `${alert.crop || 'general'}-${alert.date}`;
                        if (!shownAlertIds.has(alertId)) {
                            showNotification(alert);
                            shownAlertIds.add(alertId);
                        }
                    });
                }
                lastAlertsCount = data.alerts.length;
            }
        })
        .catch(error => {
            console.error('Error fetching alerts:', error);
            const alertsList = document.getElementById('alerts-list');
            if (alertsList) {
                alertsList.innerHTML = `
                    <div style="text-align: center; padding: 2rem; color: #e74c3c;">
                        <i class="fas fa-exclamation-triangle"></i> Error loading alerts. Please try again.
                    </div>
                `;
            }
        });
}

function displayAlerts(alerts) {
    const alertsList = document.getElementById('alerts-list');
    if (!alertsList) return;
    
    if (alerts.length === 0) {
        alertsList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #666;">
                <i class="fas fa-check-circle" style="font-size: 3rem; color: #27ae60; margin-bottom: 1rem;"></i>
                <p>No new alerts at the moment.</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="alerts-container">';
    alerts.forEach((alert, index) => {
        const alertType = alert.type || 'info';
        const icon = alert.icon || '🔔';
        const typeColors = {
            'success': { bg: '#e8f5e9', border: '#4caf50', icon: '#27ae60' },
            'warning': { bg: '#fff3e0', border: '#ff9800', icon: '#f57c00' },
            'danger': { bg: '#ffebee', border: '#e74c3c', icon: '#c62828' },
            'info': { bg: '#e3f2fd', border: '#2196f3', icon: '#1976d2' }
        };
        const colors = typeColors[alertType] || typeColors['info'];
        
        html += `
            <div class="alert-item" style="background: ${colors.bg}; border-left: 4px solid ${colors.border}; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; animation: slideIn 0.3s ease-out ${index * 0.1}s both;">
                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    <div style="font-size: 2rem; flex-shrink: 0;">${icon}</div>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: #333; margin-bottom: 0.5rem; font-size: 1rem;">${alert.message}</div>
                        <div style="font-size: 0.85rem; color: #666; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-clock"></i> ${alert.date}
                            ${alert.priority ? `<span style="background: ${colors.border}; color: white; padding: 0.2rem 0.5rem; border-radius: 12px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase;">${alert.priority}</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    alertsList.innerHTML = html;
}

function showNotification(alert) {
    const toast = document.getElementById('notification-toast');
    if (!toast) return;
    
    const iconEl = toast.querySelector('.notification-icon');
    const titleEl = toast.querySelector('.notification-title');
    const messageEl = toast.querySelector('.notification-message');
    
    const alertType = alert.type || 'info';
    const icon = alert.icon || '🔔';
    const typeTitles = {
        'success': 'Price Increase',
        'warning': 'Price Decrease',
        'danger': 'Urgent Alert',
        'info': 'Farm Alert'
    };
    
    iconEl.textContent = icon;
    titleEl.textContent = typeTitles[alertType] || 'Farm Alert';
    messageEl.textContent = alert.message;
    
    // Set color based on type
    const typeColors = {
        'success': '#27ae60',
        'warning': '#f57c00',
        'danger': '#e74c3c',
        'info': '#2196f3'
    };
    toast.style.borderLeftColor = typeColors[alertType] || typeColors['info'];
    
    // Show notification
    toast.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        closeNotification();
    }, 5000);
}

function closeNotification() {
    const toast = document.getElementById('notification-toast');
    if (toast) {
        toast.classList.add('hidden');
    }
}

// Start real-time alerts monitoring
function startAlertsMonitoring() {
    // Fetch alerts immediately
    fetchAlerts();
    
    // Check for new alerts every 10 seconds
    if (alertsCheckInterval) {
        clearInterval(alertsCheckInterval);
    }
    alertsCheckInterval = setInterval(() => {
        fetchAlerts();
    }, 10000); // Check every 10 seconds
}

// Stop alerts monitoring
function stopAlertsMonitoring() {
    if (alertsCheckInterval) {
        clearInterval(alertsCheckInterval);
        alertsCheckInterval = null;
    }
}

function openYieldPrediction() {
    fetchWeather(); // Refresh yield data
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });
}

// Show detailed weather information
function showWeatherDetails() {
    const weather = window.currentWeatherData;
    if (!weather) {
        alert('Weather data not available');
        return;
    }
    
    // Format sunrise/sunset if available
    let sunriseTime = '';
    let sunsetTime = '';
    if (weather.sunrise) {
        const sunrise = new Date(weather.sunrise * 1000);
        sunriseTime = sunrise.toLocaleTimeString();
    }
    if (weather.sunset) {
        const sunset = new Date(weather.sunset * 1000);
        sunsetTime = sunset.toLocaleTimeString();
    }
    
    // Create detailed weather modal
    const detailModal = document.createElement('div');
    detailModal.id = 'weather-detail-modal';
    detailModal.className = 'modal';
    detailModal.style.display = 'block';
    detailModal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="closeModal('weather-detail-modal')">&times;</span>
            <h2><i class="fas fa-cloud-sun"></i> Detailed Weather Information</h2>
            <div style="padding: 1rem;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
                    <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem;">
                        <span>📍</span> ${weather.location}
                    </h3>
                    <div style="text-align: center; margin-bottom: 1rem;">
                        <div style="font-size: 5rem; font-weight: bold; line-height: 1; margin-bottom: 0.5rem;">
                            ${weather.temp}°C
                        </div>
                        <div style="font-size: 1.5rem; font-weight: 500; margin-bottom: 0.5rem;">
                            ${weather.description || weather.condition}
                        </div>
                        <div style="font-size: 1rem; opacity: 0.9;">
                            Feels like ${weather.feels_like || weather.temp}°C
                        </div>
                        ${weather.temp_min && weather.temp_max ? `
                        <div style="font-size: 0.9rem; opacity: 0.8; margin-top: 0.5rem;">
                            High: ${weather.temp_max}°C | Low: ${weather.temp_min}°C
                        </div>
                        ` : ''}
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-tint"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Humidity</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.humidity}%</div>
                    </div>
                    
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-wind"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Wind Speed</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.wind_speed || 0} km/h</div>
                    </div>
                    
                    ${weather.pressure ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-compress-arrows-alt"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Pressure</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.pressure} hPa</div>
                    </div>
                    ` : ''}
                    
                    ${weather.clouds !== undefined ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-cloud"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Cloud Coverage</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.clouds}%</div>
                    </div>
                    ` : ''}
                    
                    ${weather.rainfall > 0 ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-cloud-rain"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Rainfall</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.rainfall} mm</div>
                    </div>
                    ` : ''}
                    
                    ${weather.visibility ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                        <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-eye"></i></div>
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Visibility</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${weather.visibility} km</div>
                    </div>
                    ` : ''}
                </div>
                
                ${sunriseTime || sunsetTime ? `
                <div style="background: #fff3e0; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid #ff9800;">
                    <h4 style="margin: 0 0 0.5rem 0; color: #e65100;">🌅 Sun Information</h4>
                    <div style="display: flex; justify-content: space-around; color: #5d4037;">
                        ${sunriseTime ? `<div><strong>Sunrise:</strong> ${sunriseTime}</div>` : ''}
                        ${sunsetTime ? `<div><strong>Sunset:</strong> ${sunsetTime}</div>` : ''}
                    </div>
                </div>
                ` : ''}
                
                ${weather.timestamp ? `
                <div style="text-align: center; color: #666; font-size: 0.85rem; margin-top: 1rem;">
                    <i class="fas fa-clock"></i> Last updated: ${new Date(weather.timestamp * 1000).toLocaleString()}
                </div>
                ` : ''}
            </div>
        </div>
    `;
    
    document.body.appendChild(detailModal);
    
    // Close modal when clicking outside
    detailModal.onclick = function(event) {
        if (event.target === detailModal) {
            closeModal('weather-detail-modal');
        }
    };
}

// Market Prices
function fetchMarketPrices() {
    fetch(`${API_BASE_URL}/api/market-prices`)
        .then(response => response.json())
        .then(data => {
            const tableBody = document.querySelector('#market-table tbody');
            if (tableBody && data.success && data.prices) {
                tableBody.innerHTML = '';
                data.prices.forEach(item => {
                    const trendIcon = item.trend === 'up' ? '↑' : item.trend === 'down' ? '↓' : '—';
                    const trendText = item.trend === 'up' ? 'up' : item.trend === 'down' ? 'down' : 'stable';
                    const changeText = item.change > 0 ? `+${item.change}%` : item.change < 0 ? `${item.change}%` : '0%';
                    const trendClass = item.trend === 'up' ? 'trend-up' : item.trend === 'down' ? 'trend-down' : 'trend-stable';
                    
                    const row = `
                        <tr>
                            <td>
                                <div style="display: flex; align-items: center; gap: 0.75rem;">
                                    <div class="crop-icon">${item.icon || '🌾'}</div>
                                    <div>
                                        <strong style="font-size: 1rem; color: #333;">${item.crop}</strong>
                                    </div>
                                </div>
                            </td>
                            <td>
                                <div style="font-weight: 700; color: #333; font-size: 1rem;">₹${item.price}/${item.unit}</div>
                            </td>
                            <td>
                                <div class="trend-cell ${trendClass}">
                                    <span class="trend-icon">${trendIcon}</span>
                                    <span class="trend-text">${trendText}</span>
                                </div>
                            </td>
                            <td>
                                <div class="change-percentage ${trendClass}">${changeText}</div>
                            </td>
                        </tr>
                    `;
                    tableBody.innerHTML += row;
                });
                
                // Show last updated time if available
                if (data.last_updated) {
                    const table = document.getElementById('market-table');
                    if (table) {
                        const existingUpdate = table.parentElement.querySelector('.last-updated');
                        if (existingUpdate) {
                            existingUpdate.remove();
                        }
                        const updateDiv = document.createElement('div');
                        updateDiv.className = 'last-updated';
                        updateDiv.style.cssText = 'text-align: center; color: #666; font-size: 0.85rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e0e0e0;';
                        updateDiv.innerHTML = `<i class="fas fa-clock"></i> Last updated: ${data.last_updated}`;
                        table.parentElement.appendChild(updateDiv);
                    }
                }
            }
        })
        .catch(error => {
            console.error('Error fetching market prices:', error);
            const tableBody = document.querySelector('#market-table tbody');
            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 2rem; color: #e74c3c;">
                            <i class="fas fa-exclamation-triangle"></i> Error loading market prices. Please try again.
                        </td>
                    </tr>
                `;
            }
        });
}

function getTrendIcon(trend) {
    if (trend === 'up') return '↑';
    if (trend === 'down') return '↓';
    return '—';
}

// Weather Functions
function fetchWeather() {
    fetch(`${API_BASE_URL}/api/weather-yield`)
        .then(response => response.json())
        .then(data => {
            const weatherInfo = document.getElementById('weather-info');
            const yieldInfo = document.getElementById('yield-info');
            
            if (weatherInfo && data.weather) {
                weatherInfo.innerHTML = `
                    <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
                    <div class="weather-detail">
                        <i class="fas fa-temperature-high"></i>
                        <span>${data.weather.temp}°C</span>
                    </div>
                    <div class="weather-detail">
                        <i class="fas fa-tint"></i>
                        <span>${data.weather.humidity}%</span>
                    </div>
                    </div>
                    <p style="margin-top: 0.5rem;">${data.weather.condition}</p>
                `;
            }
            
            if (yieldInfo && data.yield_prediction) {
                yieldInfo.innerHTML = `<p style="margin: 0;"><strong>Prediction:</strong> ${data.yield_prediction}</p>`;
            }
        })
        .catch(error => console.error('Error fetching weather:', error));
}

function fetchWeatherData() {
    const resultDiv = document.getElementById('weather-modal-result');
    
    if (!resultDiv) {
        console.error('Weather modal result div not found');
        return;
    }
    
    // Show visible loading state
    resultDiv.innerHTML = `
        <div style="padding: 2rem; text-align: center;">
            <div class="loading" style="margin: 0 auto 1rem;"></div>
            <p style="font-size: 1.1rem; color: #666; margin: 0;">Getting your location...</p>
            <p style="font-size: 0.9rem; color: #999; margin-top: 0.5rem;">Please allow location access</p>
        </div>
    `;
    
    // Get user's location using Geolocation API
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                console.log('Location obtained:', lat, lon);
                resultDiv.innerHTML = `
                    <div style="padding: 2rem; text-align: center;">
                        <div class="loading" style="margin: 0 auto 1rem;"></div>
                        <p style="font-size: 1.1rem; color: #666; margin: 0;">📍 Location detected!</p>
                        <p style="font-size: 0.9rem; color: #999; margin-top: 0.5rem;">Fetching real-time weather data...</p>
                    </div>
                `;
                
                // Fetch weather using coordinates
                fetch(`${API_BASE_URL}/api/weather?lat=${lat}&lon=${lon}`)
                    .then(response => {
                        return response.json().then(data => {
                            if (!response.ok) {
                                // Return error data for handling
                                throw { isError: true, data: data };
                            }
                            return data;
                        });
                    })
                    .then(data => {
                        if (data.success && data.weather) {
                            const weather = data.weather;
                            
                            // Format time if available
                            let timeInfo = '';
                            if (weather.timestamp) {
                                const date = new Date(weather.timestamp * 1000);
                                timeInfo = `<div style="font-size: 0.85rem; opacity: 0.8; margin-top: 0.5rem;">Updated: ${date.toLocaleTimeString()}</div>`;
                            }
                            
                            // Get temperature value (support both temp and temperature fields)
                            const tempValue = weather.temp || weather.temperature || 0;
                            
                            // Store weather data for detailed view (ensure all fields are present)
                            window.currentWeatherData = {
                                temp: tempValue,
                                temperature: tempValue,
                                location: weather.location,
                                humidity: weather.humidity,
                                wind_speed: weather.wind_speed || 0,
                                condition: weather.condition,
                                description: weather.description || weather.condition,
                                pressure: weather.pressure,
                                feels_like: weather.feels_like || tempValue,
                                temp_min: weather.temp_min,
                                temp_max: weather.temp_max,
                                visibility: weather.visibility,
                                clouds: weather.clouds,
                                rainfall: weather.rainfall || 0,
                                sunrise: weather.sunrise,
                                sunset: weather.sunset,
                                timestamp: weather.timestamp
                            };
                            
                            resultDiv.innerHTML = `
                                <div style="padding: 1rem;">
                                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                                        <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
                                            <span>📍</span> ${weather.location}
                                        </h3>
                                        <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 0.5rem;">
                                            <span onclick="showWeatherDetails()" 
                                                  style="font-size: 4rem; font-weight: bold; line-height: 1; cursor: pointer; transition: transform 0.2s, opacity 0.2s; user-select: none;"
                                                  onmouseover="this.style.transform='scale(1.1)'; this.style.opacity='0.9'"
                                                  onmouseout="this.style.transform='scale(1)'; this.style.opacity='1'"
                                                  title="Click for detailed weather information">
                                                ${tempValue}°C
                                            </span>
                                            <div style="flex: 1;">
                                                <div style="font-size: 1.2rem; font-weight: 500; margin-bottom: 0.25rem;">${weather.description || weather.condition || 'Clear'}</div>
                                                <div style="font-size: 0.95rem; opacity: 0.9;">Feels like ${weather.feels_like || tempValue}°C</div>
                                                ${weather.temp_min && weather.temp_max ? `<div style="font-size: 0.85rem; opacity: 0.8; margin-top: 0.25rem;">H: ${weather.temp_max}° L: ${weather.temp_min}°</div>` : ''}
                                                ${timeInfo}
                                                <div style="font-size: 0.75rem; opacity: 0.7; margin-top: 0.5rem; font-style: italic;">👆 Click temperature for details</div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-tint"></i></div>
                                            <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Humidity</div>
                                            <div style="font-size: 1.3rem; font-weight: bold; color: #333;">${weather.humidity}%</div>
                                        </div>
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-wind"></i></div>
                                            <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Wind Speed</div>
                                            <div style="font-size: 1.3rem; font-weight: bold; color: #333;">${weather.wind_speed || 0} km/h</div>
                                        </div>
                                        ${weather.pressure ? `
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-compress-arrows-alt"></i></div>
                                            <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Pressure</div>
                                            <div style="font-size: 1.3rem; font-weight: bold; color: #333;">${weather.pressure} hPa</div>
                                        </div>
                                        ` : ''}
                                        ${weather.rainfall > 0 ? `
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-cloud-rain"></i></div>
                                            <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Rainfall</div>
                                            <div style="font-size: 1.3rem; font-weight: bold; color: #333;">${weather.rainfall} mm</div>
                                        </div>
                                        ` : ''}
                                        ${weather.clouds !== undefined ? `
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-cloud"></i></div>
                                            <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem; font-weight: 500;">Clouds</div>
                                            <div style="font-size: 1.3rem; font-weight: bold; color: #333;">${weather.clouds}%</div>
                                        </div>
                                        ` : ''}
                                    </div>
                                    
                                    <div style="background: #e8f5e9; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid #4caf50;">
                                        <h4 style="margin: 0 0 0.5rem 0; color: #2e7d32;">🌾 Yield Prediction</h4>
                                        <p style="margin: 0; font-size: 1.1rem; font-weight: bold; color: #1b5e20;">${data.yield_prediction}</p>
                                    </div>
                                    
                                    ${data.recommendations && data.recommendations.length > 0 ? `
                                    <div style="background: #fff3e0; padding: 1rem; border-radius: 8px; border-left: 4px solid #ff9800; margin-bottom: 1.5rem;">
                                        <h4 style="margin: 0 0 0.5rem 0; color: #e65100;">💡 Recommendations</h4>
                                        <ul style="margin: 0; padding-left: 1.5rem; color: #5d4037;">
                                            ${data.recommendations.map(rec => `<li style="margin: 0.25rem 0;">${rec}</li>`).join('')}
                                        </ul>
                                    </div>
                                    ` : ''}
                                    
                                    ${data.weekly_forecast && data.weekly_forecast.length > 0 ? `
                                    <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); margin-top: 1.5rem;">
                                        <h4 style="margin: 0 0 1.5rem 0; color: #333; font-size: 1.3rem; display: flex; align-items: center; gap: 0.5rem;">
                                            <i class="fas fa-calendar-week" style="color: #667eea;"></i> 7-Day Forecast
                                        </h4>
                                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 1rem;">
                                            ${data.weekly_forecast.map((day, index) => {
                                                const isToday = index === 0;
                                                const weatherIcon = getWeatherIcon(day.weather_code || 0);
                                                return `
                                                    <div style="background: ${isToday ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#f8f9fa'}; 
                                                                color: ${isToday ? 'white' : '#333'}; 
                                                                padding: 1rem; 
                                                                border-radius: 12px; 
                                                                text-align: center; 
                                                                transition: transform 0.2s;
                                                                cursor: pointer;
                                                                box-shadow: ${isToday ? '0 4px 12px rgba(102, 126, 234, 0.3)' : '0 2px 4px rgba(0,0,0,0.05)'};"
                                                         onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 6px 16px rgba(0,0,0,0.15)'"
                                                         onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='${isToday ? '0 4px 12px rgba(102, 126, 234, 0.3)' : '0 2px 4px rgba(0,0,0,0.05)'}'">
                                                        <div style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.5rem; opacity: ${isToday ? '1' : '0.8'};">${day.day}</div>
                                                        <div style="font-size: 0.75rem; opacity: ${isToday ? '0.9' : '0.6'}; margin-bottom: 0.75rem;">${day.date}</div>
                                                        <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">${weatherIcon}</div>
                                                        <div style="font-size: 1rem; font-weight: 700; margin-bottom: 0.25rem;">${day.temp_max}°</div>
                                                        <div style="font-size: 0.85rem; opacity: ${isToday ? '0.9' : '0.7'};">${day.temp_min}°</div>
                                                        ${isToday ? '<div style="font-size: 0.7rem; margin-top: 0.5rem; opacity: 0.9;">Today</div>' : ''}
                                                    </div>
                                                `;
                                            }).join('')}
                                        </div>
                                    </div>
                                    ` : ''}
                                </div>
                            `;
                        } else if (data.error) {
                            // API key missing or other error
                            if (data.error === 'API key required') {
                                resultDiv.innerHTML = `
                                    <div style="padding: 1.5rem; text-align: center;">
                                        <div style="background: #fff3cd; color: #856404; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid #ffc107;">
                                            <h3 style="margin: 0 0 0.5rem 0; color: #856404;">
                                                <i class="fas fa-key"></i> API Key Required
                                            </h3>
                                            <p style="margin: 0; line-height: 1.6;">${data.message || 'OpenWeatherMap API key is required for real-time weather data.'}</p>
                                        </div>
                                        <div style="background: #e7f3ff; padding: 1rem; border-radius: 8px; text-align: left; margin-bottom: 1rem;">
                                            <h4 style="margin: 0 0 0.5rem 0; color: #004085;">📝 How to Add API Key:</h4>
                                            <ol style="margin: 0; padding-left: 1.5rem; color: #004085;">
                                                <li style="margin: 0.25rem 0;">Get free API key from: <a href="https://openweathermap.org/api" target="_blank" style="color: #0066cc;">openweathermap.org/api</a></li>
                                                <li style="margin: 0.25rem 0;">Open <code>backend/.env</code> file</li>
                                                <li style="margin: 0.25rem 0;">Add: <code>OPENWEATHER_API_KEY=your_key_here</code></li>
                                                <li style="margin: 0.25rem 0;">Restart the server</li>
                                            </ol>
                                        </div>
                                        <button onclick="fetchWeatherData()" 
                                                style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                                            <i class="fas fa-redo"></i> Try Again
                                        </button>
                                    </div>
                                `;
                            } else {
                                resultDiv.innerHTML = `
                                    <div style="padding: 1.5rem; text-align: center;">
                                        <p style="color: #e74c3c; margin-bottom: 1rem; font-size: 1.1rem;">
                                            <i class="fas fa-exclamation-triangle"></i> ${data.error || 'Error Loading Weather'}
                                        </p>
                                        <p style="color: #666; margin-bottom: 1rem;">${data.message || 'Please try again or check your connection.'}</p>
                                        <button onclick="fetchWeatherData()" 
                                                style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                                            <i class="fas fa-redo"></i> Retry
                                        </button>
                                    </div>
                                `;
                            }
                        } else {
                            throw new Error('Invalid weather data received');
                        }
                    })
                    .catch(error => {
                        console.error('Error fetching weather:', error);
                        // Check if it's a structured error from backend
                        if (error.isError && error.data) {
                            const errorData = error.data;
                            if (errorData.error === 'API key required') {
                                resultDiv.innerHTML = `
                                    <div style="padding: 1.5rem; text-align: center;">
                                        <div style="background: #fff3cd; color: #856404; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid #ffc107;">
                                            <h3 style="margin: 0 0 0.5rem 0; color: #856404;">
                                                <i class="fas fa-key"></i> API Key Required
                                            </h3>
                                            <p style="margin: 0; line-height: 1.6;">${errorData.message || 'OpenWeatherMap API key is required for real-time weather data.'}</p>
                                        </div>
                                        <div style="background: #e7f3ff; padding: 1rem; border-radius: 8px; text-align: left; margin-bottom: 1rem;">
                                            <h4 style="margin: 0 0 0.5rem 0; color: #004085;">📝 How to Add API Key:</h4>
                                            <ol style="margin: 0; padding-left: 1.5rem; color: #004085;">
                                                <li style="margin: 0.25rem 0;">Get free API key from: <a href="https://openweathermap.org/api" target="_blank" style="color: #0066cc;">openweathermap.org/api</a></li>
                                                <li style="margin: 0.25rem 0;">Open <code>backend/.env</code> file</li>
                                                <li style="margin: 0.25rem 0;">Add: <code>OPENWEATHER_API_KEY=your_key_here</code></li>
                                                <li style="margin: 0.25rem 0;">Restart the server</li>
                                            </ol>
                                        </div>
                                        <button onclick="fetchWeatherData()" 
                                                style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                                            <i class="fas fa-redo"></i> Try Again
                                        </button>
                                    </div>
                                `;
                            } else {
                                resultDiv.innerHTML = `
                                    <div style="padding: 1.5rem; text-align: center;">
                                        <p style="color: #e74c3c; margin-bottom: 1rem; font-size: 1.1rem;">
                                            <i class="fas fa-exclamation-triangle"></i> ${errorData.error || 'Error Loading Weather'}
                                        </p>
                                        <p style="color: #666; margin-bottom: 1rem;">${errorData.message || 'Please try again or check your connection.'}</p>
                                        <button onclick="fetchWeatherData()" 
                                                style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                                            <i class="fas fa-redo"></i> Retry
                                        </button>
                                    </div>
                                `;
                            }
                        } else {
                            resultDiv.innerHTML = `
                                <div style="padding: 1.5rem; text-align: center;">
                                    <p style="color: #e74c3c; margin-bottom: 1rem; font-size: 1.1rem;">
                                        <i class="fas fa-exclamation-triangle"></i> Error Loading Weather
                                    </p>
                                    <p style="color: #666; margin-bottom: 1rem;">${error.message || 'Please try again or check your connection.'}</p>
                                    <button onclick="fetchWeatherData()" 
                                            style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                                        <i class="fas fa-redo"></i> Retry
                                    </button>
                                </div>
                            `;
                        }
                    });
            },
            function(error) {
                // Location access denied or error
                console.error('Geolocation error:', error);
                let geoErrorMsg = 'Location access denied. Please allow location access to get weather data.';
                if (error.code === 1) {
                    geoErrorMsg = 'Location access denied. Please allow location access in your browser settings and try again.';
                } else if (error.code === 2) {
                    geoErrorMsg = 'Location unavailable. Please check your device location settings and ensure GPS/location services are enabled.';
                } else if (error.code === 3) {
                    geoErrorMsg = 'Location request timeout. This may take a moment. Please wait and try again, or check your internet connection.';
                }
                
                resultDiv.innerHTML = `
                    <div style="padding: 1.5rem; text-align: center;">
                        <p style="color: #e74c3c; margin-bottom: 1rem; font-size: 1.1rem;">
                            <i class="fas fa-exclamation-triangle"></i> Unable to load weather data
                        </p>
                        <p style="color: #666; margin-bottom: 1rem;">${geoErrorMsg}</p>
                        <p style="color: #999; font-size: 0.9rem; margin-bottom: 1.5rem;">Weather data requires your location to provide accurate forecasts.</p>
                        <button onclick="fetchWeatherData()" 
                                style="padding: 0.75rem 1.5rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
                            <i class="fas fa-redo"></i> Retry
                        </button>
                    </div>
                `;
                
                // Don't try to fetch without location - backend requires coordinates
                return;
                
                // Old fallback code (removed - backend requires coordinates)
                fetch(`${API_BASE_URL}/api/weather`)
                    .then(response => {
                        if (!response.ok) {
                            return response.json().then(err => {
                                throw new Error(err.message || 'Weather API error');
                            });
                        }
                        return response.json();
                    })
                    .then(data => {
                        if (data.success && data.weather) {
                            const weather = data.weather;
                            resultDiv.innerHTML = `
                                <div style="padding: 1rem;">
                                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
                                        <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem;">📍 ${weather.location}</h3>
                                        <div style="display: flex; align-items: center; gap: 1rem;">
                                            <span style="font-size: 3rem; font-weight: bold;">${weather.temp}°C</span>
                                            <div>
                                                <div style="font-size: 1.1rem; font-weight: 500;">${weather.description || weather.condition}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-tint"></i></div>
                                            <div style="font-size: 0.9rem; color: #666;">Humidity</div>
                                            <div style="font-size: 1.2rem; font-weight: bold;">${weather.humidity}%</div>
                                        </div>
                                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                            <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-wind"></i></div>
                                            <div style="font-size: 0.9rem; color: #666;">Wind Speed</div>
                                            <div style="font-size: 1.2rem; font-weight: bold;">${weather.wind_speed || 0} km/h</div>
                                        </div>
                                    </div>
                                    <div style="background: #e8f5e9; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                                        <h4 style="margin: 0 0 0.5rem 0;">🌾 Yield Prediction</h4>
                                        <p style="margin: 0; font-weight: bold;">${data.yield_prediction}</p>
                                    </div>
                                    ${data.recommendations && data.recommendations.length > 0 ? `
                                    <div style="background: #fff3e0; padding: 1rem; border-radius: 8px;">
                                        <h4 style="margin: 0 0 0.5rem 0;">💡 Recommendations</h4>
                                        <ul style="margin: 0; padding-left: 1.5rem;">
                                            ${data.recommendations.map(rec => `<li style="margin: 0.25rem 0;">${rec}</li>`).join('')}
                                        </ul>
                                    </div>
                                    ` : ''}
                                </div>
                            `;
                        }
                    })
                    .catch(fallbackError => {
                        resultDiv.innerHTML = `
                            <div style="padding: 1rem; text-align: center;">
                                <p style="color: #e74c3c; margin-bottom: 1rem;">
                                    <i class="fas fa-exclamation-triangle"></i> Unable to load weather data
                                </p>
                                <p style="color: #666; margin-bottom: 1rem;">Please check your connection and try again.</p>
                                <button onclick="fetchWeatherData()" 
                                        style="padding: 0.5rem 1rem; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                    Retry
                                </button>
                            </div>
                        `;
                    });
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 300000
            }
        );
    } else {
        // Geolocation not supported - use fallback
        resultDiv.innerHTML = `
            <div style="padding: 2rem; text-align: center;">
                <div class="loading" style="margin: 0 auto 1rem;"></div>
                <p style="font-size: 1.1rem; color: #666; margin: 0;">Loading weather data...</p>
            </div>
        `;
        fetch(`${API_BASE_URL}/api/weather`)
            .then(response => response.json())
            .then(data => {
                if (data.success && data.weather) {
                    const weather = data.weather;
                    resultDiv.innerHTML = `
                        <div style="padding: 1rem;">
                            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
                                <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem;">📍 ${weather.location}</h3>
                                <div style="display: flex; align-items: center; gap: 1rem;">
                                    <span style="font-size: 3rem; font-weight: bold;">${weather.temp}°C</span>
                                    <div>
                                        <div style="font-size: 1.1rem; font-weight: 500;">${weather.description || weather.condition}</div>
                                    </div>
                                </div>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                    <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-tint"></i></div>
                                    <div style="font-size: 0.9rem; color: #666;">Humidity</div>
                                    <div style="font-size: 1.2rem; font-weight: bold;">${weather.humidity}%</div>
                                </div>
                                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                    <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-wind"></i></div>
                                    <div style="font-size: 0.9rem; color: #666;">Wind Speed</div>
                                    <div style="font-size: 1.2rem; font-weight: bold;">${weather.wind_speed || 0} km/h</div>
                                </div>
                            </div>
                            <div style="background: #e8f5e9; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                                <h4 style="margin: 0 0 0.5rem 0;">🌾 Yield Prediction</h4>
                                <p style="margin: 0; font-weight: bold;">${data.yield_prediction}</p>
                            </div>
                            ${data.recommendations && data.recommendations.length > 0 ? `
                            <div style="background: #fff3e0; padding: 1rem; border-radius: 8px;">
                                <h4 style="margin: 0 0 0.5rem 0;">💡 Recommendations</h4>
                                <ul style="margin: 0; padding-left: 1.5rem;">
                                    ${data.recommendations.map(rec => `<li style="margin: 0.25rem 0;">${rec}</li>`).join('')}
                                </ul>
                            </div>
                            ` : ''}
                        </div>
                    `;
                }
            })
            .catch(error => {
                resultDiv.innerHTML = '<p style="color: red; padding: 1rem;">Error loading weather data. Please try again.</p>';
            });
    }
}

function fetchWeatherByLocation() {
    const locationInput = document.getElementById('manual-location');
    const location = locationInput?.value;
    const resultDiv = document.getElementById('weather-modal-result');
    
    if (!location) {
        alert('Please enter a location');
        return;
    }
    
    if (resultDiv) {
        resultDiv.innerHTML = `
            <div style="padding: 2rem; text-align: center;">
                <div class="loading" style="margin: 0 auto 1rem;"></div>
                <p style="font-size: 1.1rem; color: #666; margin: 0;">Fetching weather data...</p>
            </div>
        `;
    }
    
    fetch(`${API_BASE_URL}/api/weather?location=${encodeURIComponent(location)}`)
        .then(response => response.json())
        .then(data => {
            if (resultDiv) {
                const weather = data.weather;
                resultDiv.innerHTML = `
                    <div style="padding: 1rem;">
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem;">📍 ${weather.location}</h3>
                            <div style="display: flex; align-items: center; gap: 1rem;">
                                <span style="font-size: 3rem; font-weight: bold;">${weather.temp}°C</span>
                                <div>
                                    <div style="font-size: 1.1rem; font-weight: 500;">${weather.description || weather.condition}</div>
                                </div>
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                            <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-tint"></i></div>
                                <div style="font-size: 0.9rem; color: #666;">Humidity</div>
                                <div style="font-size: 1.2rem; font-weight: bold;">${weather.humidity}%</div>
                            </div>
                            <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                <div style="color: #667eea; font-size: 1.5rem; margin-bottom: 0.5rem;"><i class="fas fa-wind"></i></div>
                                <div style="font-size: 0.9rem; color: #666;">Wind Speed</div>
                                <div style="font-size: 1.2rem; font-weight: bold;">${weather.wind_speed || 0} km/h</div>
                            </div>
                        </div>
                        <div style="background: #e8f5e9; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                            <h4 style="margin: 0 0 0.5rem 0;">🌾 Yield Prediction</h4>
                            <p style="margin: 0; font-weight: bold;">${data.yield_prediction}</p>
                        </div>
                        ${data.recommendations ? `<p><strong>Recommendations:</strong> ${data.recommendations.join(', ')}</p>` : ''}
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            if (resultDiv) resultDiv.innerHTML = '<p style="color: red;">Error fetching weather data.</p>';
        });
}

// Disease Detection
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('crop_type', 'tomato'); // Default crop type

    const resultBox = document.getElementById('disease-result');
    if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.innerHTML = '<p>Analyzing image...</p>';
    }

    fetch(`${API_BASE_URL}/api/detect-disease`, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (resultBox && data.success) {
            resultBox.innerHTML = `
                <h4>Result: ${data.disease}</h4>
                <p>Confidence: ${data.confidence}%</p>
            `;
        }
    })
    .catch(error => {
        console.error('Error:', error);
        if (resultBox) resultBox.innerHTML = '<p>Error analyzing image.</p>';
    });
}

// Preview uploaded image
function previewImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const preview = document.getElementById('image-preview');
    if (preview) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Uploaded crop image" style="max-width: 100%; max-height: 300px; border-radius: 8px; margin-top: 1rem; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">`;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
}

function analyzeDisease() {
    const fileInput = document.getElementById('disease-image');
    const cropType = document.getElementById('crop-type')?.value;
    const previewImage = document.getElementById('preview-image');
    
    if (!fileInput || !fileInput.files[0]) {
        alert(typeof t !== 'undefined' ? t('please_upload') : 'Please take or upload a photo first');
        return;
    }
    
    if (!cropType) {
        alert(typeof t !== 'undefined' ? t('please_select_crop') : 'Please select a crop type');
        return;
    }
    
    // Check if image is actually loaded
    if (!previewImage || !previewImage.src) {
        alert('Please wait for the image to load');
        return;
    }
    
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('crop_type', cropType);
    
    // Always use English
    formData.append('language', 'en');

    const resultDiv = document.getElementById('disease-result');
    const analyzeBtn = document.getElementById('analyze-btn');
    
    if (resultDiv) {
        resultDiv.classList.remove('hidden');
        const analyzingText = typeof t !== 'undefined' ? t('analyzing') : 'Analyzing image with AI...';
        resultDiv.innerHTML = `<div class="loading-container"><div class="loading"></div><p>${analyzingText}</p></div>`;
    }
    
    if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    }

    fetch(`${API_BASE_URL}/api/detect-disease`, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            const analyzeText = typeof t !== 'undefined' ? t('analyze_disease') : 'Analyze Disease';
            analyzeBtn.innerHTML = `<i class="fas fa-search"></i> <span>${analyzeText}</span>`;
        }
        
        if (data.success) {
            if (resultDiv) {
                displayDiseaseDetails(data);
            }
        } else {
            if (resultDiv) {
                const errorText = typeof t !== 'undefined' ? t('error_analyzing') : 'Error analyzing image. Please try again.';
                resultDiv.innerHTML = `<div class="error-message"><p>${errorText}</p></div>`;
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        if (analyzeBtn) {
            const analyzeText = typeof t !== 'undefined' ? t('analyze_disease') : 'Analyze Disease';
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = `<i class="fas fa-search"></i> <span>${analyzeText}</span>`;
        }
        if (resultDiv) {
            const errorText = typeof t !== 'undefined' ? t('error_connection') : 'Error connecting to server. Please check your connection and try again.';
            resultDiv.innerHTML = `<div class="error-message"><p>${errorText}</p></div>`;
        }
    });
}

// Take Photo using device camera - Real-time camera access
async function takePhoto() {
    try {
        // Check if browser supports getUserMedia
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Camera access is not supported in your browser. Please use "Upload Photo" instead.');
            return;
        }

        // Request camera access
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment', // Use back camera on mobile
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });

        // Show camera preview modal
        showCameraPreview(stream);
    } catch (error) {
        console.error('Camera access error:', error);
        if (error.name === 'NotAllowedError') {
            alert('Camera access denied. Please allow camera access in your browser settings.');
        } else if (error.name === 'NotFoundError') {
            alert('No camera found. Please use "Upload Photo" instead.');
        } else {
            alert('Error accessing camera: ' + error.message);
        }
    }
}

// Show camera preview and capture functionality
function showCameraPreview(stream) {
    // Create camera preview modal
    const cameraModal = document.createElement('div');
    cameraModal.id = 'camera-preview-modal';
    cameraModal.className = 'modal';
    cameraModal.style.display = 'block';
    cameraModal.innerHTML = `
        <div class="camera-modal-content">
            <div class="camera-header">
                <h3>Take Photo</h3>
                <button class="close-camera" onclick="closeCameraPreview()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="camera-view-container">
                <video id="camera-video" autoplay playsinline></video>
                <canvas id="camera-canvas" style="display: none;"></canvas>
            </div>
            <div class="camera-controls">
                <button class="btn-capture" onclick="capturePhoto()">
                    <i class="fas fa-camera"></i>
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(cameraModal);

    // Set video stream
    const video = document.getElementById('camera-video');
    video.srcObject = stream;
    
    // Store stream globally for cleanup
    window.cameraStream = stream;
}

// Capture photo from camera
function capturePhoto() {
    const video = document.getElementById('camera-video');
    const canvas = document.getElementById('camera-canvas');
    const fileInput = document.getElementById('disease-image');
    
    if (!video || !canvas) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw video frame to canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert canvas to blob
    canvas.toBlob(function(blob) {
        // Create file from blob
        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
        
        // Create a new FileList-like object
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;
        
        // Close camera preview
        closeCameraPreview();
        
        // Show preview in main modal
        displayCapturedImage(canvas.toDataURL('image/jpeg'));
        
        // Trigger change event
        const event = new Event('change', { bubbles: true });
        fileInput.dispatchEvent(event);
    }, 'image/jpeg', 0.95);
}

// Display captured image in preview
function displayCapturedImage(imageDataUrl) {
    const previewContainer = document.getElementById('image-preview-container');
    const previewImage = document.getElementById('preview-image');
    const cameraPreview = document.getElementById('camera-preview');
    const placeholder = cameraPreview?.querySelector('.camera-placeholder');
    
    if (previewContainer && previewImage && cameraPreview) {
        previewImage.src = imageDataUrl;
        previewContainer.style.display = 'block';
        if (placeholder) {
            placeholder.style.display = 'none';
        }
        
        // Show discard button when image is captured
        const discardBtn = document.getElementById('discard-btn');
        if (discardBtn) {
            discardBtn.style.display = 'block';
        }
    }
}

// Close camera preview and stop stream
function closeCameraPreview() {
    const cameraModal = document.getElementById('camera-preview-modal');
    if (cameraModal) {
        cameraModal.remove();
    }
    
    // Stop camera stream
    if (window.cameraStream) {
        window.cameraStream.getTracks().forEach(track => track.stop());
        window.cameraStream = null;
    }
}

// Upload Photo from device - Opens file browser
function uploadPhoto() {
    const fileInput = document.getElementById('disease-image');
    if (fileInput) {
        // Remove capture attribute to allow file selection
        fileInput.removeAttribute('capture');
        fileInput.setAttribute('accept', 'image/*');
        fileInput.click();
    }
}

// Remove uploaded image
function removeImage() {
    const previewContainer = document.getElementById('image-preview-container');
    const cameraPreview = document.getElementById('camera-preview');
    const fileInput = document.getElementById('disease-image');
    
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    if (cameraPreview) {
        const placeholder = cameraPreview.querySelector('.camera-placeholder');
        if (placeholder) {
            placeholder.style.display = 'block';
        }
    }
    if (fileInput) {
        fileInput.value = '';
    }
}

// Show custom confirmation modal
function discardAndReset() {
    const confirmModal = document.getElementById('confirm-discard-modal');
    if (confirmModal) {
        confirmModal.style.display = 'block';
    }
}

// Close confirmation modal
function closeConfirmModal() {
    const confirmModal = document.getElementById('confirm-discard-modal');
    if (confirmModal) {
        confirmModal.style.display = 'none';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const confirmModal = document.getElementById('confirm-discard-modal');
    if (confirmModal && event.target === confirmModal) {
        closeConfirmModal();
    }
});

// Confirm and execute discard
function confirmDiscard() {
    // Close the confirmation modal
    closeConfirmModal();
    
    // Remove image
    removeImage();
    
    // Reset crop selection
    const cropSelect = document.getElementById('crop-type');
    if (cropSelect) {
        cropSelect.value = '';
    }
    
    // Clear results
    const resultDiv = document.getElementById('disease-result');
    if (resultDiv) {
        resultDiv.innerHTML = '';
        resultDiv.classList.add('hidden');
    }
    
    // Reset analyze button
    const analyzeBtn = document.getElementById('analyze-btn');
    if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-search"></i> <span>Analyze Disease</span>';
    }
    
    // Hide discard button
    const discardBtn = document.getElementById('discard-btn');
    if (discardBtn) {
        discardBtn.style.display = 'none';
    }
    
    // Stop any camera streams
    if (window.cameraStream) {
        window.cameraStream.getTracks().forEach(track => track.stop());
        window.cameraStream = null;
    }
    
    // Close camera modal if open
    const cameraModal = document.getElementById('camera-preview-modal');
    if (cameraModal) {
        cameraModal.style.display = 'none';
    }
}

function handleDiseaseUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Preview the image
    const previewContainer = document.getElementById('image-preview-container');
    const previewImage = document.getElementById('preview-image');
    const cameraPreview = document.getElementById('camera-preview');
    const placeholder = cameraPreview?.querySelector('.camera-placeholder');
    
    if (previewContainer && previewImage && cameraPreview) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            previewContainer.style.display = 'block';
            if (placeholder) {
                placeholder.style.display = 'none';
            }
            
            // Show discard button when image is loaded
            const discardBtn = document.getElementById('discard-btn');
            if (discardBtn) {
                discardBtn.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    }
    
    // Auto-analyze if crop type is selected
    const cropType = document.getElementById('crop-type')?.value;
    if (cropType) {
        setTimeout(() => analyzeDisease(), 500);
    }
}

function displayDiseaseDetails(data) {
    const resultDiv = document.getElementById('disease-result');
    if (!resultDiv) return;
    
    // Show discard button when results are displayed
    const discardBtn = document.getElementById('discard-btn');
    if (discardBtn) {
        discardBtn.style.display = 'block';
    }
    
    const disease = data.disease_details;
    const crop = data.crop_info;
    const severityClass = data.severity === 'critical' ? 'severity-critical' : 
                          data.severity === 'high' ? 'severity-high' : 
                          data.severity === 'moderate' ? 'severity-moderate' : 'severity-none';
    
    let html = `
        <div class="disease-analysis">
            <!-- Detection Summary -->
            <div class="detection-summary">
                <div class="summary-header">
                    <h3><i class="fas fa-clipboard-check"></i> ${typeof t !== 'undefined' ? t('detection_results') : 'Detection Results'}</h3>
                    <span class="confidence-badge">${data.confidence}% ${typeof t !== 'undefined' ? t('confidence') : 'Confidence'}</span>
                </div>
                <div class="disease-name ${severityClass}">
                    <h2>${data.disease}</h2>
                    <span class="severity-badge ${severityClass}">${data.severity_text || disease.severity_level} ${typeof t !== 'undefined' ? t('severity') : 'Severity'}</span>
                </div>
                <p class="scientific-name"><i class="fas fa-microscope"></i> ${disease.scientific_name}</p>
            </div>
            
            <!-- Crop Category Information -->
            <div class="info-section crop-info-section">
                <h3><i class="fas fa-seedling"></i> ${typeof t !== 'undefined' ? t('crop_category_info') : 'Crop Category Information'}</h3>
                <div class="info-grid">
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('category') : 'Category'}:</strong> ${crop.name || 'N/A'}
                    </div>
                    ${crop.description ? `
                    <div class="info-item" style="grid-column: 1 / -1;">
                        <strong>${typeof t !== 'undefined' ? t('description') : 'Description'}:</strong> ${crop.description}
                    </div>
                    ` : ''}
                    ${crop.examples ? `
                    <div class="info-item" style="grid-column: 1 / -1;">
                        <strong>${typeof t !== 'undefined' ? t('examples') : 'Examples'}:</strong> ${crop.examples}
                    </div>
                    ` : ''}
                    ${crop.growing_season ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('growing_season') : 'Growing Season'}:</strong> ${crop.growing_season}
                    </div>
                    ` : ''}
                    ${crop.optimal_temperature ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('optimal_temperature') : 'Optimal Temperature'}:</strong> ${crop.optimal_temperature}
                    </div>
                    ` : ''}
                    ${crop.water_requirements ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('water_requirements') : 'Water Requirements'}:</strong> ${crop.water_requirements}
                    </div>
                    ` : ''}
                    ${crop.soil_preference ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('soil_preference') : 'Soil Preference'}:</strong> ${crop.soil_preference}
                    </div>
                    ` : ''}
                    ${crop.common_diseases ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('common_diseases') : 'Common Diseases'}:</strong> ${crop.common_diseases}
                    </div>
                    ` : ''}
                    ${crop.common_pests ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('common_pests') : 'Common Pests'}:</strong> ${crop.common_pests}
                    </div>
                    ` : ''}
                    ${crop.harvest_time ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('harvest_time') : 'Harvest Time'}:</strong> ${crop.harvest_time}
                    </div>
                    ` : ''}
                    ${crop.nutritional_value ? `
                    <div class="info-item">
                        <strong>${typeof t !== 'undefined' ? t('nutritional_value') : 'Nutritional Value'}:</strong> ${crop.nutritional_value}
                    </div>
                    ` : ''}
                    ${crop.scientific_name ? `
                    <div class="info-item">
                        <strong>Scientific Name:</strong> <em>${crop.scientific_name}</em>
                    </div>
                    ` : ''}
                    ${crop.family ? `
                    <div class="info-item">
                        <strong>Family:</strong> ${crop.family}
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <!-- Disease Description -->
            <div class="info-section">
                <h3><i class="fas fa-info-circle"></i> ${typeof t !== 'undefined' ? t('disease_description') : 'Disease Description'}</h3>
                <p class="description-text">${disease.description}</p>
            </div>
            
            <!-- Symptoms -->
            <div class="info-section">
                <h3><i class="fas fa-exclamation-triangle"></i> ${typeof t !== 'undefined' ? t('symptoms') : 'Symptoms'}</h3>
                <ul class="symptoms-list">
                    ${disease.symptoms.map(symptom => `<li><i class="fas fa-circle"></i> ${symptom}</li>`).join('')}
                </ul>
            </div>
            
            <!-- Causes -->
            <div class="info-section">
                <h3><i class="fas fa-question-circle"></i> ${typeof t !== 'undefined' ? t('causes') : 'Causes'}</h3>
                <ul class="causes-list">
                    ${disease.causes.map(cause => `<li><i class="fas fa-arrow-right"></i> ${cause}</li>`).join('')}
                </ul>
            </div>
            
            <!-- Prevention -->
            <div class="info-section prevention-section">
                <h3><i class="fas fa-shield-alt"></i> ${typeof t !== 'undefined' ? t('prevention_methods') : 'Prevention Methods'}</h3>
                <div class="prevention-grid">
                    ${disease.prevention.map((method, index) => `
                        <div class="prevention-item">
                            <div class="prevention-number">${index + 1}</div>
                            <p>${method}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Treatment -->
            <div class="info-section treatment-section">
                <h3><i class="fas fa-pills"></i> ${typeof t !== 'undefined' ? t('treatment_cure') : 'Treatment & Cure'}</h3>
                <div class="treatment-steps">
                    ${disease.treatment.map((step, index) => `
                        <div class="treatment-step">
                            <div class="step-number">Step ${index + 1}</div>
                            <div class="step-content">${step}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <!-- Affected Parts -->
            <div class="info-section">
                <h3><i class="fas fa-leaf"></i> ${typeof t !== 'undefined' ? t('affected_plant_parts') : 'Affected Plant Parts'}</h3>
                <div class="affected-parts">
                    ${disease.affected_parts.split(', ').map(part => `<span class="part-tag">${part}</span>`).join('')}
                </div>
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Voice Assistant - Real-time Speech Recognition
let recognition = null;
let isListening = false;

// Initialize Web Speech API
function initVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = function() {
            isListening = true;
            updateVoiceUI('listening');
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            console.log('Voice input:', transcript);
            updateVoiceUI('processing');
            processVoiceCommand(transcript);
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            isListening = false;
            updateVoiceUI('error', event.error);
        };
        
        recognition.onend = function() {
            isListening = false;
            updateVoiceUI('idle');
        };
    } else {
        console.warn('Speech recognition not supported in this browser');
        document.getElementById('voice-status').textContent = 'Speech recognition not supported. Please use Chrome or Edge.';
    }
}

// Start voice recognition
function startVoice() {
    if (!recognition) {
        initVoiceRecognition();
    }
    
    if (isListening) {
        stopVoice();
        return;
    }
    
    if (recognition) {
        try {
            recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            updateVoiceUI('error', 'Already listening or microphone not available');
        }
    } else {
        alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
    }
}

// Stop voice recognition
function stopVoice() {
    if (recognition && isListening) {
        recognition.stop();
        isListening = false;
        updateVoiceUI('idle');
    }
}

// Update voice UI based on state
function updateVoiceUI(state, errorMessage = '') {
    const statusEl = document.getElementById('voice-status');
    const waveEl = document.getElementById('voice-wave');
    const micBtn = document.querySelector('.mic-btn-large');
    const responseEl = document.getElementById('voice-response');
    
    if (!statusEl) return;
    
    switch(state) {
        case 'listening':
            statusEl.textContent = 'Listening... Speak now';
            statusEl.style.color = '#27ae60';
            if (waveEl) waveEl.classList.remove('hidden');
            if (micBtn) {
                micBtn.style.background = '#e74c3c';
                micBtn.innerHTML = '<i class="fas fa-stop"></i>';
            }
            if (responseEl) responseEl.classList.add('hidden');
            break;
            
        case 'processing':
            statusEl.textContent = 'Processing your request...';
            statusEl.style.color = '#f39c12';
            if (waveEl) waveEl.classList.add('hidden');
            if (micBtn) {
                micBtn.style.background = '#f39c12';
                micBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            }
            break;
            
        case 'error':
            statusEl.textContent = errorMessage || 'Error occurred. Please try again.';
            statusEl.style.color = '#e74c3c';
            if (waveEl) waveEl.classList.add('hidden');
            if (micBtn) {
                micBtn.style.background = 'var(--header-green)';
                micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            }
            break;
            
        case 'idle':
        default:
            statusEl.textContent = 'Click the microphone to speak';
            statusEl.style.color = '#666';
            if (waveEl) waveEl.classList.add('hidden');
            if (micBtn) {
                micBtn.style.background = 'var(--header-green)';
                micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            }
            break;
    }
}

// Process voice command and get response
function processVoiceCommand(text) {
    fetch(`${API_BASE_URL}/api/voice-command`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        body: JSON.stringify({ text: text })
        })
        .then(response => response.json())
        .then(data => {
        displayVoiceResponse(data.response || 'I received your message but couldn\'t process it. Please try again.');
        updateVoiceUI('idle');
    })
    .catch(error => {
        console.error('Error processing voice command:', error);
        displayVoiceResponse('Sorry, I encountered an error processing your request. Please try again.');
        updateVoiceUI('error', 'Network error');
    });
}

// Display voice response
function displayVoiceResponse(response) {
    const responseEl = document.getElementById('voice-response');
    const statusEl = document.getElementById('voice-status');
    
    if (responseEl) {
        responseEl.classList.remove('hidden');
        responseEl.innerHTML = `
            <div style="background: #e8f5e9; padding: 1.5rem; border-radius: 12px; border-left: 4px solid var(--header-green);">
                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    <div style="font-size: 2rem; flex-shrink: 0;">🤖</div>
                    <div style="flex: 1;">
                        <h4 style="margin: 0 0 0.5rem 0; color: var(--header-green); font-size: 1.1rem;">
                            <i class="fas fa-robot"></i> AI Assistant Response
                        </h4>
                        <p style="margin: 0; color: #333; line-height: 1.6; white-space: pre-wrap;">${response}</p>
                    </div>
                </div>
            </div>
        `;
        responseEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    
    // Also update status
    if (statusEl) {
        statusEl.textContent = 'Response received. Click microphone to ask another question.';
        statusEl.style.color = '#27ae60';
    }
}

// Legacy function for backward compatibility
function handleVoiceCommand(event) {
    if (event) event.stopPropagation();
    startVoice();
}

// Soil Analysis
// Soil Health Analysis Functions
let soilImageFile = null;
let soilStream = null;

// Take photo for soil analysis
async function takeSoilPhoto() {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Camera access is not supported in your browser. Please use "Upload Photo" instead.');
            return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });

        soilStream = stream;
        showSoilCameraPreview(stream);
    } catch (error) {
        console.error('Camera access error:', error);
        if (error.name === 'NotAllowedError') {
            alert('Camera access denied. Please allow camera access in your browser settings.');
        } else if (error.name === 'NotFoundError') {
            alert('No camera found. Please use "Upload Photo" instead.');
        } else {
            alert('Error accessing camera: ' + error.message);
        }
    }
}

// Show camera preview for soil
function showSoilCameraPreview(stream) {
    const cameraModal = document.createElement('div');
    cameraModal.id = 'soil-camera-preview-modal';
    cameraModal.className = 'modal';
    cameraModal.style.display = 'block';
    cameraModal.innerHTML = `
        <div class="camera-modal-content">
            <div class="camera-header">
                <h3>Take Soil Photo</h3>
                <button class="close-camera" onclick="closeSoilCameraPreview()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="camera-view-container">
                <video id="soil-camera-video" autoplay playsinline></video>
                <canvas id="soil-camera-canvas" style="display: none;"></canvas>
            </div>
            <div class="camera-controls">
                <button class="btn-capture" onclick="captureSoilPhoto()">
                    <i class="fas fa-camera"></i>
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(cameraModal);
    
    const video = document.getElementById('soil-camera-video');
    if (video) {
        video.srcObject = stream;
    }
    
    // Close when clicking outside
    cameraModal.onclick = function(event) {
        if (event.target === cameraModal) {
            closeSoilCameraPreview();
        }
    };
}

// Close soil camera preview
function closeSoilCameraPreview() {
    const modal = document.getElementById('soil-camera-preview-modal');
    if (modal) {
        modal.remove();
    }
    
    if (soilStream) {
        soilStream.getTracks().forEach(track => track.stop());
        soilStream = null;
    }
}

// Capture soil photo
function captureSoilPhoto() {
    const video = document.getElementById('soil-camera-video');
    const canvas = document.getElementById('soil-camera-canvas');
    
    if (!video || !canvas) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob((blob) => {
        if (blob) {
            soilImageFile = new File([blob], 'soil-photo.jpg', { type: 'image/jpeg' });
            displaySoilImage(URL.createObjectURL(blob));
            closeSoilCameraPreview();
        }
    }, 'image/jpeg', 0.9);
}

// Upload soil photo
function uploadSoilPhoto() {
    const fileInput = document.getElementById('soil-file-input');
    if (fileInput) {
        fileInput.click();
    }
}

// Handle soil file upload
function handleSoilUpload(event) {
    const file = event.target.files[0];
    if (file) {
        soilImageFile = file;
        const reader = new FileReader();
        reader.onload = function(e) {
            displaySoilImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }
}

// Display soil image preview
function displaySoilImage(imageSrc) {
    const previewContainer = document.getElementById('soil-image-preview-container');
    const previewImage = document.getElementById('soil-preview-image');
    const cameraPreview = document.getElementById('soil-camera-preview');
    const analyzeSection = document.getElementById('soil-analyze-section');
    const discardBtn = document.getElementById('soil-discard-btn');
    
    if (previewImage) {
        previewImage.src = imageSrc;
    }
    if (previewContainer) {
        previewContainer.style.display = 'block';
    }
    if (cameraPreview) {
        const placeholder = cameraPreview.querySelector('.camera-placeholder');
        if (placeholder) {
            placeholder.style.display = 'none';
        }
    }
    if (analyzeSection) {
        analyzeSection.style.display = 'block';
    }
    if (discardBtn) {
        discardBtn.style.display = 'block';
    }
}

// Show confirmation modal before discarding soil
function discardSoilAndReset() {
    const confirmModal = document.getElementById('confirm-soil-discard-modal');
    if (confirmModal) {
        confirmModal.style.display = 'block';
    }
}

// Close soil confirmation modal
function closeSoilConfirmModal() {
    const confirmModal = document.getElementById('confirm-soil-discard-modal');
    if (confirmModal) {
        confirmModal.style.display = 'none';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const confirmModal = document.getElementById('confirm-soil-discard-modal');
    if (confirmModal && event.target === confirmModal) {
        closeSoilConfirmModal();
    }
});

// Confirm and execute soil discard
function confirmSoilDiscard() {
    // Close the confirmation modal
    closeSoilConfirmModal();
    
    // Remove soil image
    removeSoilImage();
}

// Remove soil image
function removeSoilImage() {
    const previewContainer = document.getElementById('soil-image-preview-container');
    const cameraPreview = document.getElementById('soil-camera-preview');
    const analyzeSection = document.getElementById('soil-analyze-section');
    const resultDiv = document.getElementById('soil-result');
    const fileInput = document.getElementById('soil-file-input');
    const discardBtn = document.getElementById('soil-discard-btn');
    const analyzeBtn = document.querySelector('#soil-analyze-section .btn-analyze');
    
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    if (cameraPreview) {
        const placeholder = cameraPreview.querySelector('.camera-placeholder');
        if (placeholder) {
            placeholder.style.display = 'block';
        }
    }
    if (analyzeSection) {
        analyzeSection.style.display = 'none';
    }
    if (resultDiv) {
        resultDiv.classList.add('hidden');
        resultDiv.innerHTML = '';
    }
    if (fileInput) {
        fileInput.value = '';
    }
    if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-search"></i> <span>Analyze Soil</span>';
    }
    if (discardBtn) {
        discardBtn.style.display = 'none';
    }
    
    // Stop any camera streams
    if (soilStream) {
        soilStream.getTracks().forEach(track => track.stop());
        soilStream = null;
    }
    
    // Close camera modal if open
    const cameraModal = document.getElementById('soil-camera-preview-modal');
    if (cameraModal) {
        cameraModal.remove();
    }
    
    soilImageFile = null;
}

// Analyze soil from image
function analyzeSoilFromImage() {
    if (!soilImageFile) {
        alert('Please take or upload a soil photo first.');
        return;
    }
    
    const resultDiv = document.getElementById('soil-result');
    const analyzeBtn = document.querySelector('#soil-analyze-section .btn-analyze');
    
    if (resultDiv) {
        resultDiv.classList.remove('hidden');
        resultDiv.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <div class="loading" style="margin: 0 auto 1rem;"></div>
                <p style="color: #666;">Analyzing soil health...</p>
            </div>
        `;
    }
    
    if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Analyzing...</span>';
    }
    
    const formData = new FormData();
    formData.append('file', soilImageFile);
    
    fetch(`${API_BASE_URL}/api/analyze-soil-image`, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-search"></i> <span>Analyze Soil</span>';
        }
        
        if (data.success) {
            displaySoilResults(data);
        } else {
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <div style="padding: 1rem; background: #ffebee; border-left: 4px solid #e74c3c; border-radius: 8px; color: #c62828;">
                        <p><i class="fas fa-exclamation-triangle"></i> ${data.message || 'Error analyzing soil. Please try again.'}</p>
                    </div>
                `;
            }
        }
    })
    .catch(error => {
        console.error('Error analyzing soil:', error);
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-search"></i> <span>Analyze Soil</span>';
        }
        if (resultDiv) {
            resultDiv.innerHTML = `
                <div style="padding: 1rem; background: #ffebee; border-left: 4px solid #e74c3c; border-radius: 8px; color: #c62828;">
                    <p><i class="fas fa-exclamation-triangle"></i> Error connecting to server. Please try again.</p>
                </div>
            `;
        }
    });
}

// Display soil analysis results
function displaySoilResults(data) {
    const resultDiv = document.getElementById('soil-result');
    if (!resultDiv) return;
    
    const healthScore = data.health_score || 0;
    const healthStatus = data.health_status || 'Unknown';
    const analysis = data.analysis || {};
    const recommendations = data.recommendations || [];
    const issues = data.issues || [];
    
    let statusColor = '#27ae60';
    let statusBg = '#e8f5e9';
    if (healthScore < 40) {
        statusColor = '#e74c3c';
        statusBg = '#ffebee';
    } else if (healthScore < 60) {
        statusColor = '#f39c12';
        statusBg = '#fff3e0';
    }
    
    let html = `
        <div style="background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 1.5rem;">
                <div style="background: ${statusBg}; border-radius: 50%; width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; border: 4px solid ${statusColor};">
                    <span style="font-size: 2.5rem; font-weight: bold; color: ${statusColor};">${healthScore}</span>
                </div>
                <h3 style="margin: 0; color: ${statusColor}; font-size: 1.5rem;">${healthStatus} Health</h3>
            </div>
            
            <div style="margin-bottom: 1.5rem;">
                <h4 style="margin: 0 0 1rem 0; color: #333; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-chart-bar"></i> Soil Analysis
                </h4>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    ${analysis.ph ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem;">pH Level</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${analysis.ph.value}</div>
                        <div style="font-size: 0.75rem; color: ${analysis.ph.status === 'optimal' ? '#27ae60' : '#f39c12'}; margin-top: 0.25rem;">
                            ${analysis.ph.status === 'optimal' ? '✓ Optimal' : '⚠ Needs Attention'}
                        </div>
                    </div>
                    ` : ''}
                    ${analysis.nitrogen ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem;">Nitrogen</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${analysis.nitrogen.value} mg/kg</div>
                        <div style="font-size: 0.75rem; color: ${analysis.nitrogen.status === 'optimal' ? '#27ae60' : analysis.nitrogen.status === 'low' ? '#e74c3c' : '#f39c12'}; margin-top: 0.25rem;">
                            ${analysis.nitrogen.status === 'optimal' ? '✓ Optimal' : analysis.nitrogen.status === 'low' ? '⚠ Low' : '⚠ Moderate'}
                        </div>
                    </div>
                    ` : ''}
                    ${analysis.phosphorus ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem;">Phosphorus</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${analysis.phosphorus.value} mg/kg</div>
                        <div style="font-size: 0.75rem; color: ${analysis.phosphorus.status === 'optimal' ? '#27ae60' : analysis.phosphorus.status === 'low' ? '#e74c3c' : '#f39c12'}; margin-top: 0.25rem;">
                            ${analysis.phosphorus.status === 'optimal' ? '✓ Optimal' : analysis.phosphorus.status === 'low' ? '⚠ Low' : '⚠ Moderate'}
                        </div>
                    </div>
                    ` : ''}
                    ${analysis.potassium ? `
                    <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                        <div style="font-size: 0.85rem; color: #666; margin-bottom: 0.25rem;">Potassium</div>
                        <div style="font-size: 1.5rem; font-weight: bold; color: #333;">${analysis.potassium.value} mg/kg</div>
                        <div style="font-size: 0.75rem; color: ${analysis.potassium.status === 'optimal' ? '#27ae60' : analysis.potassium.status === 'low' ? '#e74c3c' : '#f39c12'}; margin-top: 0.25rem;">
                            ${analysis.potassium.status === 'optimal' ? '✓ Optimal' : analysis.potassium.status === 'low' ? '⚠ Low' : '⚠ Moderate'}
                        </div>
                    </div>
                    ` : ''}
                </div>
            </div>
            
            ${issues.length > 0 ? `
            <div style="background: #fff3e0; border-left: 4px solid #f39c12; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <h4 style="margin: 0 0 0.5rem 0; color: #e65100; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-exclamation-triangle"></i> Issues Detected
                </h4>
                <ul style="margin: 0; padding-left: 1.5rem; color: #5d4037;">
                    ${issues.map(issue => `<li style="margin: 0.5rem 0;">${issue}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
            
            ${recommendations.length > 0 ? `
            <div style="background: #e8f5e9; border-left: 4px solid #27ae60; padding: 1rem; border-radius: 8px;">
                <h4 style="margin: 0 0 0.5rem 0; color: #2e7d32; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-lightbulb"></i> Recommendations
                </h4>
                <ul style="margin: 0; padding-left: 1.5rem; color: #1b5e20;">
                    ${recommendations.map(rec => `<li style="margin: 0.5rem 0;">${rec}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
        </div>
    `;
    
    resultDiv.innerHTML = html;
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Legacy function for backward compatibility
function analyzeSoil(event) {
    if (event) event.preventDefault();
    
    const ph = parseFloat(document.getElementById('soil-ph')?.value || 7.0);
    const nitrogen = parseFloat(document.getElementById('soil-nitrogen')?.value || 20);
    const phosphorus = parseFloat(document.getElementById('soil-phosphorus')?.value || 15);
    const potassium = parseFloat(document.getElementById('soil-potassium')?.value || 200);
    const location = document.getElementById('soil-location')?.value || '';
    
    const resultDiv = document.getElementById('soil-modal-result');
    if (resultDiv) {
        resultDiv.innerHTML = '<div class="loading"></div> Analyzing soil...';
    }

    fetch(`${API_BASE_URL}/api/soil-analysis`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            ph: ph,
            nitrogen: nitrogen,
            phosphorus: phosphorus,
            potassium: potassium,
            organic_matter: 3.0,
            location: location
        })
    })
    .then(response => response.json())
    .then(data => {
        if (resultDiv && data.success) {
            const analysis = data.analysis || {};
            resultDiv.innerHTML = `
                <div>
                    <h3>Soil Health Analysis</h3>
                    <p><strong>Health Score:</strong> ${data.health_score}%</p>
                    <p><strong>Status:</strong> ${data.health_status}</p>
                    <hr style="margin: 1rem 0; border: none; border-top: 1px solid #e0e0e0;">
                    <h4>Detailed Analysis</h4>
                    <p><strong>pH Level:</strong> ${analysis.ph?.value || ph} (${analysis.ph?.status || 'optimal'})</p>
                    <p><strong>Nitrogen:</strong> ${analysis.nitrogen?.value || nitrogen} ppm (${analysis.nitrogen?.status || 'optimal'})</p>
                    <p><strong>Phosphorus:</strong> ${analysis.phosphorus?.value || phosphorus} ppm (${analysis.phosphorus?.status || 'optimal'})</p>
                    <p><strong>Potassium:</strong> ${analysis.potassium?.value || potassium} ppm (${analysis.potassium?.status || 'optimal'})</p>
                    ${data.issues && data.issues.length > 0 ? `
                        <hr style="margin: 1rem 0; border: none; border-top: 1px solid #e0e0e0;">
                        <h4>Issues Detected</h4>
                        <ul>${data.issues.map(issue => `<li>${issue}</li>`).join('')}</ul>
                    ` : ''}
                    ${data.recommendations && data.recommendations.length > 0 ? `
                        <hr style="margin: 1rem 0; border: none; border-top: 1px solid #e0e0e0;">
                        <h4>Recommendations</h4>
                        <ul>${data.recommendations.map(rec => `<li>${rec}</li>`).join('')}</ul>
                    ` : ''}
                </div>
            `;
        }
    })
    .catch(error => {
        console.error('Error:', error);
        if (resultDiv) resultDiv.innerHTML = '<p style="color: red;">Error analyzing soil.</p>';
    });
}

// Authentication
function showLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function showRegister() {
    document.getElementById('registerModal').style.display = 'block';
}

function handleLogin(event) {
    if (event) event.preventDefault();
    
    const username = document.getElementById('loginUsername')?.value;
    const password = document.getElementById('loginPassword')?.value;
    
    if (!username || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Login successful! Redirecting to dashboard...');
            closeModal('loginModal');
            window.location.href = '/dashboard';
        } else {
            alert(data.message || 'Login failed. Please check your credentials.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    });
}

function handleRegister(event) {
    if (event) event.preventDefault();
    
    const fullName = document.getElementById('regFullName')?.value;
    const username = document.getElementById('regUsername')?.value;
    const email = document.getElementById('regEmail')?.value;
    const password = document.getElementById('regPassword')?.value;
    
    if (!fullName || !username || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fullName, username, email, password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Registration successful! Please login.');
            closeModal('registerModal');
            showLogin();
        } else {
            alert(data.message || 'Registration failed. Please try again.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    });
}

// Helper function
function triggerFileInput() {
    document.getElementById('file-input')?.click();
}
