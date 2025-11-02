import {Component, Inject, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import {MatDialogModule, MatDialog, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UserService } from '../../services/client.service';

@Component({
  selector: 'app-client-reservations',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="reservations-container">
      <h2>Mes réservations</h2>

      <mat-card class="reservations-table-card">
        <mat-card-content>
          <table mat-table [dataSource]="reservations" class="reservations-table">
            <ng-container matColumnDef="dateHeure">
              <th mat-header-cell *matHeaderCellDef>Date et heure</th>
              <td mat-cell *matCellDef="let reservation">{{reservation.dateHeureReservation | date:'dd/MM/yyyy HH:mm'}}</td>
            </ng-container>

            <ng-container matColumnDef="depart">
              <th mat-header-cell *matHeaderCellDef>Départ</th>
              <td mat-cell *matCellDef="let reservation">{{reservation.lieuPriseEnCharge}}</td>
            </ng-container>

            <ng-container matColumnDef="arrivee">
              <th mat-header-cell *matHeaderCellDef>Arrivée</th>
              <td mat-cell *matCellDef="let reservation">{{reservation.lieuDepose}}</td>
            </ng-container>

            <ng-container matColumnDef="statut">
              <th mat-header-cell *matHeaderCellDef>Statut</th>
              <td mat-cell *matCellDef="let reservation">
                <span class="statut-chip" [ngClass]="getStatutClass(reservation.statut)">
                  {{reservation.statut}}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="montant">
              <th mat-header-cell *matHeaderCellDef>Montant</th>
              <td mat-cell *matCellDef="let reservation">
                {{reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let reservation">
                <button mat-icon-button color="primary" (click)="viewDetails(reservation)">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button color="warn"
                        *ngIf="canCancel(reservation)"
                        (click)="cancelReservation(reservation)">
                  <mat-icon>cancel</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <div class="no-reservations" *ngIf="reservations.length === 0">
            Vous n'avez pas encore de réservations.
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .reservations-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h2 {
      margin-bottom: 20px;
      color: #000;
      border-bottom: 2px solid #d4af37;
      padding-bottom: 10px;
    }

    .reservations-table-card {
      margin-bottom: 20px;
    }

    .reservations-table {
      width: 100%;
    }

    .statut-chip {
      padding: 4px 8px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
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

    .no-reservations {
      padding: 20px;
      text-align: center;
      font-style: italic;
      color: #757575;
    }
  `]
})
export class ClientReservationsComponent implements OnInit {
  reservations: any[] = [];
  displayedColumns: string[] = ['dateHeure', 'depart', 'arrivee', 'statut', 'montant', 'actions'];

  constructor(
    private http: HttpClient,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.http.get<any[]>('http://localhost:8080/api/reservations/mes-reservations')
      .subscribe({
        next: (data) => {
          this.reservations = data;
        },
        error: (error) => {
          console.error('Error loading reservations:', error);
          this.snackBar.open('Impossible de charger vos réservations', 'Fermer', { duration: 3000 });
        }
      });
  }

  getStatutClass(statut: string): string {
    const status = statut.toLowerCase();
    if (status.includes('attente')) return 'statut-en-attente';
    if (status.includes('valid')) return 'statut-validee';
    if (status.includes('refus')) return 'statut-refusee';
    if (status.includes('annul')) return 'statut-annulee';
    if (status.includes('termin')) return 'statut-terminee';
    return '';
  }

  canCancel(reservation: any): boolean {
    const status = reservation.statut.toLowerCase();

    // Vérifier si le statut permet l'annulation
    const statusAllowsCancellation = status.includes('attente') || status.includes('valid');

    // Vérifier si la réservation n'est pas passée
    const reservationDate = new Date(reservation.dateHeureReservation);
    const now = new Date();
    const isNotPassed = reservationDate > now;

    return statusAllowsCancellation && isNotPassed;
  }

  viewDetails(reservation: any): void {
    this.dialog.open(ReservationDetailsDialog, {
      width: '600px',
      data: reservation
    });
  }

  cancelReservation(reservation: any): void {
    // D'abord calculer les frais d'annulation
    this.userService.calculateCancellationFees(reservation.id).subscribe({
      next: (fraisData) => {
        const dialogRef = this.dialog.open(CancellationConfirmationDialog, {
          width: '500px',
          data: {
            reservation,
            frais: fraisData
          }
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            // Pour les clients connectés, utiliser l'endpoint standard
            this.http.put(`http://localhost:8080/api/reservations/${reservation.id}/annuler`, { motif: result.motif })
              .subscribe({
                next: (response) => {
                  this.snackBar.open('Réservation annulée avec succès', 'Fermer', { duration: 3000 });
                  this.loadReservations();

                  // Afficher un résumé de l'annulation
                  this.dialog.open(CancellationSummaryDialog, {
                    width: '500px',
                    data: response
                  });
                },
                error: (error) => {
                  console.error('Erreur lors de l\'annulation:', error);
                  this.snackBar.open(
                    error.error?.error || 'Impossible d\'annuler la réservation',
                    'Fermer',
                    { duration: 5000 }
                  );
                }
              });
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors du calcul des frais:', error);
        this.snackBar.open('Impossible de calculer les frais d\'annulation', 'Fermer', { duration: 3000 });
      }
    });
  }
}

@Component({
  selector: 'reservation-details-dialog',
  template: `
    <h2 mat-dialog-title>Détails de la réservation</h2>
    <mat-dialog-content>
      <div class="detail-row">
        <span class="label">Référence:</span>
        <span class="value">{{data.id}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Statut:</span>
        <span class="value status-chip" [ngClass]="getStatusClass(data.statut)">{{data.statut}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Date et heure:</span>
        <span class="value">{{data.dateHeureReservation | date:'dd/MM/yyyy HH:mm'}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Véhicule:</span>
        <span class="value">{{data.vehiculeDetails?.marque}} {{data.vehiculeDetails?.modele}} ({{data.vehiculeDetails?.gamme}})</span>
      </div>
      <div class="detail-row">
        <span class="label">Adresse de départ:</span>
        <span class="value">{{data.lieuPriseEnCharge}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Adresse d'arrivée:</span>
        <span class="value">{{data.lieuDepose}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Distance:</span>
        <span class="value">{{data.distance}} km</span>
      </div>
      <div class="detail-row">
        <span class="label">Nombre de passagers:</span>
        <span class="value">{{data.nombrePassagers}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Bagages:</span>
        <span class="value">{{data.nombreBagagesCabine}} en cabine, {{data.nombreBagagesSoute}} en soute</span>
      </div>
      <div class="detail-row" *ngIf="data.siegeBebe || data.rehausseur">
        <span class="label">Options:</span>
        <span class="value">
          <span *ngIf="data.siegeBebe">Siège bébé</span>
          <span *ngIf="data.siegeBebe && data.rehausseur">, </span>
          <span *ngIf="data.rehausseur">Rehausseur</span>
        </span>
      </div>
      <div class="detail-row">
        <span class="label">Montant total:</span>
        <span class="value price">{{data.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
      </div>
      <div class="detail-row" *ngIf="data.commentaires">
        <span class="label">Commentaires:</span>
        <span class="value">{{data.commentaires}}</span>
      </div>
      <div class="detail-row" *ngIf="data.motifRefusAnnulation">
        <span class="label">Motif de refus/annulation:</span>
        <span class="value">{{data.motifRefusAnnulation}}</span>
      </div>
    </mat-dialog-content>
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
  `],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ]
})
export class ReservationDetailsDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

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

