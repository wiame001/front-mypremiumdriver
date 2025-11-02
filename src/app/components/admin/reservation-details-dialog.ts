import { Component, Inject } from "@angular/core";

import { CommonModule, DatePipe } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from "@angular/material/icon";
import { MatChipsModule } from "@angular/material/chips";
import {ReservationService} from '../../services/reservation.service';

@Component({
  selector: 'app-reservation-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    DatePipe
  ],
  template: `
    <h2 mat-dialog-title>Détails de la réservation #{{ data.id }}</h2>
    <mat-dialog-content>
      <div class="detail-section">
        <h3>Informations générales</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">Statut:</span>
            <mat-chip [ngClass]="getStatusClass(data.statut)">{{ data.statut }}</mat-chip>
          </div>
          <div class="detail-item">
            <span class="label">Date et heure:</span>
            <span>{{ data.dateHeureReservation | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Montant total:</span>
            <span>{{ data.montantTotal | currency:'EUR' }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Client</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">Nom:</span>
            <span>{{ data.prenomClient }} {{ data.nomClient }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Email:</span>
            <span>{{ data.emailClient }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Téléphone:</span>
            <span>{{ data.telephoneClient }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Trajet</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">Départ:</span>
            <span>{{ data.lieuPriseEnCharge }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Arrivée:</span>
            <span>{{ data.lieuDepose }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Véhicule</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">Modèle:</span>
            <span>{{ data.vehicule?.marque }} {{ data.vehicule?.modele }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Options</h3>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="label">Passagers:</span>
            <span>{{ data.nombrePassagers }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Bagages cabine:</span>
            <span>{{ data.nombreBagagesCabine }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Bagages soute:</span>
            <span>{{ data.nombreBagagesSoute }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Siège bébé:</span>
            <span>{{ data.siegeBebe ? 'Oui' : 'Non' }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Rehausseur:</span>
            <span>{{ data.rehausseur ? 'Oui' : 'Non' }}</span>
          </div>
        </div>
      </div>

      <div class="detail-section" *ngIf="data.commentaires">
        <h3>Commentaires</h3>
        <p>{{ data.commentaires }}</p>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Fermer</button>
      <button
        mat-raised-button
        color="accent"
        *ngIf="data.statut === 'VALIDEE'"
        (click)="downloadVoucher()">
        Télécharger le bon de réservation
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .detail-section {
      margin-bottom: 1.5rem;
    }

    h3 {
      color: #B19540;
      border-bottom: 1px solid #444;
      padding-bottom: 5px;
      margin-bottom: 10px;
    }

    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 10px;
    }

    .detail-item {
      margin-bottom: 8px;
    }

    .label {
      font-weight: 500;
      color: #A7A7A7;
      display: block;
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
  `]
})
export class ReservationDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ReservationDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private reservationService: ReservationService
  ) {}

  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'status-pending';
      case 'VALIDEE': return 'status-approved';
      case 'REFUSEE': return 'status-rejected';
      case 'ANNULEE': return 'status-canceled';
      default: return '';
    }
  }
  downloadVoucher() {
    this.reservationService.downloadReservationVoucher(this.data.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const fileName = `bon-reservation-WVTC${String(this.data.id).padStart(6, '0')}-${this.data.prenomClient}-${this.data.nomClient}.pdf`;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Erreur lors du téléchargement du bon de réservation', error);
        alert(`Erreur: ${error.message || 'Une erreur est survenue'}`);
      }
    });
  }
}
