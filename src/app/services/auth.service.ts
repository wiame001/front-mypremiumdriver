// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenService } from './token.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private tokenService: TokenService
  ) {
    const user = this.tokenService.getUser();
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(email: string, password: string) {
    return this.http.post<any>(`${this.apiUrl}/signin`, { email, motDePasse: password })
      .pipe(map(response => {
        this.tokenService.saveToken(response.token);
        this.tokenService.saveUser(response);
        this.currentUserSubject.next(response);
        return response;
      }));
  }

  logout() {
    this.tokenService.signOut();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  register(user: any) {
    return this.http.post(`${this.apiUrl}/signup`, user);
  }

  getCurrentUser() {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.tokenService.getToken();
  }

  getToken(): string | null {
    return this.tokenService.getToken();
  }
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === 'ADMIN';
  }
}
