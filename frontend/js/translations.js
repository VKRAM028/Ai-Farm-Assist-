// Translation Dictionary
const translations = {
    'en': {
        // Header
        'app_name': 'AgriAI',
        'disease_detector': 'Disease Detector',
        'take_photo': 'Take Photo',
        'upload_photo': 'Upload Photo',
        'select_crop_type': 'Select Crop Type',
        'analyze_disease': 'Analyze Disease',
        'take_clear_photo': 'Take a clear photo of the affected leaf',
        'select_crop_placeholder': '-- Select Crop Type --',
        'vegetable': '🥬 Vegetable',
        'fruit': '🍎 Fruit',
        'grain': '🌾 Grain',
        'legume': '🫘 Legume',
        'spice': '🌶️ Spice',
        'herb': '🌿 Herb',
        'flower': '🌸 Flower',
        'tree': '🌳 Tree',
        'shrub': '🌿 Shrub',
        'tuber': '🥔 Tuber',
        // Disease Detection Results
        'detection_results': 'Detection Results',
        'confidence': 'Confidence',
        'severity': 'Severity',
        'crop_category_info': 'Crop Category Information',
        'category': 'Category',
        'description': 'Description',
        'examples': 'Examples',
        'growing_season': 'Growing Season',
        'optimal_temperature': 'Optimal Temperature',
        'water_requirements': 'Water Requirements',
        'soil_preference': 'Soil Preference',
        'common_diseases': 'Common Diseases',
        'common_pests': 'Common Pests',
        'harvest_time': 'Harvest Time',
        'nutritional_value': 'Nutritional Value',
        'disease_description': 'Disease Description',
        'symptoms': 'Symptoms',
        'causes': 'Causes',
        'prevention_methods': 'Prevention Methods',
        'treatment_cure': 'Treatment & Cure',
        'affected_plant_parts': 'Affected Plant Parts',
        'analyzing': 'Analyzing image with AI...',
        'please_upload': 'Please take or upload a photo first',
        'please_select_crop': 'Please select a crop type',
        'error_analyzing': 'Error analyzing image. Please try again.',
        'error_connection': 'Error connecting to server. Please check your connection and try again.'
    },
    'hi': {
        // Header
        'app_name': 'AgriAI',
        'disease_detector': 'रोग पहचानकर्ता',
        'take_photo': 'फोटो लें',
        'upload_photo': 'फोटो अपलोड करें',
        'select_crop_type': 'फसल प्रकार चुनें',
        'analyze_disease': 'रोग का विश्लेषण करें',
        'take_clear_photo': 'प्रभावित पत्ती की स्पष्ट फोटो लें',
        'select_crop_placeholder': '-- फसल प्रकार चुनें --',
        'vegetable': '🥬 सब्जी',
        'fruit': '🍎 फल',
        'grain': '🌾 अनाज',
        'legume': '🫘 दाल',
        'spice': '🌶️ मसाला',
        'herb': '🌿 जड़ी बूटी',
        'flower': '🌸 फूल',
        'tree': '🌳 पेड़',
        'shrub': '🌿 झाड़ी',
        'tuber': '🥔 कंद',
        // Disease Detection Results
        'detection_results': 'पहचान परिणाम',
        'confidence': 'विश्वसनीयता',
        'severity': 'गंभीरता',
        'crop_category_info': 'फसल श्रेणी जानकारी',
        'category': 'श्रेणी',
        'description': 'विवरण',
        'examples': 'उदाहरण',
        'growing_season': 'उगाने का मौसम',
        'optimal_temperature': 'इष्टतम तापमान',
        'water_requirements': 'पानी की आवश्यकता',
        'soil_preference': 'मिट्टी की प्राथमिकता',
        'common_diseases': 'सामान्य रोग',
        'common_pests': 'सामान्य कीट',
        'harvest_time': 'फसल कटाई का समय',
        'nutritional_value': 'पोषण मूल्य',
        'disease_description': 'रोग का विवरण',
        'symptoms': 'लक्षण',
        'causes': 'कारण',
        'prevention_methods': 'रोकथाम के तरीके',
        'treatment_cure': 'उपचार और इलाज',
        'affected_plant_parts': 'प्रभावित पौधे के भाग',
        'analyzing': 'AI के साथ छवि का विश्लेषण कर रहे हैं...',
        'please_upload': 'कृपया पहले एक फोटो लें या अपलोड करें',
        'please_select_crop': 'कृपया फसल प्रकार चुनें',
        'error_analyzing': 'छवि का विश्लेषण करने में त्रुटि। कृपया पुनः प्रयास करें।',
        'error_connection': 'सर्वर से कनेक्ट करने में त्रुटि। कृपया अपना कनेक्शन जांचें और पुनः प्रयास करें।'
    },
    'es': {
        // Header
        'app_name': 'AgriAI',
        'disease_detector': 'Detector de Enfermedades',
        'take_photo': 'Tomar Foto',
        'upload_photo': 'Subir Foto',
        'select_crop_type': 'Seleccionar Tipo de Cultivo',
        'analyze_disease': 'Analizar Enfermedad',
        'take_clear_photo': 'Tome una foto clara de la hoja afectada',
        'select_crop_placeholder': '-- Seleccionar Tipo de Cultivo --',
        'vegetable': '🥬 Verdura',
        'fruit': '🍎 Fruta',
        'grain': '🌾 Grano',
        'legume': '🫘 Legumbre',
        'spice': '🌶️ Especia',
        'herb': '🌿 Hierba',
        'flower': '🌸 Flor',
        'tree': '🌳 Árbol',
        'shrub': '🌿 Arbusto',
        'tuber': '🥔 Tubérculo',
        // Disease Detection Results
        'detection_results': 'Resultados de Detección',
        'confidence': 'Confianza',
        'severity': 'Severidad',
        'crop_category_info': 'Información de Categoría de Cultivo',
        'category': 'Categoría',
        'description': 'Descripción',
        'examples': 'Ejemplos',
        'growing_season': 'Temporada de Crecimiento',
        'optimal_temperature': 'Temperatura Óptima',
        'water_requirements': 'Requisitos de Agua',
        'soil_preference': 'Preferencia de Suelo',
        'common_diseases': 'Enfermedades Comunes',
        'common_pests': 'Plagas Comunes',
        'harvest_time': 'Tiempo de Cosecha',
        'nutritional_value': 'Valor Nutricional',
        'disease_description': 'Descripción de la Enfermedad',
        'symptoms': 'Síntomas',
        'causes': 'Causas',
        'prevention_methods': 'Métodos de Prevención',
        'treatment_cure': 'Tratamiento y Cura',
        'affected_plant_parts': 'Partes Afectadas de la Planta',
        'analyzing': 'Analizando imagen con IA...',
        'please_upload': 'Por favor, tome o suba una foto primero',
        'please_select_crop': 'Por favor, seleccione un tipo de cultivo',
        'error_analyzing': 'Error al analizar la imagen. Por favor, intente nuevamente.',
        'error_connection': 'Error al conectar con el servidor. Por favor, verifique su conexión e intente nuevamente.'
    }
};

