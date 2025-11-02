import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserService } from '../../services/client.service';

@Component({
  selector: 'app-public-cancellation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="warn">warning</mat-icon>
      Confirmer l'annulation
    </h2>

    <mat-dialog-content>
      <div class="warning-section">
        <p>Vous êtes sur le point d'annuler votre réservation :</p>
        <div class="reservation-summary">
          <div><strong>Référence :</strong> {{data.reservation.id}}</div>
          <div><strong>Date :</strong> {{data.reservation.dateHeureReservation | date:'dd/MM/yyyy HH:mm'}}</div>
          <div><strong>Trajet :</strong> {{data.reservation.lieuPriseEnCharge}} → {{data.reservation.lieuDepose}}</div>
          <div><strong>Montant :</strong> {{data.reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</div>
        </div>
      </div>

      <!-- Calcul des frais en cours -->
      <div class="loading-fees" *ngIf="isLoadingFees">
        <mat-spinner diameter="30"></mat-spinner>
        <p>Calcul des frais d'annulation...</p>
      </div>

      <!-- Affichage des frais calculés -->
      <div class="frais-section" *ngIf="fraisCalculation && !isLoadingFees">
        <h3>Votre situation</h3>
        <div class="frais-detail">
          <span>Montant de la réservation:</span>
          <span class="amount">{{data.reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="frais-detail total" [ngClass]="{'gratuit-total': fraisCalculation.annulationGratuite, 'penalite-total': !fraisCalculation.annulationGratuite}">
          <span>Montant dû à My Premium Driver:</span>
          <span class="amount" [class.gratuit]="fraisCalculation.annulationGratuite" [class.penalty]="!fraisCalculation.annulationGratuite">
            {{fraisCalculation.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}}
          </span>
        </div>
        <div class="explication">
          <mat-icon [color]="fraisCalculation.annulationGratuite ? 'primary' : 'warn'">info</mat-icon>
          <span>{{fraisCalculation.explication}}</span>
        </div>
      </div>

      <!-- Politique d'annulation générale -->
      <div class="politique-section" *ngIf="!isLoadingFees">
        <h3>Politique d'annulation</h3>
        <div class="politique-text">
          <p><strong>Des pénalités peuvent s'appliquer :</strong></p>
          <ul>
            <li><strong>Moins de 2 heures</strong> avant la réservation : <span class="penalty">80%</span> du montant dû</li>
            <li><strong>Entre 2 et 24 heures</strong> avant la réservation : <span class="penalty">50%</span> du montant dû</li>
            <li><strong>Plus de 24 heures</strong> avant la réservation : <span class="gratuit">0%</span> (annulation gratuite)</li>
          </ul>
          <p class="no-show"><strong>En cas de non-présentation</strong> du client à l'heure et au lieu convenus,
            SAS MY PREMIUM DRIVER facturera <span class="penalty">l'intégralité</span> de la course.</p>
        </div>
      </div>

      <form [formGroup]="cancellationForm">
        <mat-form-field appearance="fill" style="width: 100%;">
          <mat-label>Motif d'annulation (optionnel)</mat-label>
          <textarea matInput formControlName="motif" rows="3"
                    placeholder="Ex: Changement de programme, problème de santé..."></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-button color="warn" (click)="confirmCancellation()"
              [disabled]="isProcessing || isLoadingFees">
        <mat-icon>check</mat-icon>
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .warning-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 8px;
    }

    .reservation-summary {
      margin-top: 15px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 6px;
      border-left: 4px solid #d4af37;
    }

    .reservation-summary div {
      margin-bottom: 8px;
    }

    .loading-fees {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
      padding: 30px;
      text-align: center;
    }

    .frais-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #e8f4fd;
      border-radius: 8px;
      border: 1px solid #b3d9f2;
    }

    .frais-detail {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      padding: 5px 0;
    }

    .frais-detail.total {
      font-weight: bold;
      border-top: 2px solid #d4af37;
      padding: 12px 0;
      margin-top: 15px;
      font-size: 1.1em;
      border-radius: 6px;
    }

    .gratuit-total {
      background-color: #d4edda;
      padding: 12px;
      border: 1px solid #c3e6cb;
    }

    .penalite-total {
      background-color: #f8d7da;
      padding: 12px;
      border: 1px solid #f5c6cb;
    }

    .amount {
      font-weight: 500;
    }

    .amount.gratuit {
      color: #28a745;
      font-size: 1.2em;
    }

    .amount.penalty {
      color: #dc3545;
      font-size: 1.2em;
    }

    .explication {
      margin-top: 15px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px;
      background-color: rgba(255,255,255,0.7);
      border-radius: 4px;
      font-style: italic;
      font-size: 0.9em;
    }

    .politique-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #d4af37;
    }

    .politique-text ul {
      margin: 10px 0;
      padding-left: 20px;
    }

    .politique-text li {
      margin-bottom: 8px;
    }

    .penalty {
      color: #dc3545;
      font-weight: bold;
    }

    .gratuit {
      color: #28a745;
      font-weight: bold;
    }

    .no-show {
      margin-top: 15px;
      padding: 10px;
      background-color: #f8d7da;
      border-radius: 4px;
      font-size: 0.9em;
    }

    h2 {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  `]
})
export class PublicCancellationDialogComponent implements OnInit {
  cancellationForm: FormGroup;
  isProcessing = false;
  isLoadingFees = true;
  fraisCalculation: any = null;
  private apiUrl = 'http://localhost:8080/api';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { reservation: any },
    private dialogRef: MatDialogRef<PublicCancellationDialogComponent>,
    private fb: FormBuilder,
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private userService: UserService
  ) {
    this.cancellationForm = this.fb.group({
      motif: ['']
    });
  }

  ngOnInit(): void {
    this.calculateCancellationFees();
  }

  private calculateCancellationFees(): void {
    const reservation = this.data.reservation;

    // Essayer d'abord avec l'endpoint dédié s'il existe
    this.userService.calculateCancellationFees(reservation.id)
      .subscribe({
        next: (frais) => {
          this.fraisCalculation = frais;
          this.isLoadingFees = false;
        },
        error: (error) => {
          console.error('Erreur calcul frais via API:', error);
          // Fallback : calcul local
          this.calculateFeesLocally();
        }
      });
  }

  private calculateFeesLocally(): void {
    const reservation = this.data.reservation;
    const now = new Date();
    const reservationDate = new Date(reservation.dateHeureReservation);
    const diffHeures = (reservationDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    let pourcentage = 0;
    let explication = '';

    if (diffHeures < 2) {
      pourcentage = 80;
      explication = "Annulation moins de 2h avant : frais de 80% appliqués.";
    } else if (diffHeures < 24) {
      pourcentage = 50;
      explication = "Annulation entre 2h et 24h avant : frais de 50% appliqués.";
    } else {
      pourcentage = 0;
      explication = "Annulation plus de 24h à l'avance : aucun frais appliqué.";
    }

    const fraisAnnulation = (reservation.montantTotal * pourcentage) / 100;

    this.fraisCalculation = {
      fraisAnnulation: fraisAnnulation,
      annulationGratuite: pourcentage === 0,
      explication: explication
    };

    this.isLoadingFees = false;
  }

  confirmCancellation(): void {
    this.isProcessing = true;
    const reservation = this.data.reservation;
    const motif = this.cancellationForm.get('motif')?.value;

    this.userService.cancelReservationPublic(reservation.id, reservation.emailClient, motif)
      .subscribe({
        next: (response) => {
          this.isProcessing = false;
          this.snackBar.open('Réservation annulée avec succès', 'Fermer', { duration: 3000 });
          this.dialogRef.close(true);
        },
        error: (error) => {
          this.isProcessing = false;
          console.error('Erreur lors de l\'annulation:', error);
          const errorMessage = error.error?.error || 'Impossible d\'annuler la réservation';
          this.snackBar.open(errorMessage, 'Fermer', { duration: 5000 });
        }
      });
  }
}
