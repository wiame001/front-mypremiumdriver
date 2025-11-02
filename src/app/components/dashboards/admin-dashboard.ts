import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminProfileDialogComponent } from '../admin/admin-profile-dialog';
import { ChangePasswordDialogComponent } from '../client/client-change-password-dialog';
import { UserService } from '../../services/client.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    RouterModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="header">
        <h1>Administration</h1>
        <p>Gérez les données de votre application</p>
      </div>

      <div class="card-container">
        <div class="action-card" (click)="navigate('/admin/vehicles')">
          <mat-icon>directions_car</mat-icon>
          <h2>Véhicules</h2>
          <p>Gérez vos véhicules</p>
        </div>

        <div class="action-card" (click)="navigate('/admin/tarifs')">
          <mat-icon>euro_symbol</mat-icon>
          <h2>Tarifs</h2>
          <p>Gérez la tarification des services</p>
        </div>

        <div class="action-card" (click)="navigate('/admin/clients')">
          <mat-icon>people</mat-icon>
          <h2>Clients</h2>
          <p>Consultez et gérez les comptes clients</p>
        </div>

        <div class="action-card" (click)="navigate('/admin/reservations')">
          <mat-icon>calendar_today</mat-icon>
          <h2>Réservations</h2>
          <p>Suivez et gérez toutes les réservations</p>
        </div>

        <div class="action-card profile-card" (click)="editProfile()">
          <mat-icon>person</mat-icon>
          <h2>Mon Profil</h2>
          <p>Consultez et modifiez vos informations personnelles</p>
        </div>

        <div class="action-card" (click)="changePassword()">
          <mat-icon>lock</mat-icon>
          <h2>Mot de Passe</h2>
          <p>Modifiez votre mot de passe</p>
        </div>

        <div class="action-card logout" (click)="logout()">
          <mat-icon>exit_to_app</mat-icon>
          <h2>Déconnexion</h2>
        </div>
      </div>

      <div class="footer">
        <p>© 2025 Service de My premium driver</p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      background-color: #000000; /* Your secondary color */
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
      color: #B19540; /* Your primary color */
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .header p {
      color: #A7A7A7; /* Your accent color */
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
      border-color: #B19540; /* Your primary color */
    }

    .profile-card {
      border-color: #4a5568;
    }

    .profile-card:hover {
      border-color: #B19540;
      background-color: #2a2a2a;
    }

    .action-card mat-icon {
      font-size: 2.5rem;
      height: auto;
      width: auto;
      line-height: 1;
      color: #B19540; /* Your primary color */
      margin-bottom: 1rem;
      font-family: 'Material Icons';
      font-weight: normal;
      font-style: normal;
      display: inline-block;
    }

    .action-card h2 {
      color: #ffffff;
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .action-card p {
      color: #6D6D6D; /* Your text color */
      font-size: 0.9rem;
    }

    .logout {
      border-color: #444;
    }

    .logout mat-icon {
      color: #e57373;
      font-size: 2.5rem;
      height: auto;
      width: auto;
      line-height: 1;
      margin-bottom: 1rem;
      font-family: 'Material Icons';
      font-weight: normal;
      font-style: normal;
      display: inline-block;
    }

    .footer {
      text-align: center;
      margin-top: 4rem;
      color: #6D6D6D; /* Your text color */
      font-size: 0.9rem;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  userEmail = '';
  userData: any = {};

  constructor(
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog,
    private userService: UserService,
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
    this.userService.getAdminProfile(this.userEmail).subscribe({
      next: (data) => {
        this.userData = data;
      },
      error: (error) => {
        console.error('Error loading admin data:', error);
        // Fallback vers la méthode client si l'endpoint admin n'existe pas encore
        this.userService.getUserByEmail(this.userEmail).subscribe({
          next: (data) => {
            this.userData = data;
          },
          error: (fallbackError) => {
            console.error('Error loading user data:', fallbackError);
          }
        });
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigate(route: string) {
    this.router.navigate([route]);
  }

  editProfile() {
    const dialogRef = this.dialog.open(AdminProfileDialogComponent, {
      data: { ...this.userData },
      width: '500px'
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          // Utiliser la méthode admin spécifique
          this.userService.updateAdminProfile(this.userEmail, result).subscribe({
            next: (updatedUser) => {
              this.userData = updatedUser;
              this.showSuccess('Profil mis à jour avec succès');
            },
            error: (error) => {
              console.error('Erreur lors de la mise à jour du profil:', error);
              // Si l'endpoint admin n'existe pas encore, utiliser la méthode client en fallback
              if (error.status === 404) {
                this.userService.updateUser(this.userData.id, result).subscribe({
                  next: (updatedUser) => {
                    this.userData = updatedUser;
                    this.showSuccess('Profil mis à jour avec succès');
                  },
                  error: (fallbackError) => {
                    console.error('Erreur lors de la mise à jour (fallback):', fallbackError);
                    this.snackBar.open('Échec de la mise à jour du profil', 'Fermer', { duration: 3000 });
                  }
                });
              } else {
                this.snackBar.open('Échec de la mise à jour du profil', 'Fermer', { duration: 3000 });
              }
            }
          });
        }
      }
    });
  }

  changePassword() {
    const dialogRef = this.dialog.open(ChangePasswordDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const { currentPassword, newPassword } = result;
        this.userService.changeAdminPassword(this.userEmail, currentPassword, newPassword).subscribe({
          next: () => {
            this.showSuccess('Mot de passe modifié avec succès');
          },
          error: (error) => {
            console.error('Error changing password:', error);
            this.snackBar.open('Échec du changement de mot de passe', 'Fermer', { duration: 3000 });
          }
        });
      }
    });
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000 });
  }
}
