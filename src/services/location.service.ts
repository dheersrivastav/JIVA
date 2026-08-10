import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';

interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

class LocationService {
  private lastUpdateTime: number = 0;
  private readonly UPDATE_THROTTLE_MS = 15 * 60 * 1000; // 15 minutes

  async requestPermission(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Location permission error:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      // Check if we should throttle the update
      const now = Date.now();
      if (now - this.lastUpdateTime < this.UPDATE_THROTTLE_MS) {
        console.log('Location update throttled');
        return null;
      }

      const hasPermission = await this.requestPermission();
      if (!hasPermission) {
        return null;
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;

      // Reverse geocode to get city and country
      let city = 'Unknown City';
      let country = 'Unknown Country';

      try {
        const addresses = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (addresses && addresses.length > 0) {
          const address = addresses[0];
          city = address?.city || address?.subregion || address?.region || 'Unknown City';
          country = address?.country || 'Unknown Country';
        }
      } catch (geocodeError) {
        console.error('Geocoding error:', geocodeError);
      }

      this.lastUpdateTime = now;

      return {
        latitude,
        longitude,
        city,
        country,
      };
    } catch (error) {
      console.error('Get current location error:', error);
      return null;
    }
  }

  async updateProfileLocation(userId: string, locationData: LocationData): Promise<boolean> {
    try {
      // Update profile with location data
      // IMPORTANT: Store exact coordinates but NEVER expose them in queries
      const { error } = await supabase
        .from('profiles')
        .update({
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          city: locationData.city,
          country: locationData.country,
          location: `POINT(${locationData.longitude} ${locationData.latitude})`, // PostGIS point
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId);

      if (error) throw error;

      console.log('Profile location updated:', locationData.city, locationData.country);
      return true;
    } catch (error) {
      console.error('Update profile location error:', error);
      return false;
    }
  }

  async updateLocationIfNeeded(userId: string): Promise<boolean> {
    try {
      const locationData = await this.getCurrentLocation();
      
      if (!locationData) {
        console.log('Could not get location data');
        return false;
      }

      return await this.updateProfileLocation(userId, locationData);
    } catch (error) {
      console.error('Update location if needed error:', error);
      return false;
    }
  }

  formatDistance(distanceInMeters: number, useMetric: boolean = true): string {
    if (useMetric) {
      if (distanceInMeters < 1000) {
        return `${Math.round(distanceInMeters)}m away`;
      }
      const km = distanceInMeters / 1000;
      if (km < 10) {
        return `${km.toFixed(1)}km away`;
      }
      return `${Math.round(km)}km away`;
    } else {
      // Imperial (miles)
      const miles = distanceInMeters / 1609.34;
      if (miles < 0.1) {
        return 'Nearby';
      }
      if (miles < 10) {
        return `${miles.toFixed(1)} miles away`;
      }
      return `${Math.round(miles)} miles away`;
    }
  }

  async checkLocationPermission(): Promise<boolean> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Check location permission error:', error);
      return false;
    }
  }
}

export const locationService = new LocationService();
