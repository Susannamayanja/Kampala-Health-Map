// Modern Kampala Health Centers GIS Application
class HealthCentersMap {
    constructor() {
        this.map = null;
        this.markers = [];
        this.healthCenters = [];
        this.userLocation = null;
        this.currentTheme = 'light';
        
        this.init();
    }

    async init() {
        await this.loadHealthCenters();
        this.initMap();
        this.initEventListeners();
        this.renderFacilitiesList();
        this.updateStatistics();
        this.hideLoading();
    }

    // Load health centers data
    async loadHealthCenters() {
        try {
            const response = await fetch('./data/health-centers.json');
            this.healthCenters = await response.json();
        } catch (error) {
            console.error('Error loading health centers:', error);
            // Fallback data
            this.healthCenters = this.getDefaultData();
        }
    }

    // Default data in case JSON fails to load
    getDefaultData() {
        return [
            {
                id: 1,
                name: "Mulago National Referral Hospital",
                type: "hospital",
                lat: 0.3476,
                lng: 32.5825,
                contact: "+256-414-532-000",
                emergency: "+256-414-532-001",
                services: ["Emergency Care", "Surgery", "Maternity", "Pediatrics", "ICU"],
                description: "Uganda's largest public hospital and main teaching hospital",
                address: "Mulago Hill Road, Kampala",
                hours: "24/7 Emergency Services",
                hasEmergency: true
            },
            {
                id: 2,
                name: "International Hospital Kampala",
                type: "hospital",
                lat: 0.3174,
                lng: 32.6089,
                contact: "+256-414-342-000",
                emergency: "+256-414-342-111",
                services: ["Cardiology", "Oncology", "Orthopedics", "Neurology"],
                description: "Leading multi-specialty private hospital",
                address: "Namuwongo Road, Kampala",
                hours: "24/7",
                hasEmergency: true
            },
            {
                id: 3,
                name: "Kampala Hospital",
                type: "hospital",
                lat: 0.3224,
                lng: 32.5856,
                contact: "+256-414-289-600",
                services: ["General Medicine", "Surgery", "Maternity"],
                description: "Modern private healthcare facility",
                address: "Acacia Avenue, Kololo",
                hours: "24/7",
                hasEmergency: true
            },
            {
                id: 4,
                name: "Nsambya Hospital",
                type: "hospital",
                lat: 0.2856,
                lng: 32.5878,
                contact: "+256-414-267-011",
                services: ["General Practice", "Surgery", "Pediatrics"],
                description: "St. Francis Hospital Nsambya",
                address: "Nsambya Road, Kampala",
                hours: "24/7 Emergency",
                hasEmergency: true
            },
            {
                id: 5,
                name: "Kisenyi Health Center",
                type: "health-center",
                lat: 0.3158,
                lng: 32.5723,
                contact: "+256-414-235-678",
                services: ["Outpatient Care", "Maternity", "Immunization"],
                description: "Public health center serving central Kampala",
                address: "Kisenyi, Central Division",
                hours: "7:00 AM - 9:00 PM",
                hasEmergency: false
            },
            {
                id: 6,
                name: "Kiswa Health Clinic",
                type: "clinic",
                lat: 0.2987,
                lng: 32.6123,
                contact: "+256-414-567-890",
                services: ["Basic Healthcare", "Immunization", "Prenatal Care"],
                description: "Community clinic serving Kiswa area",
                address: "Kiswa, Nakawa Division",
                hours: "8:00 AM - 6:00 PM",
                hasEmergency: false
            }
        ];
    }

    // Initialize Leaflet map
    initMap() {
        this.map = L.map('map').setView([0.3476, 32.5825], 13);

        // Use standard OpenStreetMap tiles (more reliable)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(this.map);

        this.addMarkers();
    }

    // Add markers to map
    addMarkers() {
        this.healthCenters.forEach(center => {
            const icon = this.createCustomIcon(center.type);
            
            const marker = L.marker([center.lat, center.lng], { icon })
                .addTo(this.map)
                .bindPopup(this.createPopupContent(center));

            this.markers.push({
                marker,
                data: center
            });
        });
    }

    // Create custom icons based on facility type
    createCustomIcon(type) {
        const iconConfig = {
            hospital: { color: '#ef4444', icon: 'fa-hospital' },
            clinic: { color: '#06b6d4', icon: 'fa-clinic-medical' },
            'health-center': { color: '#f59e0b', icon: 'fa-first-aid' }
        };

        const config = iconConfig[type] || iconConfig.hospital;

        return L.divIcon({
            html: `
                <div class="custom-marker" style="background: ${config.color}">
                    <i class="fas ${config.icon}"></i>
                </div>
            `,
            className: 'custom-marker-container',
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });
    }

