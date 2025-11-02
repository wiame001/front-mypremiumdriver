// src/app/services/tarif.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Tarif {
  id?: number;
  vehiculeId: number;
  tarifJourMinimum: number;
  tarifNuitMinimum: number;
  tarifJourKm: number;
  tarifNuitKm: number;
  seuilKmJour: number;
  seuilKmNuit: number;
  forfaitRennesRennes: number;
  forfaitRennesAeroport: number;
}

@Injectable({
  providedIn: 'root'
})
export class TarifService {
  private apiUrl = 'http://localhost:8080/api/admin/tarifs';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Tarif[]> {
    return this.http.get<Tarif[]>(this.apiUrl);
  }

  getByVehiculeId(vehiculeId: number): Observable<Tarif> {
    return this.http.get<Tarif>(`${this.apiUrl}/${vehiculeId}`);
  }

  create(tarif: Tarif): Observable<Tarif> {
    return this.http.post<Tarif>(this.apiUrl, tarif);
  }

  update(id: number, tarif: Tarif): Observable<Tarif> {
    return this.http.put<Tarif>(`${this.apiUrl}/${id}`, tarif);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
