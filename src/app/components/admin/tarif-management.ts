// src/app/components/admin/tarif-management.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TarifService, Tarif } from '../../services/tarif.service';
import { VehicleService } from '../../services/vehicle.service';
import { TarifFormDialogComponent } from './tarif-form-dialog';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-tarif-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container">
      <header>
        <h1>Gestion des tarifs</h1>
        <button mat-raised-button color="primary" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          Ajouter un tarif
        </button>
      </header>

      <table mat-table [dataSource]="tarifs" class="mat-elevation-z8">
        <ng-container matColumnDef="vehicule">
          <th mat-header-cell *matHeaderCellDef>Véhicule</th>
          <td mat-cell *matCellDef="let tarif">{{getVehiculeName(tarif.vehiculeId)}}</td>
        </ng-container>

        <ng-container matColumnDef="tarifJourMinimum">
          <th mat-header-cell *matHeaderCellDef>Tarif min jour</th>
          <td mat-cell *matCellDef="let tarif">{{tarif.tarifJourMinimum}}€</td>
        </ng-container>

        <ng-container matColumnDef="tarifNuitMinimum">
          <th mat-header-cell *matHeaderCellDef>Tarif min nuit</th>
          <td mat-cell *matCellDef="let tarif">{{tarif.tarifNuitMinimum}}€</td>
        </ng-container>

        <ng-container matColumnDef="tarifJourKm">
          <th mat-header-cell *matHeaderCellDef>Tarif km jour</th>
          <td mat-cell *matCellDef="let tarif">{{tarif.tarifJourKm}}€/km</td>
        </ng-container>

        <ng-container matColumnDef="tarifNuitKm">
          <th mat-header-cell *matHeaderCellDef>Tarif km nuit</th>
          <td mat-cell *matCellDef="let tarif">{{tarif.tarifNuitKm}}€/km</td>
        </ng-container>

        <ng-container matColumnDef="forfaits">
          <th mat-header-cell *matHeaderCellDef>Forfaits</th>
          <td mat-cell *matCellDef="let tarif">
            <div>Rennes-Rennes: {{tarif.forfaitRennesRennes}}€</div>
            <div>Rennes-Aéroport: {{tarif.forfaitRennesAeroport}}€</div>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let tarif">
            <button mat-icon-button color="primary" (click)="editTarif(tarif)">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteTarif(tarif.id)">
              <mat-icon>delete</mat-icon>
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

    ::ng-deep .mat-mdc-raised-button.mat-primary {
      background-color: #B19540;
      color: #000000;
    }

    ::ng-deep .mat-mdc-raised-button.mat-primary:hover {
      background-color: #c7aa4f;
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
  `]
})
export class TarifManagementComponent implements OnInit {
  tarifs: Tarif[] = [];
  vehicles: any[] = [];
  displayedColumns: string[] = ['vehicule', 'tarifJourMinimum', 'tarifNuitMinimum', 'tarifJourKm', 'tarifNuitKm', 'forfaits', 'actions'];
  vehiculeMap = new Map<number, string>();

  constructor(
    private tarifService: TarifService,
    private vehicleService: VehicleService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    forkJoin({
      tarifs: this.tarifService.getAll(),
      vehicles: this.vehicleService.getAll()
    }).subscribe({
      next: (result) => {
        this.tarifs = result.tarifs;
        this.vehicles = result.vehicles;

        // Create a map of vehicle IDs to names for quick lookup
        this.vehicles.forEach(vehicle => {
          this.vehiculeMap.set(vehicle.id, vehicle.gamme);
        });
      },
      error: (error) => this.showError('Erreur lors du chargement des données')
    });
  }

  getVehiculeName(vehiculeId: number): string {
    return this.vehiculeMap.get(vehiculeId) || `Véhicule #${vehiculeId}`;
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(TarifFormDialogComponent, {
      data: { vehicles: this.vehicles, tarif: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadData();
        this.showSuccess('Tarif ajouté avec succès');
      }
    });
  }

  editTarif(tarif: Tarif) {
    const dialogRef = this.dialog.open(TarifFormDialogComponent, {
      data: { vehicles: this.vehicles, tarif: tarif }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadData();
        this.showSuccess('Tarif modifié avec succès');
      }
    });
  }

  deleteTarif(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce tarif ?')) {
      this.tarifService.delete(id).subscribe({
        next: () => {
          this.loadData();
          this.showSuccess('Tarif supprimé avec succès');
        },
        error: (error) => this.showError('Erreur lors de la suppression du tarif')
      });
    }
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }
}