    // Create popup content
    createPopupContent(center) {
        return `
            <div class="health-popup">
                <div class="popup-header">
                    <div class="popup-title">${center.name}</div>
                    <div class="popup-type">${this.formatType(center.type)}</div>
                </div>
                <div class="popup-content">
                    <div class="popup-info">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${center.address}</span>
                    </div>
                    <div class="popup-info">
                        <i class="fas fa-phone"></i>
                        <span>${center.contact}</span>
                    </div>
                    ${center.emergency ? `
                    <div class="popup-info">
                        <i class="fas fa-ambulance"></i>
                        <span>Emergency: ${center.emergency}</span>
                    </div>
                    ` : ''}
                    <div class="popup-info">
                        <i class="fas fa-clock"></i>
                        <span>${center.hours}</span>
                    </div>
                    <div class="popup-services">
                        ${center.services.slice(0, 4).map(service => 
                            `<span class="popup-service">${service}</span>`
                        ).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // Format type for display
    formatType(type) {
        const typeMap = {
            'hospital': 'Hospital',
            'clinic': 'Medical Clinic',
            'health-center': 'Health Center'
        };
        return typeMap[type] || type;
    }

    // Initialize event listeners
    initEventListeners() {
        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => this.searchFacilities());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchFacilities();
        });

        // Location and reset buttons
        document.getElementById('locationBtn').addEventListener('click', () => this.locateUser());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetMap());

        // Filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.filterFacilities(e.target));
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Map controls
        document.querySelector('.zoom-in').addEventListener('click', () => this.map.zoomIn());
        document.querySelector('.zoom-out').addEventListener('click', () => this.map.zoomOut());
    }

    // Search facilities
    searchFacilities() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
        
        if (!searchTerm) {
            this.showNotification('Please enter a search term', 'warning');
            return;
        }

        const results = this.healthCenters.filter(center =>
            center.name.toLowerCase().includes(searchTerm) ||
            center.type.toLowerCase().includes(searchTerm) ||
            center.services.some(service => service.toLowerCase().includes(searchTerm))
        );

        if (results.length === 0) {
            this.showNotification('No facilities found matching your search', 'error');
            return;
        }

        // Close all popups and focus on first result
        this.markers.forEach(m => m.marker.closePopup());
        
        const firstResult = results[0];
        this.map.setView([firstResult.lat, firstResult.lng], 15);
        
        const foundMarker = this.markers.find(m => m.data.id === firstResult.id);
        if (foundMarker) {
            setTimeout(() => foundMarker.marker.openPopup(), 500);
        }

        this.showNotification(`Found ${results.length} facilities`, 'success');
    }

    // Locate user
    locateUser() {
        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by your browser', 'error');
            return;
        }

        const button = document.getElementById('locationBtn');
        const originalHtml = button.innerHTML;
        
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Locating...';
        button.disabled = true;

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                // Remove existing user location marker
                if (this.userLocation) {
                    this.map.removeLayer(this.userLocation);
                }

                // Add user location marker
                this.userLocation = L.marker([lat, lng])
                    .addTo(this.map)
                    .bindPopup('Your current location')
                    .openPopup();

                // Center map on user location
                this.map.setView([lat, lng], 14);

                button.innerHTML = originalHtml;
                button.disabled = false;
                
                this.showNotification('Location found successfully', 'success');
            },
            (error) => {
                let message = 'Unable to retrieve your location';
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        message = 'Location access was denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message = 'Location information unavailable';
                        break;
                    case error.TIMEOUT:
                        message = 'Location request timed out';
                        break;
                }
                
                this.showNotification(message, 'error');
                button.innerHTML = originalHtml;
                button.disabled = false;
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    }

    // Reset map view
    resetMap() {
        this.map.setView([0.3476, 32.5825], 13);
        this.markers.forEach(m => m.marker.closePopup());
        document.getElementById('searchInput').value = '';
        
        if (this.userLocation) {
            this.map.removeLayer(this.userLocation);
            this.userLocation = null;
        }

        this.showNotification('Map view reset', 'info');
    }

    // Filter facilities
    filterFacilities(clickedTab) {
        // Update active tab
        document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
        clickedTab.classList.add('active');

        const filter = clickedTab.getAttribute('data-filter');
        
        // Filter markers
        this.markers.forEach(({ marker, data }) => {
            if (filter === 'all' || data.type === filter) {
                if (!this.map.hasLayer(marker)) {
                    this.map.addLayer(marker);
                }
            } else {
                if (this.map.hasLayer(marker)) {
                    this.map.removeLayer(marker);
                }
            }
        });

        // Filter list
        this.renderFacilitiesList(filter);
    }

    // Render facilities list
    renderFacilitiesList(filter = 'all') {
        const container = document.getElementById('facilitiesList');
        const filteredCenters = filter === 'all' 
            ? this.healthCenters 
            : this.healthCenters.filter(center => center.type === filter);

        container.innerHTML = filteredCenters.map(center => `
            <div class="facility-item facility-${center.type}" 
                 onclick="window.healthMap.focusOnFacility(${center.id})">
                <div class="facility-header">
                    <div>
                        <div class="facility-name">${center.name}</div>
                    </div>
                    <div class="facility-type">${this.formatType(center.type)}</div>
                </div>
                <div class="facility-contact">
                    <i class="fas fa-phone"></i>
                    ${center.contact}
                </div>
                <div class="facility-services">
                    ${center.services.slice(0, 3).map(service => 
                        `<span class="service-tag">${service}</span>`
                    ).join('')}
                    ${center.services.length > 3 ? 
                        `<span class="service-tag">+${center.services.length - 3} more</span>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Focus on specific facility
    focusOnFacility(id) {
        const center = this.healthCenters.find(c => c.id === id);
        if (center) {
            this.map.setView([center.lat, center.lng], 16);
            const marker = this.markers.find(m => m.data.id === id);
            if (marker) {
                setTimeout(() => marker.marker.openPopup(), 300);
            }
        }
    }

    // Update statistics
    updateStatistics() {
        const total = this.healthCenters.length;
        const emergency = this.healthCenters.filter(c => c.hasEmergency).length;

        document.getElementById('totalFacilities').textContent = total;
        document.getElementById('emergencyCount').textContent = emergency;
    }

    // Toggle theme
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        this.showNotification(`${this.currentTheme === 'light' ? 'Light' : 'Dark'} theme activated`, 'info');
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Hide loading spinner
    hideLoading() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.style.opacity = '0';
            setTimeout(() => spinner.remove(), 300);
        }
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.healthMap = new HealthCentersMap();
});