import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ReservationService } from '../../services/reservation.service';
import { DatePipe } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ReservationDetailsDialogComponent } from './reservation-details-dialog';
import {MatOption, MatSelect} from '@angular/material/select';

interface Reservation {
  id: number;
  dateHeureReservation: string;
  lieuPriseEnCharge: string;
  lieuDepose: string;
  statut: string;
  montantTotal: number;
  nomClient: string;
  prenomClient: string;
  emailClient: string;
  telephoneClient: string;
  nombrePassagers: number;
  vehicule: {
    id: number;
    gamme?: string;
    marque?: string;
    modele?: string;
  };
}

interface MotifDialogData {
  title: string;
  actionType: 'reject' | 'cancel';
}

@Component({
  selector: 'app-reservation-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatSnackBarModule,
    DatePipe,
    MatSelect,
    MatOption
  ],
  template: `
    <div class="container">
      <header>
        <h1>Gestion des Réservations</h1>
      </header>

      <div class="filter-section">
        <mat-form-field appearance="fill">
          <mat-label>Filtrer par statut</mat-label>
          <mat-select [(value)]="statusFilter" (selectionChange)="onFilterChange()">
            <mat-option value="TOUS">Toutes les réservations</mat-option>
            <mat-option value="EN_ATTENTE">En attente</mat-option>
            <mat-option value="VALIDEE">Validées</mat-option>
            <mat-option value="REFUSEE">Refusées</mat-option>
            <mat-option value="ANNULEE">Annulées</mat-option>
          </mat-select>
        </mat-form-field>

        <button mat-raised-button
                color="accent"
                class="today-button"
                (click)="loadTodayReservations()"
                [class.active]="isShowingTodayReservations">
          <mat-icon>today</mat-icon>
          Réservations du jour
        </button>

        <mat-form-field appearance="fill" class="sort-field">
          <mat-label>Trier par</mat-label>
          <mat-select [(value)]="sortDirection" (selectionChange)="loadReservations()">
            <mat-option value="ASC">Date (croissant)</mat-option>
            <mat-option value="DESC">Date (décroissant)</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
      <div class="table-container" *ngIf="reservations.length > 0; else noData">
        <table mat-table [dataSource]="reservations" class="mat-elevation-z8">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let reservation">{{ reservation.id }}</td>
          </ng-container>

          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>
              Date
              <button mat-icon-button (click)="toggleSortDirection()" matTooltip="Changer l'ordre">
                <mat-icon>{{ sortDirection === 'ASC' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
              </button>
            </th>
            <td mat-cell *matCellDef="let reservation">{{ reservation.dateHeureReservation | date:'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>


          <ng-container matColumnDef="client">
            <th mat-header-cell *matHeaderCellDef>Client</th>
            <td mat-cell *matCellDef="let reservation">{{ reservation.prenomClient }} {{ reservation.nomClient }}</td>
          </ng-container>

          <ng-container matColumnDef="trajet">
            <th mat-header-cell *matHeaderCellDef>Trajet</th>
            <td mat-cell *matCellDef="let reservation">{{ reservation.lieuPriseEnCharge }} → {{ reservation.lieuDepose }}</td>
          </ng-container>

          <ng-container matColumnDef="vehicule">
            <th mat-header-cell *matHeaderCellDef>Véhicule</th>
            <td mat-cell *matCellDef="let reservation">
              <span *ngIf="reservation.gammeVehicule">{{ reservation.gammeVehicule }}</span>
              <span *ngIf="reservation.vehicule?.gamme && !reservation.gammeVehicule">{{ reservation.vehicule.gamme }}</span>
              <span *ngIf="reservation.vehicule?.marque || reservation.vehicule?.modele">
                {{ reservation.vehicule?.marque || '' }} {{ reservation.vehicule?.modele || '' }}
              </span>
              <span *ngIf="!reservation.gammeVehicule && !reservation.vehicule?.gamme && !reservation.vehicule?.marque && !reservation.vehicule?.modele">
                Non spécifié
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="montant">
            <th mat-header-cell *matHeaderCellDef>Montant</th>
            <td mat-cell *matCellDef="let reservation">{{ reservation.montantTotal | currency:'EUR' }}</td>
          </ng-container>

          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>Statut</th>
            <td mat-cell *matCellDef="let reservation">
              <mat-chip [ngClass]="getStatusClass(reservation.statut)">
                {{ getStatusLabel(reservation.statut) }}
              </mat-chip>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let reservation">
              <button mat-icon-button color="primary" (click)="viewDetails(reservation)" matTooltip="Voir les détails">
                <mat-icon>visibility</mat-icon>
              </button>

              <!-- Bouton télécharger PDF pour les réservations validées -->
              <button
                *ngIf="reservation.statut === 'VALIDEE'"
                mat-icon-button
                color="accent"
                (click)="downloadVoucher(reservation.id, reservation.prenomClient + ' ' + reservation.nomClient)"
                matTooltip="Télécharger le bon de réservation"
                [disabled]="isDownloading">
                <mat-icon>download</mat-icon>
              </button>

              <ng-container *ngIf="reservation.statut === 'EN_ATTENTE'">

                <button mat-icon-button color="accent" (click)="approveReservation(reservation.id)" matTooltip="Valider">
                  <mat-icon>check_circle</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="openMotifDialog(reservation.id, 'reject')" matTooltip="Refuser">
                  <mat-icon>cancel</mat-icon>
                </button>
              </ng-container>

              <ng-container *ngIf="reservation.statut === 'VALIDEE'">
                <button mat-icon-button color="warn" (click)="openMotifDialog(reservation.id, 'cancel')" matTooltip="Annuler">
                  <mat-icon>cancel</mat-icon>
                </button>
              </ng-container>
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
          <mat-icon>event_busy</mat-icon>
          <p>Aucune réservation trouvée</p>
        </div>
      </ng-template>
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

    .filter-section {
      margin-bottom: 20px;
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

    .passed-reservation {
      opacity: 0.7;
    }

    ::ng-deep .mat-mdc-row.passed-reservation:hover {
      background-color: rgba(255, 255, 255, 0.05);
    }

    ::ng-deep .mat-mdc-row.passed-reservation .mat-mdc-icon-button[disabled] {
      opacity: 0.5;
    }

    .status-pending {
      background-color: #FFA726 !important;
      color: black;
    }

    .status-approved {
      background-color: #66BB6A !important;
      color: black;
    }

    .status-rejected {
      background-color: #EF5350 !important;
      color: white;
    }

    .status-canceled {
      background-color: #9E9E9E !important;
      color: white;
    }
    .today-button {
      margin-left: 16px;
      background-color: #3d3d3d;
      color: white;
    }

    .today-button.active {
      background-color: #B19540;
      color: black;
    }


    ::ng-deep .mat-mdc-form-field {
      width: 300px;
      background-color: #1e1e1e;
      border-radius: 4px;
    }

    ::ng-deep .mat-mdc-select-value {
      color: #ffffff;
    }

    ::ng-deep .mat-mdc-select-arrow {
      color: #B19540;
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

    ::ng-deep .mat-mdc-tooltip {
      background-color: #1e1e1e;
      color: #ffffff;
    }
    .sort-field {
      margin-left: 20px;
      width: 200px;
    }

  `]
})
export class ReservationManagementComponent implements OnInit {
  reservations: any[] = [];
  displayedColumns: string[] = ['id', 'date', 'client', 'trajet', 'vehicule', 'montant', 'statut', 'actions'];
  currentPage = 0;
  pageSize = 10;
  totalItems = 0;
  statusFilter = 'TOUS';
  isDownloading = false;
  sortField = 'dateHeureReservation';
  sortDirection = 'DESC'; // 'ASC' pour croissant, 'DESC' pour décroissant
  isShowingTodayReservations = false;
  previousFilter = 'TOUS'; // Pour stocker le filtre précédent


