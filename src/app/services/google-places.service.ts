import { Injectable } from '@angular/core';

// Declare the global google namespace to make TypeScript aware of it
declare global {
  interface Window {
    google: typeof google;
  }
}

@Injectable({
  providedIn: 'root'
})
export class GooglePlacesService {
  getAutocompleteService(): google.maps.places.AutocompleteService {
    return new window.google.maps.places.AutocompleteService();
  }

  getPlacesService(map: HTMLElement | null): google.maps.places.PlacesService {
    const element = map || document.createElement('div');
    return new window.google.maps.places.PlacesService(element);
  }
}
