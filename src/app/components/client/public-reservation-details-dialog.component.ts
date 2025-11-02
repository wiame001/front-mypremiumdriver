import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-public-reservation-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>Détails de la réservation</h2>

    <mat-dialog-content *ngIf="!loading && reservation; else loadingTemplate">
      <div class="detail-row">
        <span class="label">Référence:</span>
        <span class="value">{{reservation.id}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Statut:</span>
        <span class="value status-chip" [ngClass]="getStatusClass(reservation.statut)">{{reservation.statut}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Date et heure:</span>
        <span class="value">{{reservation.dateHeureReservation | date:'dd/MM/yyyy HH:mm'}}</span>
      </div>
      <div class="detail-row" *ngIf="reservation.vehiculeDetails">
        <span class="label">Véhicule:</span>
        <span class="value">{{reservation.vehiculeDetails.marque}} {{reservation.vehiculeDetails.modele}} ({{reservation.vehiculeDetails.gamme}})</span>
      </div>
      <div class="detail-row">
        <span class="label">Adresse de départ:</span>
        <span class="value">{{reservation.lieuPriseEnCharge}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Adresse d'arrivée:</span>
        <span class="value">{{reservation.lieuDepose}}</span>
      </div>
      <div class="detail-row" *ngIf="reservation.distance">
        <span class="label">Distance:</span>
        <span class="value">{{reservation.distance}} km</span>
      </div>
      <div class="detail-row">
        <span class="label">Nombre de passagers:</span>
        <span class="value">{{reservation.nombrePassagers}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Bagages:</span>
        <span class="value">{{reservation.nombreBagagesCabine}} en cabine, {{reservation.nombreBagagesSoute}} en soute</span>
      </div>
      <div class="detail-row" *ngIf="reservation.siegeBebe || reservation.rehausseur">
        <span class="label">Options:</span>
        <span class="value">
          <span *ngIf="reservation.siegeBebe">Siège bébé</span>
          <span *ngIf="reservation.siegeBebe && reservation.rehausseur">, </span>
          <span *ngIf="reservation.rehausseur">Rehausseur</span>
        </span>
      </div>
      <div class="detail-row">
        <span class="label">Montant total:</span>
        <span class="value price">{{reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
      </div>
      <div class="detail-row" *ngIf="reservation.commentaires">
        <span class="label">Commentaires:</span>
        <span class="value">{{reservation.commentaires}}</span>
      </div>
      <div class="detail-row" *ngIf="reservation.motifRefusAnnulation">
        <span class="label">Motif de refus/annulation:</span>
        <span class="value">{{reservation.motifRefusAnnulation}}</span>
      </div>
    </mat-dialog-content>

    <ng-template #loadingTemplate>
      <mat-dialog-content class="loading-content">
        <div class="loading-spinner">
          <mat-spinner diameter="40"></mat-spinner>
          <p>Chargement des détails...</p>
        </div>
      </mat-dialog-content>
    </ng-template>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fermer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .detail-row {
      margin-bottom: 12px;
      display: flex;
    }
    .label {
      font-weight: 500;
      width: 180px;
      color: #555;
    }
    .value {
      flex: 1;
    }
    .price {
      font-weight: 500;
      color: #d4af37;
    }
    .status-chip {
      padding: 4px 8px;
      border-radius: 16px;
      font-size: 12px;
    }
    .statut-en-attente {
      background-color: #FFF9C4;
      color: #F57F17;
    }
    .statut-validee {
      background-color: #C8E6C9;
      color: #2E7D32;
    }
    .statut-refusee {
      background-color: #FFCDD2;
      color: #C62828;
    }
    .statut-annulee {
      background-color: #CFD8DC;
      color: #546E7A;
    }
    .statut-terminee {
      background-color: #BBDEFB;
      color: #1565C0;
    }
    .loading-content {
      min-height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
    }
  `]
})
export class PublicReservationDetailsDialogComponent implements OnInit {
  reservation: any = null;
  loading = true;
  private apiUrl = 'http://localhost:8080/api';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { reservationId: number, email: string },
    private dialogRef: MatDialogRef<PublicReservationDetailsDialogComponent>,
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadReservationDetails();
  }

  private loadReservationDetails(): void {
    const url = `${this.apiUrl}/reservations/${this.data.reservationId}/public?email=${encodeURIComponent(this.data.email)}`;

    this.http.get(url).subscribe({
      next: (data) => {
        this.reservation = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des détails:', error);
        this.loading = false;
        this.snackBar.open('Impossible de charger les détails de la réservation', 'Fermer', { duration: 3000 });
        this.dialogRef.close();
      }
    });
  }

  getStatusClass(status: string): string {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('attente')) return 'statut-en-attente';
    if (statusLower.includes('valid')) return 'statut-validee';
    if (statusLower.includes('refus')) return 'statut-refusee';
    if (statusLower.includes('annul')) return 'statut-annulee';
    if (statusLower.includes('termin')) return 'statut-terminee';
    return '';
  }
}

