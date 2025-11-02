import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8080/api/admin/users';
  private adminUrl = 'http://localhost:8080/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getClients(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?role=CLIENT`);
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  deactivateUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  activateUser(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/activate`, {});
  }

  getUserByEmail(email: string): Observable<any> {
    return this.http.get<any>(`http://localhost:8080/api/client/profile?email=${email}`);
  }

  updateUser(id: number, user: any): Observable<any> {
    // For client updating their own profile
    if (this.authService.getCurrentUser()?.role === 'CLIENT') {
      return this.http.put<any>(`http://localhost:8080/api/client/profile?email=${this.authService.getCurrentUser()?.email}`, user);
    }
    // For admin updating users
    return this.http.put<any>(`${this.apiUrl}/${id}`, user);
  }

  changePassword(email: string, currentPassword: string, newPassword: string): Observable<void> {
    return this.http.put<void>(`http://localhost:8080/api/client/profile/change-password?email=${email}`, {
      currentPassword,
      newPassword
    });
  }
  cancelReservationPublic(reservationId: number, email: string, motif?: string): Observable<any> {
    const body = motif ? { motif } : {};
    return this.http.put<any>(
      `http://localhost:8080/api/reservations/${reservationId}/annuler-public?email=${encodeURIComponent(email)}`,
      body
    );
  }

  // Méthode pour calculer les frais d'annulation avant confirmation
  calculateCancellationFees(reservationId: number): Observable<any> {
    return this.http.get<any>(`http://localhost:8080/api/reservations/${reservationId}/frais-annulation`);
  }

  getAdminProfile(email: string): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/admin/profile?email=${email}`);
  }

  updateAdminProfile(email: string, userData: any): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/admin/profile?email=${email}`, userData);
  }

  changeAdminPassword(email: string, currentPassword: string, newPassword: string): Observable<any> {
    const request = {
      currentPassword: currentPassword,
      newPassword: newPassword
    };
    return this.http.put(`${this.adminUrl}/admin/profile/change-password?email=${email}`, request);
  }

}