// Current language - fixed to English
let currentLanguage = 'en';

// Translation function
function t(key) {
    const lang = currentLanguage || 'en';
    const translation = translations[lang] && translations[lang][key] 
        ? translations[lang][key] 
        : (translations['en'][key] || key);
    
    // Debug logging for analyze_disease
    if (key === 'analyze_disease') {
        console.log('t() called for analyze_disease | Current lang:', lang, '| Translation:', translation);
    }
    
    return translation;
}

// Change language
function changeLanguage(lang) {
    console.log('changeLanguage called with:', lang, 'Current:', currentLanguage);
    
    // Validate language code
    if (!['en', 'hi', 'es'].includes(lang)) {
        console.error('Invalid language code:', lang);
        return;
    }
    
    // Only update if language actually changed
    if (currentLanguage === lang) {
        console.log('Language already set to', lang);
        return;
    }
    
    currentLanguage = lang;
    localStorage.setItem('selectedLanguage', lang);
    
    console.log('Language set to:', currentLanguage);
    
    // Update language selector dropdown to match (without triggering change event)
    const langSelect = document.querySelector('.language-select');
    if (langSelect) {
        // Temporarily remove event listener to prevent loop
        const currentValue = langSelect.value;
        if (lang === 'hi' && currentValue !== 'Hindi') {
            langSelect.value = 'Hindi';
        } else if (lang === 'es' && currentValue !== 'Spanish') {
            langSelect.value = 'Spanish';
        } else if (lang === 'en' && currentValue !== 'English') {
            langSelect.value = 'English';
        }
    }
    
    // Update all UI elements
    updateUI();
    
    console.log('UI updated. Current language:', currentLanguage, 'Analyze button should show:', t('analyze_disease'));
}

// Update UI with translations
function updateUI() {
    // Update disease detector modal
    const diseaseTitle = document.querySelector('#disease-modal .disease-title');
    if (diseaseTitle) {
        diseaseTitle.innerHTML = `<i class="fas fa-camera"></i> ${t('disease_detector')}`;
    }
    
    // Update buttons
    const takePhotoBtn = document.querySelector('.btn-take-photo');
    if (takePhotoBtn) {
        takePhotoBtn.innerHTML = `<i class="fas fa-camera"></i> ${t('take_photo')}`;
    }
    
    const uploadPhotoBtn = document.querySelector('.btn-upload-photo');
    if (uploadPhotoBtn) {
        uploadPhotoBtn.innerHTML = `<i class="fas fa-upload"></i> ${t('upload_photo')}`;
    }
    
    // Update instruction text
    const instructionText = document.querySelector('.capture-instruction');
    if (instructionText) {
        instructionText.textContent = t('take_clear_photo');
    }
    
    // Update crop selection label
    const cropLabel = document.querySelector('.crop-label');
    if (cropLabel) {
        cropLabel.innerHTML = `<i class="fas fa-seedling"></i> ${t('select_crop_type')}`;
    }
    
    // Update crop select options
    const cropSelect = document.getElementById('crop-type');
    if (cropSelect) {
        const options = cropSelect.querySelectorAll('option');
        options.forEach(option => {
            const value = option.value;
            if (value && translations[currentLanguage][value]) {
                option.textContent = translations[currentLanguage][value];
            }
        });
        // Update placeholder
        if (options[0]) {
            options[0].textContent = t('select_crop_placeholder');
        }
    }
    
    // Update analyze button
    const analyzeBtn = document.getElementById('analyze-btn');
    if (analyzeBtn) {
        const analyzeText = t('analyze_disease');
        analyzeBtn.innerHTML = `<i class="fas fa-search"></i> ${analyzeText}`;
        console.log('✅ Analyze button updated to:', analyzeText, '| Language code:', currentLanguage);
    } else {
        console.log('⚠️ Analyze button not found');
    }
}

// Initialize language on page load - always English
function initLanguage() {
    // Always use English
    currentLanguage = 'en';
    
    // Update UI with English translations
    updateUI();
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLanguage);
} else {
    initLanguage();
}

