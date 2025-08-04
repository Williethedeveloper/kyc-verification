import { useState, useCallback } from "react";

export interface GeolocationCoords {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface GeolocationHook {
  coords: GeolocationCoords | null;
  isLoading: boolean;
  error: string | null;
  getCurrentLocation: () => Promise<GeolocationCoords | null>;
}

export function useGeolocation(): GeolocationHook {
  const [coords, setCoords] = useState<GeolocationCoords | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCurrentLocation = useCallback(async (): Promise<GeolocationCoords | null> => {
    setIsLoading(true);
    setError(null);

    try {
      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by this browser");
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000,
          }
        );
      });

      const newCoords: GeolocationCoords = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };

      setCoords(newCoords);
      return newCoords;
    } catch (err) {
      let errorMessage = "Failed to get location";
      
      if (err instanceof GeolocationPositionError) {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMessage = "Location access denied by user";
            break;
          case err.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable";
            break;
          case err.TIMEOUT:
            errorMessage = "Location request timed out";
            break;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      console.error("Geolocation error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    coords,
    isLoading,
    error,
    getCurrentLocation,
  };
}
