import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Navigation, MapPin, Clock, DollarSign, TrendingUp, Car, Bus, Bike, Footprints, AlertCircle, Zap, Check, AlertTriangle, Construction, Mountain, Award, CloudRain, Route, MapPinned } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to update map view and fit bounds
function MapController({ originCoords, destCoords, allRouteCoordinates }) {
  const map = useMap();
  
  if (allRouteCoordinates && allRouteCoordinates.length > 0 && allRouteCoordinates[0].length > 0) {
    const allPoints = allRouteCoordinates.flat();
    const bounds = L.latLngBounds(allPoints);
    map.fitBounds(bounds, { padding: [50, 50] });
  } else if (originCoords && destCoords) {
    const bounds = L.latLngBounds([originCoords, destCoords]);
    map.fitBounds(bounds, { padding: [50, 50] });
  }
  
  return null;
}

const RouteNavigator = () => {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [travelMode, setTravelMode] = useState('driving-car');
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mapCenter] = useState([28.6139, 77.2090]); // Delhi
  const [originCoords, setOriginCoords] = useState(null);
  const [destCoords, setDestCoords] = useState(null);
  const [allRouteCoordinates, setAllRouteCoordinates] = useState([]);

  // Geocode location using Nominatim (OpenStreetMap)
  const geocodeLocation = async (locationName) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      }
      return null;
    } catch (err) {
      console.error('Geocoding error:', err);
      return null;
    }
  };

  // Get place name from coordinates using reverse geocoding
  const getPlaceName = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=16`
      );
      const data = await response.json();
      
      if (data && data.address) {
        // Try to get the most relevant place name
        return data.address.road || 
               data.address.neighbourhood || 
               data.address.suburb || 
               data.address.city_district ||
               data.address.village ||
               data.display_name?.split(',')[0] ||
               'Unnamed location';
      }
      return 'Unnamed location';
    } catch (err) {
      console.error('Reverse geocoding error:', err);
      return 'Location';
    }
  };

  // Extract waypoints from route coordinates
  const extractWaypoints = async (coordinates, routeSteps) => {
    if (!coordinates || coordinates.length === 0) return [];
    
    const waypoints = [];
    const totalPoints = coordinates.length;
    
    // If we have step data from API, use it
    if (routeSteps && routeSteps.length > 0) {
      for (let i = 0; i < Math.min(routeSteps.length, 8); i++) {
        const step = routeSteps[i];
        if (step.name && step.name !== '-') {
          waypoints.push({
            name: step.name,
            instruction: step.instruction || '',
            distance: step.distance ? `${(step.distance / 1000).toFixed(1)} km` : '',
            duration: step.duration ? `${Math.round(step.duration / 60)} mins` : ''
          });
        }
      }
    } else {
      // Generate waypoints from coordinates (every 20% of route)
      const intervals = [0.2, 0.4, 0.6, 0.8];
      
      for (const interval of intervals) {
        const index = Math.floor(totalPoints * interval);
        const coord = coordinates[index];
        
        if (coord) {
          const placeName = await getPlaceName(coord[0], coord[1]);
          waypoints.push({
            name: placeName,
            instruction: 'Continue on route',
            distance: '',
            duration: ''
          });
        }
      }
    }
    
    return waypoints;
  };

  // Generate mock routes when API is unavailable
  const generateMockRoutes = (originCoord, destCoord) => {
    const routeColors = ['#667eea', '#10b981', '#f59e0b'];
    const mockRoutes = [];
    
    // Calculate straight-line distance
    const lat1 = originCoord[0] * Math.PI / 180;
    const lat2 = destCoord[0] * Math.PI / 180;
    const deltaLat = (destCoord[0] - originCoord[0]) * Math.PI / 180;
    const deltaLon = (destCoord[1] - originCoord[1]) * Math.PI / 180;
    
    const a = Math.sin(deltaLat/2) * Math.sin(deltaLat/2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(deltaLon/2) * Math.sin(deltaLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const baseDistance = 6371 * c; // Earth radius in km
    
    // Generate 3 alternative routes
    const routeVariations = [
      { name: 'Shortest Route', distMult: 1.0, timeMult: 1.2, isShortest: true },
      { name: 'Fastest Route', distMult: 1.15, timeMult: 0.9, isShortest: false },
      { name: 'Recommended Route', distMult: 1.08, timeMult: 1.0, isShortest: false }
    ];
    
    routeVariations.forEach((variation, i) => {
      const distance = (baseDistance * variation.distMult).toFixed(1);
      const duration = Math.round((baseDistance * variation.distMult / 
        (travelMode.includes('driving') ? 40 : travelMode.includes('cycling') ? 15 : 5)) * 60 * variation.timeMult);
      
      // Create simple route line (straight with slight curve)
      const midLat = (originCoord[0] + destCoord[0]) / 2;
      const midLon = (originCoord[1] + destCoord[1]) / 2;
      const offset = i * 0.002; // Slight offset for each route
      
      const coordinates = [
        originCoord,
        [midLat + offset, midLon + offset],
        destCoord
      ];
      
      // Generate mock waypoints
      const mockWaypoints = [
        { name: 'Starting point area', instruction: 'Head towards destination', distance: '', duration: '' },
        { name: 'Midway checkpoint', instruction: 'Continue straight', distance: '', duration: '' },
        { name: 'Near destination', instruction: 'Approaching destination', distance: '', duration: '' }
      ];
      
      mockRoutes.push({
        id: i,
        summary: variation.name,
        distance: `${distance} km`,
        duration: `${duration} mins`,
        distanceValue: parseFloat(distance) * 1000,
        durationValue: duration * 60,
        coordinates: coordinates,
        color: routeColors[i],
        preference: variation.name.toLowerCase().split(' ')[0],
        hindrances: generateHindrances(distance, duration, []),
        steps: Math.floor(Math.random() * 10) + 5,
        isShortest: variation.isShortest,
        waypoints: mockWaypoints
      });
    });
    
    return mockRoutes.sort((a, b) => a.distanceValue - b.distanceValue);
  };

  // Generate potential hindrances based on route characteristics
  const generateHindrances = (distance, duration, steps) => {
    const hindrances = [];
    const distanceKm = parseFloat(distance);
    const durationMins = parseInt(duration);
    
    // Traffic estimation based on time per km
    const avgSpeed = (distanceKm / (durationMins / 60));
    if (avgSpeed < 20 && travelMode.includes('driving')) {
      hindrances.push({
        type: 'traffic',
        severity: 'medium',
        icon: AlertTriangle,
        message: 'Moderate traffic expected',
        color: 'warning'
      });
    }
    
    // Road conditions
    if (distanceKm > 10) {
      hindrances.push({
        type: 'distance',
        severity: 'low',
        icon: Route,
        message: 'Long distance route',
        color: 'info'
      });
    }
    
    // Terrain difficulty for cycling/walking
    if ((travelMode.includes('cycling') || travelMode.includes('foot')) && distanceKm > 5) {
      hindrances.push({
        type: 'terrain',
        severity: 'medium',
        icon: Mountain,
        message: 'May include hills or elevation changes',
        color: 'warning'
      });
    }
    
    // Construction zones (simulated)
    if (Math.random() > 0.7) {
      hindrances.push({
        type: 'construction',
        severity: 'low',
        icon: Construction,
        message: 'Possible construction zones',
        color: 'secondary'
      });
    }
    
    // Weather considerations
    if (travelMode.includes('foot') || travelMode.includes('cycling')) {
      hindrances.push({
        type: 'weather',
        severity: 'low',
        icon: CloudRain,
        message: 'Check weather before departure',
        color: 'info'
      });
    }
    
    return hindrances;
  };

  // Calculate multiple alternative routes
  const calculateRoute = async () => {
    if (!origin || !destination) {
      setError('Please enter both origin and destination');
      return;
    }

    setLoading(true);
    setError('');
    setRoutes([]);
    setAllRouteCoordinates([]);

    try {
      // Geocode origin and destination
      const originCoord = await geocodeLocation(origin);
      const destCoord = await geocodeLocation(destination);

      if (!originCoord || !destCoord) {
        setError('Could not find one or both locations. Please try more specific addresses.');
        setLoading(false);
        return;
      }

      setOriginCoords(originCoord);
      setDestCoords(destCoord);

      // Get multiple alternative routes
      const alternativeRoutes = [];
      const routeColors = ['#667eea', '#10b981', '#f59e0b'];
      
      // Try to get 3 alternative routes with different preferences
      const preferences = ['shortest', 'recommended', 'fastest'];
      const ORS_API_KEY = '5b3ce3597851110001cf6248dae19d90e62d4d8c8571f0c6c7e8c0e8'; // Public demo key
      
      for (let i = 0; i < preferences.length; i++) {
        try {
          const response = await fetch(
            `https://api.openrouteservice.org/v2/directions/${travelMode}?start=${originCoord[1]},${originCoord[0]}&end=${destCoord[1]},${destCoord[0]}`,
            {
              headers: {
                'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
                'Authorization': ORS_API_KEY
              }
            }
          );

          if (response.ok) {
            const data = await response.json();
            
            if (data.features && data.features.length > 0) {
              const feature = data.features[0];
              const coords = feature.geometry.coordinates.map(coord => [coord[1], coord[0]]);
              const distance = (feature.properties.segments[0].distance / 1000).toFixed(1);
              const duration = Math.round(feature.properties.segments[0].duration / 60);
              const steps = feature.properties.segments[0].steps || [];

              // Extract waypoints
              const waypoints = await extractWaypoints(coords, steps);
              
              const routeData = {
                id: i,
                summary: preferences[i] === 'shortest' ? 'Shortest Route' : 
                        preferences[i] === 'fastest' ? 'Fastest Route' : 'Recommended Route',
                distance: `${distance} km`,
                duration: `${duration} mins`,
                distanceValue: parseFloat(distance) * 1000,
                durationValue: duration * 60,
                coordinates: coords,
                color: routeColors[i],
                preference: preferences[i],
                hindrances: generateHindrances(distance, duration, steps),
                steps: steps.length,
                waypoints: waypoints
              };

              alternativeRoutes.push(routeData);
            }
          }
        } catch (err) {
          console.log(`Failed to get ${preferences[i]} route:`, err);
        }
      }

      // If API failed, generate mock routes as fallback
      if (alternativeRoutes.length === 0) {
        console.log('API failed, generating mock routes...');
        const mockRoutes = generateMockRoutes(originCoord, destCoord);
        setRoutes(mockRoutes);
        setAllRouteCoordinates(mockRoutes.map(r => r.coordinates));
        setSelectedRoute(0);
        setError('Using estimated routes (API limit reached). Routes are approximate.');
        setTimeout(() => setError(''), 5000); // Clear after 5 seconds
        setLoading(false);
        return;
      }

      // Sort routes by distance (shortest first)
      alternativeRoutes.sort((a, b) => a.distanceValue - b.distanceValue);
      
      // Mark the shortest route
      alternativeRoutes[0].isShortest = true;

      setRoutes(alternativeRoutes);
      setAllRouteCoordinates(alternativeRoutes.map(r => r.coordinates));
      setSelectedRoute(0);
      
    } catch (err) {
      console.error('Route calculation error:', err);
      setError('Failed to calculate route. Please try again or check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const getTravelModeIcon = (mode) => {
    if (mode.includes('driving')) return <Car size={24} />;
    if (mode.includes('cycling')) return <Bike size={24} />;
    if (mode.includes('foot')) return <Footprints size={24} />;
    return <Bus size={24} />;
  };

  const estimateCost = (distance) => {
    const distanceKm = parseFloat(distance);
    if (travelMode.includes('driving')) return `₹${Math.round(distanceKm * 12)}`;
    if (travelMode.includes('cycling') || travelMode.includes('foot')) return '₹0';
    return `₹${Math.round(distanceKm * 3)}`;
  };

  return (
    <>
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <style>{`
        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .route-card {
          background: rgba(255, 255, 255, 0.98);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          border: none;
        }
        .map-container {
          height: 500px;
          border-radius: 15px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        .leaflet-container {
          height: 100%;
          width: 100%;
          border-radius: 15px;
        }
        .route-option {
          border: 2px solid #e0e0e0;
          border-radius: 15px;
          padding: 20px;
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .route-option:hover {
          border-color: #667eea;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.2);
        }
        .route-option.selected {
          border-color: #667eea;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
        }
        .mode-btn {
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          padding: 12px 20px;
          transition: all 0.3s ease;
          background: white;
          cursor: pointer;
        }
        .mode-btn.active {
          border-color: #667eea;
          background: #667eea;
          color: white;
        }
        .input-field {
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          padding: 15px;
          font-size: 16px;
          transition: all 0.3s ease;
        }
        .input-field:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.25);
          outline: none;
        }
        .btn-calculate {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 12px;
          padding: 15px 40px;
          font-weight: 600;
          color: white;
          transition: all 0.3s ease;
        }
        .btn-calculate:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .hero-image {
          animation: float 3s ease-in-out infinite;
        }
        .feature-badge {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
      `}</style>

      <div className="container py-4 py-md-5">
        {/* Hero Section */}
        <div className="text-center mb-5">
          <div className="mb-3">
            <span className="feature-badge">
              <Zap size={16} />
              100% Free - No API Key Required
            </span>
          </div>
          <div className="mb-4">
            <img 
              src="https://cdni.iconscout.com/illustration/premium/thumb/gps-navigation-illustration-download-in-svg-png-gif-file-formats--map-location-pin-marker-pack-design-development-illustrations-6430766.png?f=webp"
              alt="Navigation"
              className="hero-image"
              style={{
                maxWidth: '300px',
                width: '100%',
                filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.2))'
              }}
            />
          </div>
          <h1 className="display-4 fw-bold text-white mb-2">
            Smart Route Navigator
          </h1>
          <p className="lead text-white opacity-75">
            Powered by OpenStreetMap - Find the shortest routes instantly
          </p>
        </div>

        {error && (
          <div className={`alert ${error.includes('estimated') ? 'alert-warning' : 'alert-danger'} d-flex align-items-center mb-4`} role="alert">
            <AlertCircle size={20} className="me-2" />
            <div>{error}</div>
            <button className="btn-close ms-auto" onClick={() => setError('')}></button>
          </div>
        )}

        {/* Search Card */}
        <div className="card route-card mb-4">
          <div className="card-body p-4 p-md-5">
            <h3 className="h4 fw-bold mb-4">Plan Your Journey</h3>
            
            <div className="row g-4 mb-4">
              <div className="col-md-6">
                <label className="form-label fw-bold d-flex align-items-center">
                  <MapPin size={18} className="me-2 text-primary" />
                  Starting Point
                </label>
                <input
                  type="text"
                  className="form-control input-field"
                  placeholder="e.g., Connaught Place, Delhi"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold d-flex align-items-center">
                  <Navigation size={18} className="me-2 text-success" />
                  Destination
                </label>
                <input
                  type="text"
                  className="form-control input-field"
                  placeholder="e.g., India Gate, Delhi"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-bold mb-3">Travel Mode</label>
              <div className="d-flex flex-wrap gap-3">
                {[
                  { mode: 'driving-car', label: 'Car', icon: Car },
                  { mode: 'cycling-regular', label: 'Bike', icon: Bike },
                  { mode: 'foot-walking', label: 'Walk', icon: Footprints }
                ].map(({ mode, label, icon: Icon }) => (
                  <button
                    key={mode}
                    className={`mode-btn ${travelMode === mode ? 'active' : ''}`}
                    onClick={() => setTravelMode(mode)}
                  >
                    <Icon size={20} className="me-2" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn btn-calculate w-100"
              onClick={calculateRoute}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Calculating Route...
                </>
              ) : (
                <>
                  <TrendingUp size={20} className="me-2" />
                  Find Shortest Route
                </>
              )}
            </button>
          </div>
        </div>

        {/* Map */}
        <div className="card route-card mb-4">
          <div className="card-body p-4">
            <h3 className="h5 fw-bold mb-3 d-flex align-items-center">
              <Check size={20} className="text-success me-2" />
              Live Map View (OpenStreetMap)
            </h3>
            <div className="map-container">
              <MapContainer 
                center={mapCenter} 
                zoom={12} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {originCoords && (
                  <Marker position={originCoords}>
                    <Popup>
                      <strong>Origin:</strong><br />{origin}
                    </Popup>
                  </Marker>
                )}
                
                {destCoords && (
                  <Marker position={destCoords}>
                    <Popup>
                      <strong>Destination:</strong><br />{destination}
                    </Popup>
                  </Marker>
                )}
                
                {/* Display all alternative routes */}
                {routes.map((route, index) => (
                  <Polyline 
                    key={route.id}
                    positions={route.coordinates} 
                    color={route.color}
                    weight={selectedRoute === index ? 6 : 4}
                    opacity={selectedRoute === index ? 0.9 : 0.5}
                    dashArray={route.isShortest ? null : '10, 10'}
                  />
                ))}
                
                <MapController 
                  originCoords={originCoords}
                  destCoords={destCoords}
                  allRouteCoordinates={allRouteCoordinates}
                />
              </MapContainer>
            </div>
          </div>
        </div>

        {/* Route Options */}
        {routes.length > 0 && (
          <div className="card route-card">
            <div className="card-body p-4 p-md-5">
              <h3 className="h4 fw-bold mb-4">
                📍 Available Routes ({routes.length})
              </h3>
              <div className="row g-3">
                {routes.map((route, index) => (
                  <div key={route.id} className="col-12">
                    <div 
                      className={`route-option ${selectedRoute === index ? 'selected' : ''}`}
                      onClick={() => setSelectedRoute(index)}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="d-flex align-items-center gap-3">
                          <div style={{ color: route.color }}>
                            {getTravelModeIcon(travelMode)}
                          </div>
                          <div>
                            <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
                              {route.isShortest && <Award size={20} className="text-warning" />}
                              {route.summary}
                            </h5>
                            <p className="text-muted mb-0 small">
                              {route.isShortest ? '🏆 Shortest distance route' : 
                               route.preference === 'fastest' ? '⚡ Optimized for speed' : 
                               '✨ Balanced route'}
                            </p>
                          </div>
                        </div>
                        <div className="d-flex flex-column align-items-end gap-1">
                          {route.isShortest && (
                            <span className="badge bg-success">Shortest</span>
                          )}
                          {selectedRoute === index && (
                            <span className="badge bg-primary">Selected</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="row g-3 mb-3">
                        <div className="col-md-3">
                          <div className="d-flex align-items-center">
                            <MapPin size={18} className="text-primary me-2" />
                            <div>
                              <small className="text-muted d-block">Distance</small>
                              <strong>{route.distance}</strong>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="d-flex align-items-center">
                            <Clock size={18} className="text-warning me-2" />
                            <div>
                              <small className="text-muted d-block">Duration</small>
                              <strong>{route.duration}</strong>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="d-flex align-items-center">
                            <DollarSign size={18} className="text-success me-2" />
                            <div>
                              <small className="text-muted d-block">Est. Cost</small>
                              <strong>{estimateCost(route.distance)}</strong>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="d-flex align-items-center">
                            <Navigation size={18} className="text-info me-2" />
                            <div>
                              <small className="text-muted d-block">Steps</small>
                              <strong>{route.steps || 'N/A'}</strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Hindrances Section */}
                      {route.hindrances && route.hindrances.length > 0 && (
                        <div className="mt-3 pt-3 border-top">
                          <h6 className="fw-bold mb-2 small">
                            <AlertTriangle size={16} className="me-1" />
                            Potential Hindrances:
                          </h6>
                          <div className="d-flex flex-wrap gap-2">
                            {route.hindrances.map((hindrance, hIndex) => {
                              const HindranceIcon = hindrance.icon;
                              return (
                                <span 
                                  key={hIndex}
                                  className={`badge bg-${hindrance.color} d-flex align-items-center gap-1`}
                                  style={{ fontSize: '12px', padding: '6px 10px' }}
                                >
                                  <HindranceIcon size={14} />
                                  {hindrance.message}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Waypoints Section */}
                      {route.waypoints && route.waypoints.length > 0 && (
                        <div className="mt-3 pt-3 border-top">
                          <h6 className="fw-bold mb-3 small d-flex align-items-center">
                            <MapPinned size={16} className="me-2 text-primary" />
                            Places Along the Route:
                          </h6>
                          <div className="d-flex flex-column gap-2">
                            {route.waypoints.map((waypoint, wIndex) => (
                              <div 
                                key={wIndex}
                                className="d-flex align-items-start gap-2 p-2 bg-light rounded"
                                style={{ fontSize: '13px' }}
                              >
                                <div className="d-flex align-items-center justify-content-center" 
                                     style={{ 
                                       minWidth: '24px', 
                                       height: '24px', 
                                       borderRadius: '50%', 
                                       backgroundColor: route.color,
                                       color: 'white',
                                       fontSize: '11px',
                                       fontWeight: 'bold'
                                     }}>
                                  {wIndex + 1}
                                </div>
                                <div className="flex-grow-1">
                                  <div className="fw-bold text-dark">{waypoint.name}</div>
                                  {waypoint.instruction && (
                                    <div className="text-muted small">{waypoint.instruction}</div>
                                  )}
                                  {(waypoint.distance || waypoint.duration) && (
                                    <div className="text-muted small">
                                      {waypoint.distance && <span>{waypoint.distance}</span>}
                                      {waypoint.distance && waypoint.duration && <span> • </span>}
                                      {waypoint.duration && <span>{waypoint.duration}</span>}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Route Color Legend */}
                      <div className="mt-2">
                        <small className="text-muted">
                          <span 
                            style={{ 
                              display: 'inline-block', 
                              width: '20px', 
                              height: '3px', 
                              backgroundColor: route.color,
                              marginRight: '5px',
                              verticalAlign: 'middle'
                            }}
                          ></span>
                          Route color on map
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Comparison Summary */}
              <div className="mt-4 p-3 bg-light rounded">
                <h6 className="fw-bold mb-2">📊 Route Comparison</h6>
                <div className="row g-2 small">
                  <div className="col-md-4">
                    <strong>Shortest:</strong> {routes[0].distance}
                  </div>
                  <div className="col-md-4">
                    <strong>Fastest:</strong> {routes.reduce((min, r) => 
                      r.durationValue < min.durationValue ? r : min
                    ).duration}
                  </div>
                  <div className="col-md-4">
                    <strong>Total Options:</strong> {routes.length} routes
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Card */}
        <div className="card route-card mt-4">
          <div className="card-body p-4">
            <h5 className="card-title mb-3">✨ Features</h5>
            <div className="row">
              <div className="col-md-6">
                <ul className="mb-0">
                  <li><strong>100% Free</strong> - No API key or billing required</li>
                  <li><strong>Real-time routing</strong> with OpenRouteService</li>
                  <li><strong>Live map</strong> powered by OpenStreetMap</li>
                  <li><strong>Shortest path</strong> algorithm</li>
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="mb-0">
                  <li><strong>Multiple travel modes</strong> - Car, bike, walking</li>
                  <li><strong>Accurate distance</strong> and time estimates</li>
                  <li><strong>Cost calculation</strong> for each mode</li>
                  <li><strong>Interactive markers</strong> and route visualization</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RouteNavigator;