// Dialog de confirmation d'annulation avec frais détaillés
// Dialog de confirmation d'annulation avec frais détaillés (VERSION CORRIGÉE)
@Component({
  selector: 'cancellation-confirmation-dialog',
  template: `
    <h2 mat-dialog-title>Confirmer l'annulation</h2>
    <mat-dialog-content>
      <div class="warning-section">
        <mat-icon color="warn">warning</mat-icon>
        <p>Vous êtes sur le point d'annuler votre réservation.</p>
      </div>

      <div class="politique-section">
        <h3>Politique d'annulation</h3>
        <div class="politique-text">
          <p><strong>Passé ce délai, des pénalités s'appliquent :</strong></p>
          <ul>
            <li><strong>Moins de 2 heures</strong> avant la réservation : <span class="penalty">80%</span> du montant dû</li>
            <li><strong>Entre 2 et 24 heures</strong> avant la réservation : <span class="penalty">50%</span> du montant dû</li>
            <li><strong>Plus de 24 heures</strong> avant la réservation : <span class="gratuit">0%</span> (annulation gratuite)</li>
          </ul>
          <p class="no-show"><strong>En cas de non-présentation</strong> du client à l'heure et au lieu convenus,
            SAS MY PREMIUM DRIVER facturera <span class="penalty">l'intégralité</span> de la course.</p>
        </div>
      </div>

      <div class="frais-section">
        <h3>Votre situation</h3>
        <div class="frais-detail">
          <span>Montant de la réservation:</span>
          <span class="amount">{{data.reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="frais-detail total" [ngClass]="{'gratuit-total': data.frais.annulationGratuite, 'penalite-total': !data.frais.annulationGratuite}">
          <span>Montant dû à My Premium Driver:</span>
          <span class="amount" [class.gratuit]="data.frais.annulationGratuite" [class.penalty]="!data.frais.annulationGratuite">
            {{data.frais.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}}
          </span>
        </div>
        <div class="explication">
          <mat-icon [color]="data.frais.annulationGratuite ? 'primary' : 'warn'">info</mat-icon>
          <span>{{getExplicationText()}}</span>
        </div>
      </div>

      <form [formGroup]="motifForm">
        <mat-form-field appearance="fill" style="width: 100%;">
          <mat-label>Motif d'annulation (optionnel)</mat-label>
          <textarea matInput formControlName="motif" rows="3"
                    placeholder="Ex: Changement de programme, problème de santé..."></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-button color="warn" [mat-dialog-close]="motifForm.value">
        <mat-icon>check</mat-icon>
        Confirmer l'annulation
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .warning-section {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding: 15px;
      background-color: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 8px;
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
      padding-top: 12px;
      margin-top: 15px;
      font-size: 1.1em;
    }

    .gratuit-total {
      background-color: #d4edda;
      padding: 12px;
      border-radius: 6px;
      border: 1px solid #c3e6cb;
    }

    .penalite-total {
      background-color: #f8d7da;
      padding: 12px;
      border-radius: 6px;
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
  `],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule
  ]
})
export class CancellationConfirmationDialog implements OnInit {
  motifForm: FormGroup;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.motifForm = this.fb.group({
      motif: ['']
    });
  }

  ngOnInit(): void {}

  getExplicationText(): string {
    if (this.data.frais.annulationGratuite) {
      return "Annulation gratuite : vous n'avez rien à payer à My Premium Driver.";
    } else {
      const pourcentage = this.getPourcentagePenalite();
      return `Frais d'annulation de ${pourcentage}% appliqués selon notre politique d'annulation.`;
    }
  }

  private getPourcentagePenalite(): number {
    const reservation = this.data.reservation;
    const now = new Date();
    const reservationDate = new Date(reservation.dateHeureReservation);
    const diffHeures = (reservationDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHeures < 2) return 80;
    if (diffHeures < 24) return 50;
    return 0;
  }
}

