// src/app/components/app.component.ts
import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <mat-toolbar color="primary">
      <div class="logo-container" (click)="goToHomePage()" style="cursor: pointer;">
        <img src="/logoMPD.jpeg" alt="Logo" class="logo">
      </div>
      <span class="spacer"></span>

      <!-- Affichage conditionnel selon l'état d'authentification -->
      <ng-container *ngIf="!(currentUser$ | async); else authenticatedUser">
        <a mat-button routerLink="/login">Connexion</a>
        <a mat-button routerLink="/register">Inscription</a>
      </ng-container>

      <!-- Affichage quand l'utilisateur est connecté -->
      <ng-template #authenticatedUser>
        <ng-container *ngIf="currentUser$ | async as user">
          <!-- Bouton Dashboard selon le rôle -->
          <button mat-button (click)="goToDashboard()" class="dashboard-btn">
            <mat-icon>dashboard</mat-icon>
            {{ authService.isAdmin() ? 'Dashboard Admin' : 'Mon Espace' }}
          </button>

          <!-- Bouton Réserver (seulement si on n'est pas sur la page d'accueil et que c'est un client) -->
          <button mat-button routerLink="/" *ngIf="!isOnHomePage() && !authService.isAdmin()" class="reserve-btn">
            <mat-icon>add</mat-icon>
            Réserver
          </button>

          <!-- Bouton Déconnexion (seulement si on n'est pas sur le dashboard) -->
          <button mat-button (click)="logout()" *ngIf="!isOnDashboard()" class="logout-btn">
            <mat-icon>exit_to_app</mat-icon>
            Déconnexion
          </button>
        </ng-container>
      </ng-template>
    </mat-toolbar>

    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .spacer {
      flex: 1 1 auto;
    }
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .logo-container {
      display: flex;
      align-items: center;
    }
    .logo {
      height: 60px;
      width: auto;
      margin-right: 10px;
    }
    .dashboard-btn {
      margin-right: 10px;
    }
    .dashboard-btn mat-icon {
      margin-right: 5px;
    }
    .reserve-btn {
      margin-right: 10px;
      background-color: #d4af37;
      color: white;
    }
    .reserve-btn mat-icon {
      margin-right: 5px;
    }
    .logout-btn mat-icon {
      margin-right: 5px;
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'Taxi App';
  currentUser$: Observable<any>;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {
    this.currentUser$ = this.authService.currentUser;
  }

  ngOnInit() {
    // Initialisation si nécessaire
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToDashboard() {
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/client']);
    }
  }

  isOnDashboard(): boolean {
    const url = this.router.url;
    return url.startsWith('/client') || url.startsWith('/admin');
  }

  isOnHomePage(): boolean {
    return this.router.url === '/';
  }
  goToHomePage() {
    this.router.navigate(['/']);
  }

}
