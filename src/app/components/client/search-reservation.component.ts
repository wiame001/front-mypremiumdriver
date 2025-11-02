import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PublicReservationDetailsDialogComponent } from './public-reservation-details-dialog.component';
import { PublicCancellationDialogComponent } from './public-cancellation-dialog.component';
import { Router } from '@angular/router';


interface ReservationSearchResult {
  id: number;
  dateHeureReservation: string;
  lieuPriseEnCharge: string;
  lieuDepose: string;
  statut: string;
  montantTotal: number;
  nomClient: string;
  emailClient: string;
}

interface SearchResponse {
  content: ReservationSearchResult[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Component({
  selector: 'app-public-reservation-search',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSnackBarModule,
    MatDialogModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="search-container">
      <mat-card class="search-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>search</mat-icon>
            Rechercher mes réservations
          </mat-card-title>
          <mat-card-subtitle>
            Retrouvez vos réservations en saisissant votre email et votre nom
          </mat-card-subtitle>
        </mat-card-header>

        <div style="text-align: right; margin-bottom: 10px;">
          <button mat-stroked-button color="primary" (click)="goToReservation()">
            <mat-icon>arrow_back</mat-icon>
            Retour à la réservation
          </button>
        </div>



        <mat-card-content>
          <form [formGroup]="searchForm" (ngSubmit)="onSearch()">
            <div class="search-fields">
              <mat-form-field appearance="fill">
                <mat-label>Adresse email</mat-label>
                <input matInput type="email" formControlName="email" placeholder="votre.email@example.com">
                <mat-icon matSuffix>email</mat-icon>
                <mat-error *ngIf="searchForm.get('email')?.hasError('required')">
                  L'email est requis
                </mat-error>
                <mat-error *ngIf="searchForm.get('email')?.hasError('email')">
                  Veuillez saisir une adresse email valide
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="fill">
                <mat-label>Nom de famille</mat-label>
                <input matInput formControlName="nom" placeholder="Votre nom de famille">
                <mat-icon matSuffix>person</mat-icon>
                <mat-error *ngIf="searchForm.get('nom')?.hasError('required')">
                  Le nom est requis
                </mat-error>
              </mat-form-field>
            </div>

            <div class="search-actions">
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="searchForm.invalid || isSearching">
                <mat-icon>search</mat-icon>
                {{ isSearching ? 'Recherche...' : 'Rechercher' }}
              </button>
              <button mat-button type="button" (click)="resetSearch()" *ngIf="searchResults.length > 0">
                <mat-icon>clear</mat-icon>
                Effacer
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Résultats de recherche -->
      <mat-card class="results-card" *ngIf="searchResults.length > 0">
        <mat-card-header>
          <mat-card-title>Vos réservations</mat-card-title>
          <mat-card-subtitle>{{ totalElements }} réservation(s) trouvée(s)</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="searchResults" class="reservations-table">
              <!-- Colonne Date -->
              <ng-container matColumnDef="dateHeure">
                <th mat-header-cell *matHeaderCellDef>Date et heure</th>
                <td mat-cell *matCellDef="let reservation">
                  {{ reservation.dateHeureReservation | date:'dd/MM/yyyy HH:mm' }}
                </td>
              </ng-container>

              <!-- Colonne Trajet -->
              <ng-container matColumnDef="trajet">
                <th mat-header-cell *matHeaderCellDef>Trajet</th>
                <td mat-cell *matCellDef="let reservation">
                  <div class="trajet-info">
                    <div class="lieu-depart">{{ reservation.lieuPriseEnCharge }}</div>
                    <mat-icon class="arrow-icon">arrow_forward</mat-icon>
                    <div class="lieu-arrivee">{{ reservation.lieuDepose }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Colonne Statut -->
              <ng-container matColumnDef="statut">
                <th mat-header-cell *matHeaderCellDef>Statut</th>
                <td mat-cell *matCellDef="let reservation">
                  <span class="statut-chip" [ngClass]="getStatutClass(reservation.statut)">
                    {{ reservation.statut }}
                  </span>
                </td>
              </ng-container>

              <!-- Colonne Montant -->
              <ng-container matColumnDef="montant">
                <th mat-header-cell *matHeaderCellDef>Montant</th>
                <td mat-cell *matCellDef="let reservation">
                  {{ reservation.montantTotal | currency:'EUR':'symbol':'1.2-2' }}
                </td>
              </ng-container>

              <!-- Colonne Actions -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let reservation">
                  <div class="actions-buttons">
                    <button mat-icon-button color="primary"
                            (click)="viewDetails(reservation)"
                            matTooltip="Voir les détails">
                      <mat-icon>visibility</mat-icon>
                    </button>
                    <button mat-icon-button color="warn"
                            *ngIf="canCancel(reservation)"
                            (click)="cancelReservation(reservation)"
                            matTooltip="Annuler la réservation">
                      <mat-icon>cancel</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>

          <!-- Pagination -->
          <mat-paginator
            [length]="totalElements"
            [pageSize]="pageSize"
            [pageIndex]="currentPage"
            [pageSizeOptions]="[5, 10, 20]"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        </mat-card-content>
      </mat-card>

      <!-- Message si aucun résultat -->
      <mat-card class="no-results-card" *ngIf="searchPerformed && searchResults.length === 0">
        <mat-card-content>
          <div class="no-results">
            <mat-icon>search_off</mat-icon>
            <h3>Aucune réservation trouvée</h3>
            <p>Vérifiez que l'email et le nom correspondent exactement à ceux utilisés lors de la réservation.</p>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Informations importantes -->
      <mat-card class="info-card">
        <mat-card-content>
          <div class="info-section">
            <mat-icon color="primary">info</mat-icon>
            <div>
              <h4>Comment retrouver mes réservations ?</h4>
              <ul>
                <li>Saisissez l'adresse email utilisée lors de la réservation</li>
                <li>Indiquez votre nom de famille tel qu'enregistré</li>
                <li>La recherche est sensible à la casse</li>
              </ul>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .search-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      gap: 20px;
      display: flex;
      flex-direction: column;
    }

    .search-card {
      margin-bottom: 20px;
    }

    .search-card mat-card-header {
      margin-bottom: 20px;
    }

    .search-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #000;
    }

    .search-fields {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }

    .search-actions {
      display: flex;
      gap: 15px;
      justify-content: center;
    }

    .results-card {
      margin-bottom: 20px;
    }

    .table-container {
      overflow-x: auto;
      margin-bottom: 20px;
    }

    .reservations-table {
      width: 100%;
      min-width: 800px;
    }

    .trajet-info {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9em;
    }

    .lieu-depart, .lieu-arrivee {
      max-width: 150px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .arrow-icon {
      font-size: 16px;
      color: #666;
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

    .actions-buttons {
      display: flex;
      gap: 5px;
    }

    .no-results-card {
      text-align: center;
      padding: 40px 20px;
    }

    .no-results {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 15px;
      color: #666;
    }

    .no-results mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
    }

    .info-card {
      background-color: #f8f9fa;
      border-left: 4px solid #d4af37;
    }

    .info-section {
      display: flex;
      gap: 15px;
      align-items: flex-start;
    }

    .info-section h4 {
      margin: 0 0 10px 0;
      color: #333;
    }

    .info-section ul {
      margin: 0;
      padding-left: 20px;
    }

    .info-section li {
      margin-bottom: 5px;
      color: #666;
    }

    .info-card {
      border-left: 4px solid #d4af37; /* Ajout d'une bordure dorée */
    }

    .search-card mat-card-title {
      color: #d4af37; /* Titre en doré */
    }

    .search-actions button[mat-raised-button] {
      background-color: #d4af37; /* Bouton principal en doré */
      color: #121212; /* Texte noir pour contraste */
    }
    @media (max-width: 768px) {
      .search-fields {
        grid-template-columns: 1fr;
      }

      .search-actions {
        flex-direction: column;
      }

      .reservations-table {
        min-width: 600px;
      }

    }
  `]
})
export class PublicReservationSearchComponent implements OnInit {
  searchForm: FormGroup;
  searchResults: ReservationSearchResult[] = [];
  displayedColumns: string[] = ['dateHeure', 'trajet', 'statut', 'montant', 'actions'];

  isSearching = false;
  searchPerformed = false;
  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 10;

  private apiUrl = 'http://localhost:8080/api';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      nom: ['', Validators.required]
    });
  }

  ngOnInit(): void {}

  onSearch(): void {
    if (this.searchForm.invalid) {
      return;
    }

    this.isSearching = true;
    this.searchPerformed = true;
    this.currentPage = 0;

    this.performSearch();
  }

  private performSearch(): void {
    const searchData = {
      emailClient: this.searchForm.get('email')?.value,
      nomClient: this.searchForm.get('nom')?.value,
      statut: null // Recherche tous les statuts
    };

    const params = {
      page: this.currentPage.toString(),
      size: this.pageSize.toString()
    };

    this.http.post<SearchResponse>(`${this.apiUrl}/reservations/search-public`, searchData, { params })
      .subscribe({
        next: (response) => {
          this.searchResults = response.content;
          this.totalElements = response.totalElements;
          this.totalPages = response.totalPages;
          this.isSearching = false;

          if (this.searchResults.length === 0) {
            this.snackBar.open('Aucune réservation trouvée avec ces critères', 'Fermer', { duration: 5000 });
          }
        },
        error: (error) => {
          console.error('Erreur lors de la recherche:', error);
          this.isSearching = false;
          this.searchResults = [];
          this.snackBar.open('Erreur lors de la recherche des réservations', 'Fermer', { duration: 5000 });
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.performSearch();
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.searchPerformed = false;
    this.totalElements = 0;
    this.currentPage = 0;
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

  canCancel(reservation: ReservationSearchResult): boolean {
    const status = reservation.statut.toLowerCase();
    const statusAllowsCancellation = status.includes('attente') || status.includes('valid');

    const reservationDate = new Date(reservation.dateHeureReservation);
    const now = new Date();
    const isNotPassed = reservationDate > now;

    return statusAllowsCancellation && isNotPassed;
  }

  viewDetails(reservation: ReservationSearchResult): void {
    this.dialog.open(PublicReservationDetailsDialogComponent, {
      width: '600px',
      data: {
        reservationId: reservation.id,
        email: reservation.emailClient
      }
    });
  }

  cancelReservation(reservation: ReservationSearchResult): void {
    const dialogRef = this.dialog.open(PublicCancellationDialogComponent, {
      width: '500px',
      data: { reservation }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Rafraîchir les résultats après annulation
        this.performSearch();
      }
    });
  }

  goToReservation() {
    this.router.navigate(['/']);
  }
}