// Dialog de résumé d'annulation (VERSION CORRIGÉE)
@Component({
  selector: 'cancellation-summary-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="primary">check_circle</mat-icon>
      Annulation confirmée
    </h2>
    <mat-dialog-content>
      <div class="success-section">
        <p>Votre réservation a été annulée avec succès.</p>
      </div>

      <div class="summary-section">
        <h3>Résumé financier</h3>
        <div class="summary-detail">
          <span>Réservation N°:</span>
          <span><strong>{{data.reservation.id}}</strong></span>
        </div>
        <div class="summary-detail">
          <span>Montant de la réservation:</span>
          <span>{{data.reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="summary-detail total" [ngClass]="{'gratuit-total': data.fraisAnnulation == 0, 'penalite-total': data.fraisAnnulation > 0}">
          <span>Montant dû à My Premium Driver:</span>
          <span class="montant-du" [class.gratuit]="data.fraisAnnulation == 0" [class.penalty]="data.fraisAnnulation > 0">
            {{data.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}}
          </span>
        </div>
        <div class="explication-box">
          <mat-icon [color]="data.fraisAnnulation == 0 ? 'primary' : 'warn'">info</mat-icon>
          <span>{{getExplicationSummary()}}</span>
        </div>
      </div>

      <div class="info-section">
        <mat-icon color="primary">email</mat-icon>
        <div>
          <p><strong>Confirmation par email</strong></p>
          <p>Un email de confirmation vous a été envoyé avec tous les détails de l'annulation </p>
        </div>
      </div>

      <div class="timeline-section gratuit-section" *ngIf="data.fraisAnnulation == 0">
        <mat-icon color="primary">schedule</mat-icon>
        <div>
          <p><strong>Annulation gratuite</strong></p>
          <p>Votre annulation étant effectuée plus de 24h à l'avance, aucun frais ne s'applique. Vous n'avez rien à payer.</p>
        </div>
      </div>

      <div class="timeline-section penalite-section" *ngIf="data.fraisAnnulation > 0">
        <mat-icon color="warn">schedule</mat-icon>
        <div>
          <p><strong>Frais d'annulation appliqués</strong></p>
          <p>Conformément à notre politique d'annulation, vous devrez régler {{data.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}} à My Premium Driver.</p>
          <p class="paiement-info">Le paiement sera à effectuer selon les modalités habituelles.</p>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close color="primary">
        <mat-icon>close</mat-icon>
        Fermer
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .success-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
      border-radius: 8px;
      text-align: center;
    }

    .summary-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #dee2e6;
    }

    .summary-detail {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      padding: 5px 0;
    }

    .summary-detail.total {
      font-weight: bold;
      border-top: 2px solid #d4af37;
      padding: 12px;
      margin-top: 15px;
      font-size: 1.1em;
      border-radius: 6px;
    }

    .gratuit-total {
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
    }

    .penalite-total {
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
    }

    .montant-du {
      font-weight: bold;
      font-size: 1.2em;
    }

    .montant-du.gratuit {
      color: #28a745;
    }

    .montant-du.penalty {
      color: #dc3545;
    }

    .explication-box {
      margin-top: 15px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 12px;
      background-color: rgba(255,255,255,0.8);
      border-radius: 6px;
      font-style: italic;
      font-size: 0.9em;
    }

    .info-section {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 15px;
      background-color: #e3f2fd;
      border-radius: 8px;
      margin-bottom: 15px;
    }

    .timeline-section {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 10px;
    }

    .gratuit-section {
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
    }

    .penalite-section {
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
    }

    .info-section div, .timeline-section div {
      flex: 1;
    }

    .info-section p, .timeline-section p {
      margin: 5px 0;
    }

    .paiement-info {
      font-style: italic;
      font-size: 0.9em;
      color: #6c757d;
      margin-top: 8px;
    }
  `],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule]
})
export class CancellationSummaryDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  getExplicationSummary(): string {
    if (this.data.fraisAnnulation == 0) {
      return "Annulation effectuée plus de 24h à l'avance : aucun frais appliqué.";
    } else {
      const pourcentage = this.getPourcentagePenalite();
      return `Frais d'annulation de ${pourcentage}% du montant total selon notre politique d'annulation.`;
    }
  }

  private getPourcentagePenalite(): number {
    const reservation = this.data.reservation;
    const frais = this.data.fraisAnnulation;
    const total = reservation.montantTotal;

    return Math.round((frais / total) * 100);
  }
}
