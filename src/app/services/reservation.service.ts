// reservation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {map, Observable } from 'rxjs';

export interface ReservationRequest {
  vehiculeId: number;
  dateHeureReservation: string;
  lieuPriseEnCharge: string;
  lieuDepose: string;
  nombrePassagers: number;
  nombreBagagesCabine: number;
  nombreBagagesSoute: number;
  siegeBebe: boolean;
  rehausseur: boolean;
  distance?: number;
  cgvAcceptees: boolean;
  commentaires?: string;

  // Champs pour clients non inscrits
  nomClient?: string;
  prenomClient?: string;
  emailClient?: string;
  telephoneClient?: string;
}

export interface TarifCalcule {
  montantTotal: number;
  typetarif: string; // "JOUR" ou "NUIT"
  modeTarification: string; // "FORFAIT" ou "DISTANCE"
  detailCalcul: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) { }

  calculerDistance(adresseDepart: string, adresseArrivee: string): Observable<any> {
    const params = new HttpParams()
      .set('origine', adresseDepart)
      .set('destination', adresseArrivee);

    return this.http.get(`${this.apiUrl}/reservations/calculer-distance`, { params });
  }

  calculerTarif(
    vehiculeId: number,
    dateHeure: string,
    distance: number,
    lieuDepart: string,
    lieuArrivee: string
  ): Observable<TarifCalcule> {
    const params = new HttpParams()
      .set('vehiculeId', vehiculeId.toString())
      .set('dateHeure', dateHeure)
      .set('distance', distance.toString())
      .set('lieuPriseEnCharge', lieuDepart)
      .set('lieuDepose', lieuArrivee);

    return this.http.get<TarifCalcule>(`${this.apiUrl}/reservations/calculer-tarif`, { params });
  }

  creerReservation(reservationData: ReservationRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/reservations`, reservationData);
  }

  // Méthode pour vérifier si l'utilisateur est connecté
  isUserConnected(): boolean {
    return !!localStorage.getItem('token');
  }


  // Obtenir les véhicules disponibles
  getVehicules(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vehicules`);
  }

  // Admin reservation management methods
  getAllReservations(page: number, size: number): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/admin/reservations`, { params });
  }

  getReservationsEnAttente(page: number, size: number): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(`${this.apiUrl}/admin/reservations/en-attente`, { params });
  }

  approveReservation(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/reservations/${id}/valider`, {});
  }

  rejectReservation(id: number, motif: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/reservations/${id}/refuser`, { motif });
  }

  cancelReservationAdmin(id: number, motif: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/reservations/${id}/annuler`, { motif });
  }
  calculerDistanceAvecPlaceIds(originPlaceId: string, destinationPlaceId: string): Observable<{distance: number, duration: number}> {
    const params = new HttpParams()
      .set('originPlaceId', originPlaceId)
      .set('destinationPlaceId', destinationPlaceId);

    return this.http.get<{distance: number, duration: number}>(`${this.apiUrl}/distance/places`, { params });
  }
  getReservationDetails(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/reservations/${id}`).pipe(
      map(reservation => {
        // Ensure vehicle data is present and properly formatted
        if (reservation.vehicule && !reservation.vehicule.marque && !reservation.vehicule.modele) {
          // If vehicle exists but lacks detailed info, make sure gamme is available
          reservation.vehicule = {
            ...reservation.vehicule,
            gamme: reservation.vehicule.gamme || 'Standard'
          };
        }
        return reservation;
      })
    );
  }
  downloadReservationVoucher(reservationId: number): Observable<Blob> {
    const url = `${this.apiUrl}/admin/reservations/${reservationId}/download-voucher`;
    return this.http.get(url, {
      responseType: 'blob',
      headers: {
        'Accept': 'application/pdf'
      }
    });
  }

// Ajouter cette méthode au ReservationService
  getReservationsByStatus(status: string, page: number, size: number): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    // Sinon, on utilise un nouvel endpoint pour filtrer par statut
    return this.http.get<any>(`${this.apiUrl}/admin/reservations/status/${status}`, { params });
  }

  getReservationsByStatusWithSort(status: string, page: number, size: number, sort: string, direction: string): Observable<any> {
    // Format Spring pour le tri: "propriété,direction"
    const sortParam = `${sort},${direction}`;

    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sortParam); // Utilisation du format Spring pour le tri

    return this.http.get<any>(`${this.apiUrl}/admin/reservations/status/${status}`, { params });
  }

  getAllReservationsWithSort(page: number, size: number, sort: string, direction: string): Observable<any> {
    // Format Spring pour le tri: "propriété,direction"
    const sortParam = `${sort},${direction}`;

    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sortParam); // Utilisation du format Spring pour le tri

    return this.http.get<any>(`${this.apiUrl}/admin/reservations`, { params });
  }

  getReservationsToday(page: number, size: number, sort: string, direction: string): Observable<any> {
    const sortParam = `${sort},${direction}`;

    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sortParam);

    return this.http.get<any>(`${this.apiUrl}/admin/reservations/today`, { params });
  }


}
