import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { VehicleService } from '../../services/vehicle.service';
import { VehicleFormDialogComponent } from './vehicle-form-dialog';

@Component({
  selector: 'app-vehicle-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container">
      <header>
        <h1>Gestion des Véhicules</h1>
        <button mat-raised-button color="primary" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          Ajouter un véhicule
        </button>
      </header>

      <mat-tab-group>
        <mat-tab label="Tous les véhicules">
          <div class="table-container" *ngIf="vehicles.length > 0; else noData">
            <table mat-table [dataSource]="vehicles" class="mat-elevation-z8">
              <ng-container matColumnDef="gamme">
                <th mat-header-cell *matHeaderCellDef>Gamme</th>
                <td mat-cell *matCellDef="let vehicle">{{ vehicle.gamme }}</td>
              </ng-container>

              <ng-container matColumnDef="description">
                <th mat-header-cell *matHeaderCellDef>Description</th>
                <td mat-cell *matCellDef="let vehicle">{{ vehicle.description }}</td>
              </ng-container>

              <ng-container matColumnDef="capacitePassagers">
                <th mat-header-cell *matHeaderCellDef>Capacité Passagers</th>
                <td mat-cell *matCellDef="let vehicle">{{ vehicle.capacitePassagers }}</td>
              </ng-container>
              <ng-container matColumnDef="capaciteBagagesCabine">
                <th mat-header-cell *matHeaderCellDef>Bagages Cabine</th>
                <td mat-cell *matCellDef="let vehicle">{{ vehicle.capaciteBagagesCabine }}</td>
              </ng-container>

              <ng-container matColumnDef="capaciteBagagesSoute">
                <th mat-header-cell *matHeaderCellDef>Bagages Soute</th>
                <td mat-cell *matCellDef="let vehicle">{{ vehicle.capaciteBagagesSoute }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let vehicle">
                  <button mat-icon-button color="primary" (click)="editVehicle(vehicle)" matTooltip="Modifier">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="deleteVehicle(vehicle.id)" matTooltip="Supprimer">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <mat-paginator
              [length]="totalItems"
              [pageSize]="pageSize"
              [pageSizeOptions]="[5, 10, 25, 50]"
              (page)="onPageChange($event)">
            </mat-paginator>
          </div>

          <ng-template #noData>
            <div class="no-data">
              <mat-icon>directions_car</mat-icon>
              <p>Aucun véhicule trouvé</p>
            </div>
          </ng-template>
        </mat-tab>
      </mat-tab-group>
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
      margin-bottom: 20px;
    }

    h1 {
      color: #B19540;
      margin: 0;
    }

    .table-container {
      margin-top: 20px;
    }

    table {
      width: 100%;
      background-color: #1e1e1e;
      color: #ffffff;
    }

    .no-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      color: #6D6D6D;
    }

    .no-data mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      margin-bottom: 16px;
    }

    ::ng-deep .mat-mdc-tab-header {
      background-color: #1e1e1e;
    }

    ::ng-deep .mat-mdc-tab-label {
      color: #A7A7A7;
    }

    ::ng-deep .mat-mdc-tab-label-active {
      color: #B19540;
    }

    ::ng-deep .mat-mdc-tab-group.mat-primary .mat-mdc-ink-bar {
      background-color: #B19540;
    }

    ::ng-deep .mat-mdc-paginator {
      background-color: #1e1e1e;
      color: #ffffff;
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

    ::ng-deep .mat-mdc-row:hover {
      background-color: rgba(177, 149, 64, 0.1);
    }
  `]
})
export class VehicleManagementComponent implements OnInit {
  vehicles: any[] = [];
  displayedColumns: string[] = ['gamme', 'description', 'capacitePassagers', 'capaciteBagagesCabine', 'capaciteBagagesSoute', 'actions'];  currentPage = 0;
  pageSize = 10;
  totalItems = 0;

  constructor(
    private vehicleService: VehicleService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadVehicles();
  }

  loadVehicles() {
    this.vehicleService.getAll().subscribe({
      next: (data) => {
        this.vehicles = data; // Assigner directement les données si c'est un tableau
        this.totalItems = data.length; // Utiliser la longueur du tableau pour la pagination
      },
      error: () => this.showError('Erreur lors du chargement des véhicules')
    });
  }
  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadVehicles();
  }

  editVehicle(vehicle: any) {
    const dialogRef = this.dialog.open(VehicleFormDialogComponent, { data: vehicle });
    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.loadVehicles();
          this.showSuccess('Véhicule mis à jour avec succès');
        }
      }
    });
  }

  deleteVehicle(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce véhicule ?')) {
      this.vehicleService.delete(id).subscribe({
        next: () => {
          this.loadVehicles();
          this.showSuccess('Véhicule supprimé avec succès');
        },
        error: () => this.showError('Erreur lors de la suppression du véhicule')
      });
    }
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000 });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Fermer', { duration: 3000, panelClass: ['error-snackbar'] });
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(VehicleFormDialogComponent);
    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.loadVehicles();
          this.showSuccess('Véhicule ajouté avec succès');
        }
      }
    });
  }
}
