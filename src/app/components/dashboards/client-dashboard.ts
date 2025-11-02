import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ClientFormDialogComponent } from '../admin/client-form-dialog';
import { UserService } from '../../services/client.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ChangePasswordDialogComponent } from '../client/client-change-password-dialog';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    RouterModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="header">
        <h1 *ngIf="userData?.nom">Bienvenue, {{userData.prenom}} {{userData.nom}}</h1>
        <p ></p>
      </div>

      <div class="card-container">
        <div class="action-card" (click)="editProfile()">
          <mat-icon>person</mat-icon>
          <h2>Mon Profil</h2>
          <p>Consultez et modifiez vos informations personnelles</p>
        </div>

        <div class="action-card" (click)="navigateToReservations()">
          <mat-icon>list</mat-icon>
          <h2>Mes Réservations</h2>
          <p>Consultez l'historique et le statut de vos réservations</p>
        </div>

        <div class="action-card" (click)="changePassword()">
          <mat-icon>lock</mat-icon>
          <h2>Mot de Passe</h2>
          <p>Modifiez votre mot de passe</p>
        </div>

        <div class="action-card logout" (click)="logout()">
          <mat-icon>exit_to_app</mat-icon>
          <h2>Déconnexion</h2>
          <p>Se déconnecter de votre compte</p>
        </div>
      </div>

      <div class="footer">
        <p>© 2025 Service de My premium driver </p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      background-color: #121212;
      color: #ffffff;
      min-height: 100vh;
      padding: 2rem;
      font-family: 'Roboto', sans-serif;
    }

    .header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .header h1 {
      color: #d4af37; /* Gold color */
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .header p {
      color: #e0e0e0;
      font-size: 1.2rem;
    }

    .card-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .action-card {
      background-color: #1e1e1e;
      border-radius: 8px;
      padding: 2rem;
      text-align: center;
      transition: all 0.3s ease;
      cursor: pointer;
      border: 1px solid #333;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    }

    .action-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
      border-color: #d4af37;
    }

    .action-card mat-icon {
      font-size: 2.5rem;
      height: 2.5rem;
      width: 2.5rem;
      color: #d4af37;
      margin-bottom: 1rem;
    }

    .action-card h2 {
      color: #ffffff;
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .action-card p {
      color: #aaaaaa;
      font-size: 0.9rem;
    }

    .logout {
      border-color: #444;
    }

    .logout mat-icon {
      color: #e57373;
    }

    .footer {
      text-align: center;
      margin-top: 4rem;
      color: #666666;
      font-size: 0.9rem;
    }
    .action-card mat-icon {
      font-size: 2.5rem;
      height: auto;
      width: auto;
      line-height: 1;
      color: #d4af37;
      margin-bottom: 1rem;
    }
    .logout mat-icon {
      color: #e57373;
      font-size: 2.5rem;
      height: auto;
      width: auto;
      line-height: 1;
      margin-bottom: 1rem;
    }
  `]
})
export class ClientDashboardComponent implements OnInit {
  userEmail = '';
  userData: any = {};

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.userEmail = currentUser.email;
      this.loadUserData();
    }
  }

  loadUserData() {
    this.userService.getUserByEmail(this.userEmail).subscribe({
      next: (data) => {
        this.userData = data;
      },
      error: (error) => {
        console.error('Error loading user data:', error);
      }
    });
  }
  navigateToReservations() {
    this.router.navigate(['/client/reservations']);
  }

  editProfile() {
    const dialogRef = this.dialog.open(ClientFormDialogComponent, {
      data: { ...this.userData }, // Crée une copie pour éviter les problèmes de référence
      width: '500px'
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          // Envoyer les données mises à jour au serveur
          this.userService.updateUser(this.userData.id, result).subscribe({
            next: (updatedUser) => {
              // Mettre à jour les données locales avec la réponse du serveur
              this.userData = updatedUser;
              this.showSuccess('Profil mis à jour avec succès');
            },
            error: (error) => {
              console.error('Erreur lors de la mise à jour du profil:', error);
              this.snackBar.open('Échec de la mise à jour du profil', 'Fermer', { duration: 3000 });
            }
          });
        }
      }
    });
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000 });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  changePassword() {
    const dialogRef = this.dialog.open(ChangePasswordDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const { currentPassword, newPassword } = result;
        this.userService.changePassword(this.userEmail, currentPassword, newPassword).subscribe({
          next: () => {
            this.showSuccess('Password changed successfully');
          },
          error: (error) => {
            console.error('Error changing password:', error);
            this.snackBar.open('Failed to change password', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }
}
