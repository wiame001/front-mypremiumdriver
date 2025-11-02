// src/app/services/geocoding.service.ts

import { Injectable } from '@angular/core';

import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface AddressSuggestion {
  name: string;
  coordinates: [number, number];
  postcode?: string;
  city?: string;
  context?: string;
  type?: string;
  importance?: number;
}

@Injectable({
  providedIn: 'root'
})
export class GeocodingService {
  private apiUrl = 'https://api-adresse.data.gouv.fr/search/';

  constructor(private http: HttpClient) {}

  searchAddress(query: string): Observable<AddressSuggestion[]> {
    if (!query || query.length < 3) {
      return of([]);
    }

    const params = new HttpParams()
      .set('q', query)
      .set('limit', '8') // Nombre de suggestions (max 20)
      .set('autocomplete', '1'); // Active l'autocomplétion

    return this.http.get(this.apiUrl, { params }).pipe(
      map((response: any) => {
        if (response && response.features) {
          return response.features.map((feature: any) => ({
            name: feature.properties.label,
            coordinates: feature.geometry.coordinates,
            postcode: feature.properties.postcode,
            city: feature.properties.city,
            context: feature.properties.context,
            type: feature.properties.type,
            importance: feature.properties.importance
          }));
        }
        return [];
      }),
      catchError(error => {
        console.error('Error fetching address suggestions:', error);
        return of([]);
      })
    );
  }

  searchAddressWithFilters(query: string, options?: {
    lat?: number;
    lon?: number;
    type?: 'housenumber' | 'street' | 'locality' | 'municipality';
    postcode?: string;
    citycode?: string;
  }): Observable<AddressSuggestion[]> {
    if (!query || query.length < 3) {
      return of([]);
    }

    let params = new HttpParams()
      .set('q', query)
      .set('limit', '8')
      .set('autocomplete', '1');

    if (options) {
      if (options.lat && options.lon) {
        params = params.set('lat', options.lat.toString())
          .set('lon', options.lon.toString());
      }
      if (options.type) {
        params = params.set('type', options.type);
      }
      if (options.postcode) {
        params = params.set('postcode', options.postcode);
      }
      if (options.citycode) {
        params = params.set('citycode', options.citycode);
      }
    }

    return this.http.get(this.apiUrl, { params }).pipe(
      map((response: any) => {
        if (response && response.features) {
          return response.features.map((feature: any) => ({
            name: feature.properties.label,
            coordinates: feature.geometry.coordinates,
            postcode: feature.properties.postcode,
            city: feature.properties.city,
            context: feature.properties.context,
            type: feature.properties.type,
            importance: feature.properties.importance
          }));
        }
        return [];
      }),
      catchError(error => {
        console.error('Error fetching address suggestions:', error);
        return of([]);
      })
    );
  }

  reverseGeocode(lat: number, lon: number): Observable<AddressSuggestion | null> {
    const reverseUrl = 'https://api-adresse.data.gouv.fr/reverse/';
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString());

    return this.http.get(reverseUrl, { params }).pipe(
      map((response: any) => {
        if (response && response.features && response.features.length > 0) {
          const feature = response.features[0];
          return {
            name: feature.properties.label,
            coordinates: feature.geometry.coordinates,
            postcode: feature.properties.postcode,
            city: feature.properties.city,
            context: feature.properties.context,
            type: feature.properties.type,
            importance: feature.properties.importance
          };
        }
        return null;
      }),
      catchError(error => {
        console.error('Error in reverse geocoding:', error);
        return of(null);
      })
    );
  }

  calculateRouteDistance(
    coordDepart: [number, number],
    coordArrivee: [number, number]
  ): Observable<{distance: number, duration: number} | null> {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordDepart[0]},${coordDepart[1]};${coordArrivee[0]},${coordArrivee[1]}?overview=false`;

    return this.http.get(osrmUrl).pipe(
      map((response: any) => {
        if (response && response.routes && response.routes.length > 0) {
          return {
            distance: Math.round(response.routes[0].distance / 1000), // en km
            duration: Math.round(response.routes[0].duration / 60)    // en minutes
          };
        }
        return null;
      }),
      catchError(error => {
        console.error('Error calculating route distance:', error);
        return of(null);
      })
    );
  }
}