  constructor(
    private reservationService: ReservationService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    if (this.statusFilter === 'TOUS') {
      this.reservationService.getAllReservationsWithSort(
        this.currentPage,
        this.pageSize,
        this.sortField,
        this.sortDirection
      ).subscribe({
        next: (data) => {
          this.reservations = data.content;
          this.totalItems = data.totalElements;
        },
        error: (error) => {
          console.error('Error loading reservations', error);
          this.showError('Erreur lors du chargement des réservations');
          this.reservations = [];
          this.totalItems = 0;
        }
      });
    } else {
      this.reservationService.getReservationsByStatusWithSort(
        this.statusFilter,
        this.currentPage,
        this.pageSize,
        this.sortField,
        this.sortDirection
      ).subscribe({
        next: (data) => {
          this.reservations = data.content;
          this.totalItems = data.totalElements;
        },
        error: (error) => {
          console.error(`Error loading ${this.statusFilter} reservations`, error);
          this.showError(`Erreur lors du chargement des réservations ${this.getStatusLabel(this.statusFilter).toLowerCase()}`);
          this.reservations = [];
          this.totalItems = 0;
        }
      });
    }
  }

  loadTodayReservations() {
    // Si déjà actif, revenir au filtre précédent
    if (this.isShowingTodayReservations) {
      this.isShowingTodayReservations = false;
      this.statusFilter = this.previousFilter;
      this.loadReservations();
      return;
    }

    // Sauvegarder le filtre actuel et activer le mode "aujourd'hui"
    this.previousFilter = this.statusFilter;
    this.isShowingTodayReservations = true;
    this.currentPage = 0;

    this.reservationService.getReservationsToday(
      this.currentPage,
      this.pageSize,
      this.sortField,
      this.sortDirection
    ).subscribe({
      next: (data) => {
        this.reservations = data.content;
        this.totalItems = data.totalElements;
      },
      error: (error) => {
        console.error('Error loading today\'s reservations', error);
        this.showError('Erreur lors du chargement des réservations du jour');
        this.reservations = [];
        this.totalItems = 0;
      }
    });
  }

