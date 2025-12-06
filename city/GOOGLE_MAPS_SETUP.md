# Google Maps Integration Setup Guide

## Steps to Enable Google Maps API

### 1. Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - **Maps JavaScript API**
   - **Directions API**
   - **Places API**
4. Go to "Credentials" and create an API key
5. Copy your API key

### 2. Configure the API Key

**Option A: Using Environment Variable (Recommended)**

1. Create a `.env` file in the `city` folder:
   ```bash
   cd city
   touch .env
   ```

2. Add your API key to `.env`:
   ```
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyC...your-actual-key
   ```

3. Restart your development server:
   ```bash
   npm run dev
   ```

**Option B: Direct Configuration**

Open `city/src/RouteNavigator.jsx` and replace:

```javascript
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
```

With:

```javascript
const GOOGLE_MAPS_API_KEY = 'AIzaSyC...your-actual-key';
```

### 3. Restrict API Key (Recommended)

For security, restrict your API key:

1. In Google Cloud Console, go to your API key settings
2. Under "Application restrictions":
   - Select "HTTP referrers (web sites)"
   - Add: `http://localhost:*/*` (for development)
   - Add your production domain when deploying
3. Under "API restrictions":
   - Select "Restrict key"
   - Choose: Maps JavaScript API, Directions API, Places API

### 4. Enable Billing

Google Maps requires a billing account, but provides:
- $200 free credit per month
- Pay-as-you-go after free tier

## Features Included

✅ **Real-time Route Calculation**
- Multiple route alternatives
- Shortest path automatically highlighted
- Distance and duration estimates

✅ **Multiple Travel Modes**
- Driving (Car)
- Public Transit (Bus/Train)
- Bicycling
- Walking

✅ **Interactive Map**
- Live map view with route visualization
- Turn-by-turn directions
- Custom styled map

✅ **Cost Estimation**
- Automatic cost calculation based on travel mode
- Distance-based pricing

✅ **Enhanced UI/UX**
- Attractive hero image with floating animation
- Responsive design
- Modern gradient backgrounds
- Smooth transitions and hover effects

## Usage

1. Enter starting point (e.g., "Connaught Place, Delhi")
2. Enter destination (e.g., "India Gate, Delhi")
3. Select travel mode
4. Click "Find Best Routes"
5. View multiple route options
6. Click on any route to view it on the map

## Troubleshooting

**Map not loading?**
- Check if API key is correct in `.env` file
- Verify APIs are enabled in Google Cloud Console
- Restart development server after adding `.env`
- Check browser console for errors
- Make sure `.env` file is in the `city` folder (not root)

**"This page didn't load Google Maps correctly" error?**
- API key is missing or invalid
- Billing not enabled in Google Cloud Console
- API restrictions too strict
- **Fallback Mode**: The app will still work with estimated route data

**Routes not calculating?**
- Ensure both origin and destination are valid locations
- Try using more specific addresses (e.g., "Connaught Place, Delhi")
- Check if Directions API is enabled
- **Fallback Mode**: Mock routes will be generated if Google Maps is unavailable

**Cost showing as N/A?**
- This is normal for some travel modes
- Cost estimation is approximate

## Alternative (Free) Options

If you don't want to use Google Maps API, you can use:

1. **OpenStreetMap with Leaflet** (Free, no API key needed)
2. **Mapbox** (Free tier available)
3. **HERE Maps** (Free tier available)

Let me know if you need help setting up any alternative!


## Quick Start (Without API Key)

The Route Navigator now includes a **fallback mode** that works without Google Maps API:

1. Just start using the app - no API key needed initially
2. Enter origin and destination
3. Click "Find Best Routes"
4. You'll see estimated routes with:
   - Distance calculations
   - Duration estimates
   - Cost approximations
   - Multiple route alternatives

**Note**: The fallback mode provides estimated data. For real-time, accurate routes with live map visualization, add your Google Maps API key.

## Environment Variables

Create a `.env` file in the `city` folder:

```env
# Google Maps API Key (Optional - app works without it)
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

**Important**: 
- File must be named exactly `.env` (not `.env.txt`)
- Must be in the `city` folder
- Restart dev server after creating/modifying
- Don't commit `.env` to git (it's in `.gitignore`)
