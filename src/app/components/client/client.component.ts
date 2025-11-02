// src/app/components/client/client.component.ts
import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { UserService } from '../../services/client.service';

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    ReactiveFormsModule,
    FormsModule
  ],
  template: `
    <div class="client-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Nouvelle réservation</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="reservationForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="fill">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email">
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Lieu de prise en charge</mat-label>
              <input matInput formControlName="lieuPriseEnCharge">
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Lieu de dépose</mat-label>
              <input matInput formControlName="lieuDepose">
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Date et heure</mat-label>
              <input matInput type="datetime-local" formControlName="dateHeure">
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit"
                    [disabled]="reservationForm.invalid">
              Réserver
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card class="mes-reservations">
        <mat-card-header>
          <mat-card-title>Mes réservations</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="email-form" *ngIf="!emailVerified">
            <mat-form-field appearance="fill">
              <mat-label>Entrez votre email pour voir vos réservations</mat-label>
              <input matInput type="email" [(ngModel)]="clientEmail" (keyup.enter)="verifyEmailAndLoadReservations()">
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="verifyEmailAndLoadReservations()">
              Charger mes réservations
            </button>
          </div>

          <div *ngIf="emailVerified">
            <div class="email-info">
              <span>Réservations pour: <strong>{{clientEmail}}</strong></span>
              <button mat-button (click)="resetEmail()">Changer d'email</button>
            </div>

            <table mat-table [dataSource]="reservations" *ngIf="reservations.length > 0">
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Date</th>
                <td mat-cell *matCellDef="let res">{{res.dateHeureReservation | date:'dd/MM/yyyy HH:mm'}}</td>
              </ng-container>

              <ng-container matColumnDef="depart">
                <th mat-header-cell *matHeaderCellDef>Départ</th>
                <td mat-cell *matCellDef="let res">{{res.lieuPriseEnCharge}}</td>
              </ng-container>

              <ng-container matColumnDef="arrivee">
                <th mat-header-cell *matHeaderCellDef>Arrivée</th>
                <td mat-cell *matCellDef="let res">{{res.lieuDepose}}</td>
              </ng-container>

              <ng-container matColumnDef="statut">
                <th mat-header-cell *matHeaderCellDef>Statut</th>
                <td mat-cell *matCellDef="let res">
                  <span class="statut-chip" [ngClass]="getStatutClass(res.statut)">
                    {{res.statut}}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="montant">
                <th mat-header-cell *matHeaderCellDef>Montant</th>
                <td mat-cell *matCellDef="let res">{{res.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let res">
                  <button mat-icon-button color="primary" (click)="viewDetails(res)" title="Voir les détails">
                    <mat-icon>visibility</mat-icon>
                  </button>
                  <button mat-icon-button color="warn"
                          *ngIf="canCancel(res)"
                          (click)="cancelReservation(res)"
                          title="Annuler la réservation">
                    <mat-icon>cancel</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <div class="no-reservations" *ngIf="reservations.length === 0">
              Aucune réservation trouvée pour cette adresse email.
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .client-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 400px;
      margin: 20px 0;
    }
    .mes-reservations {
      margin-top: 20px;
    }
    table {
      width: 100%;
    }
    .email-form {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-bottom: 20px;
    }
    .email-form mat-form-field {
      flex: 1;
    }
    .email-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding: 10px;
      background-color: #f5f5f5;
      border-radius: 4px;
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
export class ClientComponent implements OnInit {
  reservationForm: FormGroup;
  reservations: any[] = [];
  displayedColumns = ['date', 'depart', 'arrivee', 'statut', 'montant', 'actions'];
  clientEmail: string = '';
  emailVerified: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.reservationForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      lieuPriseEnCharge: ['', Validators.required],
      lieuDepose: ['', Validators.required],
      dateHeure: ['', Validators.required]
    });
  }

  ngOnInit() {
    // Ne pas charger automatiquement les réservations
  }

  verifyEmailAndLoadReservations() {
    if (this.clientEmail && this.isValidEmail(this.clientEmail)) {
      this.emailVerified = true;
      this.chargerReservations();
    } else {
      this.snackBar.open('Veuillez entrer une adresse email valide', 'Fermer', { duration: 3000 });
    }
  }

  resetEmail() {
    this.emailVerified = false;
    this.clientEmail = '';
    this.reservations = [];
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  chargerReservations() {
    // Ici vous devrez adapter selon votre API backend pour récupérer les réservations par email
    this.http.get<any[]>(`http://localhost:8080/api/reservations/public?email=${encodeURIComponent(this.clientEmail)}`)
      .subscribe({
        next: (res) => this.reservations = res,
        error: (error) => {
          console.error('Erreur lors du chargement des réservations:', error);
          this.snackBar.open('Erreur lors du chargement des réservations', 'Fermer', { duration: 3000 });
        }
      });
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      this.http.post('/api/reservations', this.reservationForm.value)
        .subscribe({
          next: () => {
            this.snackBar.open('Réservation créée avec succès', 'Fermer', { duration: 3000 });
            if (this.emailVerified) {
              this.chargerReservations();
            }
            this.reservationForm.reset();
          },
          error: (error) => {
            console.error('Erreur lors de la création de la réservation:', error);
            this.snackBar.open('Erreur lors de la création de la réservation', 'Fermer', { duration: 3000 });
          }
        });
    }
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
            frais: fraisData,
            email: this.clientEmail
          }
        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.userService.cancelReservationPublic(reservation.id, this.clientEmail, result.motif)
              .subscribe({
                next: (response) => {
                  this.snackBar.open('Réservation annulée avec succès', 'Fermer', { duration: 3000 });
                  this.chargerReservations();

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

// Dialog pour les détails de la réservation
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
        <span class="label">Email client:</span>
        <span class="value">{{data.emailClient}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Départ:</span>
        <span class="value">{{data.lieuPriseEnCharge}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Arrivée:</span>
        <span class="value">{{data.lieuDepose}}</span>
      </div>
      <div class="detail-row">
        <span class="label">Montant total:</span>
        <span class="value price">{{data.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
      </div>
      <div class="detail-row" *ngIf="data.commentaires">
        <span class="label">Commentaires:</span>
        <span class="value">{{data.commentaires}}</span>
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
      width: 150px;
      color: #555;
    }
    .value {
      flex: 1;
    }
    .price {
      font-weight: 500;
      color: #d4af37;
    }
  `],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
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

// Dialog de confirmation d'annulation avec frais
@Component({
  selector: 'cancellation-confirmation-dialog',
  template: `
    <h2 mat-dialog-title>Confirmer l'annulation</h2>
    <mat-dialog-content>
      <div class="warning-section">
        <mat-icon color="warn">warning</mat-icon>
        <p>Vous êtes sur le point d'annuler votre réservation.</p>
      </div>

      <div class="frais-section">
        <h3>Détails financiers</h3>
        <div class="frais-detail">
          <span>Montant total de la réservation:</span>
          <span class="amount">{{data.reservation.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="frais-detail">
          <span>Frais d'annulation:</span>
          <span class="amount" [class.gratuit]="data.frais.annulationGratuite">
            {{data.frais.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}}
          </span>
        </div>
        <div class="frais-detail total">
          <span>Montant remboursé:</span>
          <span class="amount">{{data.frais.montantRembourse | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="explication">
          <small>{{data.frais.explication}}</small>
        </div>
      </div>

      <form [formGroup]="motifForm">
        <mat-form-field appearance="fill" style="width: 100%;">
          <mat-label>Motif d'annulation (optionnel)</mat-label>
          <textarea matInput formControlName="motif" rows="3"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-button color="warn" [mat-dialog-close]="motifForm.value">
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
      padding: 10px;
      background-color: #fff3cd;
      border-radius: 4px;
    }
    .frais-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 4px;
    }
    .frais-detail {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .frais-detail.total {
      font-weight: bold;
      border-top: 1px solid #ddd;
      padding-top: 8px;
    }
    .amount {
      font-weight: 500;
    }
    .amount.gratuit {
      color: #4caf50;
    }
    .explication {
      margin-top: 10px;
      font-style: italic;
      color: #666;
    }
  `],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, MatIconModule]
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
}

// Dialog de résumé d'annulation
@Component({
  selector: 'cancellation-summary-dialog',
  template: `
    <h2 mat-dialog-title>Annulation confirmée</h2>
    <mat-dialog-content>
      <div class="success-section">
        <mat-icon color="primary">check_circle</mat-icon>
        <p>Votre réservation a été annulée avec succès.</p>
      </div>

      <div class="summary-section">
        <h3>Résumé de l'annulation</h3>
        <div class="summary-detail">
          <span>Réservation N°:</span>
          <span>{{data.reservation.id}}</span>
        </div>
        <div class="summary-detail">
          <span>Frais d'annulation:</span>
          <span>{{data.fraisAnnulation | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="summary-detail total">
          <span>Montant remboursé:</span>
          <span>{{data.montantRembourse | currency:'EUR':'symbol':'1.2-2'}}</span>
        </div>
        <div class="explication">
          <small>{{data.explication}}</small>
        </div>
      </div>

      <div class="info-section">
        <p><strong>Information importante:</strong></p>
        <p>Un email de confirmation vous a été envoyé avec tous les détails de l'annulation.</p>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close color="primary">Fermer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .success-section {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding: 15px;
      background-color: #d4edda;
      border-radius: 4px;
    }
    .summary-section {
      margin-bottom: 20px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 4px;
    }
    .summary-detail {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .summary-detail.total {
      font-weight: bold;
      border-top: 1px solid #ddd;
      padding-top: 8px;
      color: #4caf50;
    }
    .explication {
      margin-top: 10px;
      font-style: italic;
      color: #666;
    }
    .info-section {
      padding: 10px;
      background-color: #e3f2fd;
      border-radius: 4px;
    }
  `],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule]
})
export class CancellationSummaryDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}
}