  toggleSortDirection() {
    console.log("Direction de tri avant : ", this.sortDirection);
    this.sortDirection = this.sortDirection === 'ASC' ? 'DESC' : 'ASC';
    console.log("Direction de tri après : ", this.sortDirection);

    if (this.isShowingTodayReservations) {
      this.loadTodayReservations();
    } else {
      this.loadReservations();
    }
  }


  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;

    if (this.isShowingTodayReservations) {
      this.loadTodayReservations();
    } else {
      this.loadReservations();
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'VALIDEE': return 'Validée';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE': return 'Annulée';
      case 'TOUS': return 'Toutes';
      default: return status;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE':
        return 'status-pending';
      case 'VALIDEE':
        return 'status-approved';
      case 'REFUSEE':
        return 'status-rejected';
      case 'ANNULEE':
        return 'status-canceled';
      default:
        return '';
    }
  }

  onFilterChange() {
    this.currentPage = 0;
    this.isShowingTodayReservations = false;
    this.loadReservations();
  }


  viewDetails(reservation: Reservation) {
    this.reservationService.getReservationDetails(reservation.id).subscribe({
      next: (detailedReservation) => {
        this.dialog.open(ReservationDetailsDialogComponent, {
          width: '600px',
          data: detailedReservation
        });
      },
      error: (error) => {
        console.error('Error loading reservation details', error);
        this.showError('Erreur lors du chargement des détails de la réservation');
      }
    });
  }

  downloadVoucher(reservationId: number, clientName: string) {
    this.isDownloading = true;

    this.reservationService.downloadReservationVoucher(reservationId).subscribe({
      next: (blob) => {
        // Créer un lien de téléchargement
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;

        // Nom du fichier avec référence et nom du client
        const fileName = `bon-reservation-WVTC${String(reservationId).padStart(6, '0')}-${clientName.replace(/\s+/g, '-')}.pdf`;
        link.download = fileName;

        // Déclencher le téléchargement
        document.body.appendChild(link);
        link.click();

        // Nettoyer
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        this.showSuccess('Bon de réservation téléchargé avec succès');
        this.isDownloading = false;
      },
      error: (error) => {
        console.error('Error downloading voucher', error);
        this.showError('Erreur lors du téléchargement du bon de réservation');
        this.isDownloading = false;
      }
    });
  }

  approveReservation(id: number) {
    // Récupérer la réservation par ID pour vérifier sa date
    const reservation = this.reservations.find(r => r.id === id);

    if (reservation && this.isReservationPassed(reservation.dateHeureReservation)) {
      this.showError('Impossible de valider une réservation dont la date est passée');
      return;
    }

    this.reservationService.approveReservation(id).subscribe({
      next: (_) => {
        this.showSuccess('Réservation validée avec succès');
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error approving reservation', error);
        this.showError('Erreur lors de la validation de la réservation');
      }
    });
  }

  openMotifDialog(id: number, actionType: 'reject' | 'cancel') {
    // Récupérer la réservation par ID pour vérifier sa date
    const reservation = this.reservations.find(r => r.id === id);

    if (reservation && this.isReservationPassed(reservation.dateHeureReservation)) {
      this.showError(`Impossible de ${actionType === 'reject' ? 'refuser' : 'annuler'} une réservation dont la date est passée`);
      return;
    }

    const dialogRef = this.dialog.open(MotifDialogComponent, {
      width: '400px',
      data: {
        title: actionType === 'reject' ? 'Refuser la réservation' : 'Annuler la réservation',
        actionType: actionType
      }
    });

    dialogRef.afterClosed().subscribe(motif => {
      if (motif) {
        if (actionType === 'reject') {
          this.rejectReservation(id, motif);
        } else {
          this.cancelReservation(id, motif);
        }
      }
    });
  }

  rejectReservation(id: number, motif: string) {
    this.reservationService.rejectReservation(id, motif).subscribe({
      next: (_) => {
        this.showSuccess('Réservation refusée');
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error rejecting reservation', error);
        this.showError('Erreur lors du refus de la réservation');
      }
    });
  }

  cancelReservation(id: number, motif: string) {
    this.reservationService.cancelReservationAdmin(id, motif).subscribe({
      next: (_) => {
        this.showSuccess('Réservation annulée');
        this.loadReservations();
      },
      error: (error) => {
        console.error('Error canceling reservation', error);
        this.showError('Erreur lors de l\'annulation de la réservation');
      }
    });
  }
  isReservationPassed(dateHeureReservation: string): boolean {
    const reservationDate = new Date(dateHeureReservation);
    const currentDate = new Date();
    return reservationDate < currentDate;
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

@Component({
  selector: 'app-motif-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <form [formGroup]="motifForm">
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Motif</mat-label>
          <textarea
            matInput
            formControlName="motif"
            placeholder="Veuillez indiquer le motif"
            rows="4">
          </textarea>
          <mat-error *ngIf="motifForm.get('motif')?.hasError('required')">
            Le motif est requis
          </mat-error>


        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button
        mat-raised-button
        [color]="data.actionType === 'reject' ? 'warn' : 'accent'"
        [disabled]="!motifForm.valid"
        (click)="onSubmit()">
        {{ data.actionType === 'reject' ? 'Refuser' : 'Annuler' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
    }

    ::ng-deep .mat-mdc-dialog-container {
      background-color: #1e1e1e;
      color: #ffffff;
    }

    ::ng-deep .mat-mdc-dialog-title {
      color: #B19540;
    }
  `]
})
export class MotifDialogComponent {
  motifForm: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<MotifDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MotifDialogData
  ) {
    this.motifForm = new FormGroup({
      motif: new FormControl('', [Validators.required])
    });
  }

  onSubmit() {
    if (this.motifForm.valid) {
      this.dialogRef.close(this.motifForm.value.motif);
    }
  }
}
