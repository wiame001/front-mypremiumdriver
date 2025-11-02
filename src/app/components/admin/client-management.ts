import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { UserService } from '../../services/client.service';
import {ClientFormDialogComponent} from './client-form-dialog';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import { ReservationDetailsDialogComponent } from './reservation-details-dialog';

@Component({
  selector: 'app-client-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  template: `
    <div class="container">
      <header>
        <h1>Gestion des Clients</h1>
        <button mat-raised-button color="primary" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          Ajouter un client
        </button>
      </header>

      <table mat-table [dataSource]="clients" class="mat-elevation-z8">
        <ng-container matColumnDef="nom">
          <th mat-header-cell *matHeaderCellDef>Nom</th>
          <td mat-cell *matCellDef="let client">{{client.nom}}</td>
        </ng-container>

        <ng-container matColumnDef="prenom">
          <th mat-header-cell *matHeaderCellDef>Prénom</th>
          <td mat-cell *matCellDef="let client">{{client.prenom}}</td>
        </ng-container>

        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef>Email</th>
          <td mat-cell *matCellDef="let client">{{client.email}}</td>
        </ng-container>

        <ng-container matColumnDef="telephone">
          <th mat-header-cell *matHeaderCellDef>Téléphone</th>
          <td mat-cell *matCellDef="let client">{{client.telephone}}</td>
        </ng-container>

        <ng-container matColumnDef="adresse">
          <th mat-header-cell *matHeaderCellDef>Adresse</th>
          <td mat-cell *matCellDef="let client">{{client.adresse}}</td>
        </ng-container>

        <ng-container matColumnDef="actif">
          <th mat-header-cell *matHeaderCellDef>Statut</th>
          <td mat-cell *matCellDef="let client">
            <span [class]="client.actif ? 'status-active' : 'status-inactive'">
              {{client.actif ? 'Actif' : 'Inactif'}}
            </span>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let client">
            <button mat-icon-button color="primary" (click)="editClient(client)">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button [color]="client.actif ? 'warn' : 'primary'"
                    (click)="toggleClientStatus(client)">
              <mat-icon>{{client.actif ? 'block' : 'check_circle'}}</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
      background-color: #000000;
      color: #ffffff;
      min-height: calc(100vh - 40px);
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    h1 {
      color: #B19540;
      margin: 0;
    }

    table {
      width: 100%;
      background-color: #1e1e1e;
      color: #ffffff;
    }

    .mat-column-actions {
      width: 120px;
      text-align: center;
    }

    .mat-mdc-row:hover {
      background-color: rgba(177, 149, 64, 0.1);
    }

    ::ng-deep .mat-mdc-header-row {
      background-color: #2d2d2d;
    }

    ::ng-deep .mat-mdc-header-cell {
      color: #A7A7A7;
      font-weight: bold;
    }

    ::ng-deep .mat-mdc-cell {
      color: #ffffff;
      border-bottom-color: #333;
    }

    .status-active {
      color: #4caf50;
      font-weight: 500;
    }

    .status-inactive {
      color: #f44336;
      font-weight: 500;
    }

    ::ng-deep .mat-mdc-raised-button.mat-primary {
      background-color: #B19540;
      color: #000000;
    }

    ::ng-deep .mat-mdc-raised-button.mat-primary:hover {
      background-color: #c7aa4f;
    }
  `]
})
export class ClientManagementComponent implements OnInit {
  clients: any[] = [];
  displayedColumns: string[] = ['nom', 'prenom', 'email', 'telephone', 'adresse', 'actif', 'actions'];

  constructor(
    private userService: UserService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadClients();
  }

  loadClients() {
    this.userService.getClients().subscribe({
      next: (data) => this.clients = data,
      error: () => this.showError('Erreur lors du chargement des clients')
    });
  }

  toggleClientStatus(client: any) {
    const action = client.actif ? 'désactiver' : 'activer';
    const message = `Êtes-vous sûr de vouloir ${action} ce client ?`;

    if (confirm(message)) {
      if (client.actif) {
        this.userService.deactivateUser(client.id).subscribe({
          next: () => {
            this.loadClients();
            this.showSuccess('Client désactivé avec succès');
          },
          error: () => this.showError('Erreur lors de la désactivation du client')
        });
      } else {
        this.userService.activateUser(client.id).subscribe({
          next: () => {
            this.loadClients();
            this.showSuccess('Client activé avec succès');
          },
          error: () => this.showError('Erreur lors de l\'activation du client')
        });
      }
    }
  }

  editClient(client: any) {
    const dialogRef = this.dialog.open(ClientFormDialogComponent, {
      data: client,
      width: '500px'
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.loadClients();
          this.showSuccess('Client mis à jour avec succès');
        }
      }
    });
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(ClientFormDialogComponent, {
      data: { id: null, nom: '', prenom: '', email: '', telephone: '', adresse: '', actif: true }
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.loadClients();
          this.showSuccess('Client ajouté avec succès');
        }
      }
    });
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000 });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000, panelClass: ['error-snackbar'] });
  }
}
