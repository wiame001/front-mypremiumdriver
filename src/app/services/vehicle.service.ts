// src/app/services/vehicle.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error);
    return throwError(() => new Error('Something went wrong. Please try again later.'));
  }

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vehicules`)
      .pipe(catchError(this.handleError));
  }

  create(vehicle: any): Observable<any> {
    if (!this.authService.isAdmin()) {
      return throwError(() => new Error('Unauthorized'));
    }
    return this.http.post<any>(`${this.apiUrl}/admin/vehicules`, vehicle)
      .pipe(catchError(this.handleError));
  }

  update(id: number, vehicle: any): Observable<any> {
    if (!this.authService.isAdmin()) {
      return throwError(() => new Error('Unauthorized'));
    }
    return this.http.put<any>(`${this.apiUrl}/admin/vehicules/${id}`, vehicle)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    if (!this.authService.isAdmin()) {
      return throwError(() => new Error('Unauthorized'));
    }
    return this.http.delete<void>(`${this.apiUrl}/admin/vehicules/${id}`)
      .pipe(catchError(this.handleError));
  }
}
