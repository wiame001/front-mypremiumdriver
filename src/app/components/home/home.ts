import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {MatAutocompleteModule, MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import { MatStepperModule } from '@angular/material/stepper';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationService, ReservationRequest, TarifCalcule } from '../../services/reservation.service';
import { GeocodingService } from '../../services/geocoding.service';
import { AuthService } from '../../services/auth.service';
import { Observable, debounceTime, distinctUntilChanged, switchMap, of, catchError } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatAutocompleteModule,
    MatStepperModule,
    ReactiveFormsModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="home-container">
      <h1>My Premium Driver</h1>
      <p class="intro-text">Réservez votre véhicule avec chauffeur 24h/24</p>
      <div style="text-align: right; margin-bottom: 10px;">
        <button mat-stroked-button color="primary" (click)="goToSearch()">
          <mat-icon>search</mat-icon>
          Rechercher une réservation
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <form [formGroup]="reservationForm" (ngSubmit)="onSubmit()">

            <!-- Étape 1: Détails du trajet -->
            <h3>Détails de votre trajet</h3>

            <div class="form-row">
              <mat-form-field appearance="fill">
                <mat-label>Gamme de véhicule</mat-label>
                <mat-select formControlName="vehiculeId" (selectionChange)="onVehiculeChange()">
                  <mat-option *ngFor="let v of vehicules" [value]="v.id">
                    {{v.gamme}}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="fill">
                <mat-label>Date et heure</mat-label>
                <input matInput formControlName="dateHeureReservation"
                       type="datetime-local"
                       [min]="minDateTime"
                       (change)="onDateTimeChange()">
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="fill">
                <mat-label>Lieu de prise en charge</mat-label>
                <input type="text" matInput formControlName="lieuPriseEnCharge"
                       [matAutocomplete]="autoDepart">
                <mat-autocomplete #autoDepart="matAutocomplete" (optionSelected)="onDepartSelected($event)">
                  <mat-option *ngFor="let option of departSuggestions | async" [value]="option.name">
                    <div class="address-option">
                      <div class="address-label">{{option.name}}</div>
                      <div class="address-context" *ngIf="option.context">{{option.context}}</div>
                    </div>
                  </mat-option>
                </mat-autocomplete>
                <mat-error *ngIf="reservationForm.get('lieuPriseEnCharge')?.hasError('required')">
                  Le lieu de prise en charge est requis
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="fill">
                <mat-label>Lieu de dépose</mat-label>
                <input type="text" matInput formControlName="lieuDepose"
                       [matAutocomplete]="autoArrivee">
                <mat-autocomplete #autoArrivee="matAutocomplete" (optionSelected)="onArriveeSelected($event)">
                  <mat-option *ngFor="let option of arriveeSuggestions | async" [value]="option.name">
                    <div class="address-option">
                      <div class="address-label">{{option.name}}</div>
                      <div class="address-context" *ngIf="option.context">{{option.context}}</div>
                    </div>
                  </mat-option>
                </mat-autocomplete>
                <mat-error *ngIf="reservationForm.get('lieuDepose')?.hasError('required')">
                  Le lieu de dépose est requis
                </mat-error>
              </mat-form-field>
            </div>

            <!-- Détails du voyage -->
            <h3>Détails du voyage</h3>

            <div class="form-row">
              <mat-form-field appearance="fill">
                <mat-label>Nombre de passagers</mat-label>
                <mat-select formControlName="nombrePassagers">
                  <mat-option *ngFor="let i of getNumberArray(vehiculeSelectionne?.capacitePassagers || 4)" [value]="i">
                    {{i}} passager{{i > 1 ? 's' : ''}}
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="reservationForm.get('nombrePassagers')?.hasError('required')">
                  Le nombre de passagers est requis
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="fill">
                <mat-label>Bagages cabine</mat-label>
                <mat-select formControlName="nombreBagagesCabine">
                  <mat-option *ngFor="let i of getNumberArray(vehiculeSelectionne?.capaciteBagagesCabine || 3)" [value]="i">
                    {{i}} bagage{{i > 1 ? 's' : ''}}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="fill">
                <mat-label>Bagages soute</mat-label>
                <mat-select formControlName="nombreBagagesSoute">
                  <mat-option *ngFor="let i of getNumberArray(vehiculeSelectionne?.capaciteBagagesSoute || 2)" [value]="i">
                    {{i}} bagage{{i > 1 ? 's' : ''}}
                  </mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <!-- Options supplémentaires -->
            <div class="checkbox-row">
              <mat-checkbox formControlName="siegeBebe">Siège bébé</mat-checkbox>
              <mat-checkbox formControlName="rehausseur">Rehausseur</mat-checkbox>
            </div>

            <div class="form-row">
              <mat-form-field appearance="fill">
                <mat-label>Commentaires (optionnel)</mat-label>
                <textarea matInput formControlName="commentaires" rows="3"></textarea>
              </mat-form-field>
            </div>

            <!-- Récapitulatif du tarif -->
            <div class="tarif-section" *ngIf="tarifCalcule">
              <h3>Récapitulatif</h3>
              <div class="tarif-details">
                <div class="tarif-item">
                  <span class="label">Distance estimée:</span>
                  <span class="value">{{distance}} km</span>
                </div>
                <div class="tarif-item">
                  <span class="label">Type de tarif:</span>
                  <span class="value">{{tarifCalcule.typetarif}}</span>
                </div>
                <div class="tarif-item">
                  <span class="label">Mode de tarification:</span>
                  <span class="value">{{tarifCalcule.modeTarification}}</span>
                </div>
                <div class="tarif-detail" *ngIf="!isVanSelected()">
                  <span class="detail">{{tarifCalcule.detailCalcul}}</span>
                </div>
                <div class="tarif-detail" *ngIf="isVanSelected()">
                  <span class="detail">Les réservations de véhicule type VAN sont uniquement sur devis. Notre équipe vous contactera pour confirmer le tarif.</span>
                </div>
                <div class="tarif-total">
                  <span class="label">Montant total:</span>
                  <span class="value total" *ngIf="!isVanSelected()">{{tarifCalcule.montantTotal | currency:'EUR':'symbol':'1.2-2'}}</span>
                  <span class="value total" *ngIf="isVanSelected()">Sur devis</span>
                </div>
              </div>
            </div>
            <!-- Informations client (si non connecté) -->
            <div class="client-info-section"  *ngIf="!isUserConnected">
              <h3>Vos informations</h3>

              <div class="form-row">
                <mat-form-field appearance="fill">
                  <mat-label>Nom*</mat-label>
                  <input matInput formControlName="nomClient">
                  <mat-error *ngIf="reservationForm.get('nomClient')?.hasError('required')">
                    Le nom est requis
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="fill">
                  <mat-label>Prénom*</mat-label>
                  <input matInput formControlName="prenomClient">
                  <mat-error *ngIf="reservationForm.get('prenomClient')?.hasError('required')">
                    Le prénom est requis
                  </mat-error>
                </mat-form-field>
              </div>

              <div class="form-row">
                <mat-form-field appearance="fill">
                  <mat-label>Email*</mat-label>
                  <input matInput type="email" formControlName="emailClient">
                  <mat-error *ngIf="reservationForm.get('emailClient')?.hasError('required')">
                    L'email est requis
                  </mat-error>
                  <mat-error *ngIf="reservationForm.get('emailClient')?.hasError('email')">
                    Veuillez entrer une adresse email valide
                  </mat-error>
                </mat-form-field>

                <mat-form-field appearance="fill">
                  <mat-label>Téléphone*</mat-label>
                  <input matInput type="tel" formControlName="telephoneClient">
                  <mat-error *ngIf="reservationForm.get('telephoneClient')?.hasError('required')">
                    Le numéro de téléphone est requis
                  </mat-error>
                </mat-form-field>
              </div>
              // Dans le template, ajoutez temporairement ceci pour déboguer :
              <div>Debug: isUserConnected = {{isUserConnected}}</div>
              <div>Debug: token exists = {{!!getToken()}}</div>



            </div>

            <!-- CGV -->
            <div class="cgv-section">
              <mat-checkbox formControlName="cgvAcceptees">
                J'accepte les <a href="/cgv" target="_blank">Conditions Générales de Vente et d'Utilisation</a>*
              </mat-checkbox>
              <mat-error *ngIf="reservationForm.get('cgvAcceptees')?.hasError('required')">
                Vous devez accepter les CGV pour continuer
              </mat-error>
            </div>

            <!-- Bouton de soumission -->
            <div class="submit-section">
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="!reservationForm.valid || !tarifCalcule || isSubmitting"
                      class="submit-btn">
                <ng-container *ngIf="!isSubmitting">
                  {{isUserConnected ? 'Confirmer la réservation' : 'Demander la réservation'}}
                </ng-container>
                <mat-spinner *ngIf="isSubmitting" diameter="24"></mat-spinner>
              </button>

              <p class="info-text" *ngIf="!isUserConnected">
                Votre demande sera traitée par notre équipe et vous recevrez une confirmation par email.
              </p>
            </div>

          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px;
    }

    h1 {
      color: #000;
      text-align: center;
      margin-bottom: 10px;
    }

    .intro-text {
      text-align: center;
      margin-bottom: 30px;
      font-size: 1.2em;
      color: #000;
    }

    h3 {
      color: #000;
      margin: 30px 0 20px 0;
      padding-bottom: 10px;
      border-bottom: 2px solid #d4af37;
    }

    .form-row {
      display: flex;
      gap: 20px;
      margin-bottom: 15px;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    .checkbox-row {
      display: flex;
      gap: 30px;
      margin-bottom: 20px;
    }

    .tarif-section {
      margin: 30px 0;
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #d4af37;
    }

    .tarif-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .tarif-item, .tarif-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .tarif-detail {
      margin: 10px 0;
      padding: 10px;
      background-color: #fff;
      border-radius: 4px;
      font-style: italic;
      color: #555;
    }

    .tarif-total {
      margin-top: 15px;
      padding-top: 15px;
      border-top: 2px solid #d4af37;
      font-weight: 600;
      font-size: 1.2em;
    }

    .tarif-total .value.total {
      color: #d4af37;
      font-size: 1.3em;
    }

    .client-info-section {
      background-color: #f8f8f8;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      border-left: 4px solid #d4af37;
    }

    .cgv-section {
      margin: 30px 0 20px 0;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 8px;
    }

    .submit-section {
      text-align: center;
      margin-top: 30px;
    }

    .submit-btn {
      width: 100%;
      padding: 15px;
      font-size: 1.1em;
      display: flex;
      justify-content: center;
      background-color: #000;
      color: #d4af37;
    }

    .address-option {
      display: flex;
      flex-direction: column;
    }

    .address-label {
      font-weight: 500;
    }

    .address-context {
      font-size: 0.8em;
      color: #666;
    }

    .info-text {
      margin-top: 15px;
      color: #000;
      font-style: italic;
    }

    @media (max-width: 768px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  reservationForm: FormGroup;
  vehicules: any[] = [];
  vehiculeSelectionne: any = null;
  departSuggestions: Observable<any[]> = of([]);
  arriveeSuggestions: Observable<any[]> = of([]);
  tarifCalcule: TarifCalcule | null = null;
  distance: number = 0;
  isSubmitting: boolean = false;
  isUserConnected: boolean = false;
  minDateTime: string;

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private geocodingService: GeocodingService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    // Set minimum date time to current time + 2 hours
    const now = new Date();
    now.setHours(now.getHours() + 2);
    this.minDateTime = now.toISOString().slice(0, 16);

    // Initialize form
    this.reservationForm = this.fb.group({
      vehiculeId: [null, Validators.required],
      dateHeureReservation: [null, Validators.required],
      lieuPriseEnCharge: ['', Validators.required],
      lieuDepose: ['', Validators.required],
      nombrePassagers: [1, Validators.required],
      nombreBagagesCabine: [0],
      nombreBagagesSoute: [0],
      siegeBebe: [false],
      rehausseur: [false],
      commentaires: [''],
      cgvAcceptees: [false, Validators.requiredTrue],
      // Champs additionnels pour clients non inscrits
      nomClient: [''],
      prenomClient: [''],
      emailClient: [''],
      telephoneClient: ['']
    });
  }

  ngOnInit(): void {
    // Check if user is connected - déjà présent
    this.isUserConnected = this.reservationService.isUserConnected();

    // Les validators ne sont ajoutés que si l'utilisateur n'est PAS connecté
    if (!this.isUserConnected) {
      this.reservationForm.get('nomClient')?.setValidators([Validators.required]);
      this.reservationForm.get('prenomClient')?.setValidators([Validators.required]);
      this.reservationForm.get('emailClient')?.setValidators([Validators.required, Validators.email]);
      this.reservationForm.get('telephoneClient')?.setValidators([Validators.required]);
    }

    // Load vehicles
    this.loadVehicules();

    // Setup address autocomplete
    this.setupAddressAutocomplete();
  }

  loadVehicules(): void {
    this.reservationService.getVehicules().subscribe({
      next: (data) => {
        this.vehicules = data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des véhicules:', error);
        this.snackBar.open('Impossible de charger les véhicules', 'Fermer', { duration: 3000 });
      }
    });
  }

  setupAddressAutocomplete(): void {
    // Configure autocomplete for departure address
    this.departSuggestions = this.reservationForm.get('lieuPriseEnCharge')!.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (value && typeof value === 'string' && value.length > 2) {
          return this.geocodingService.searchAddress(value).pipe(
            catchError(() => of([]))
          );
        }
        return of([]);
      })
    );

    // Configure autocomplete for arrival address
    this.arriveeSuggestions = this.reservationForm.get('lieuDepose')!.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (value && typeof value === 'string' && value.length > 2) {
          return this.geocodingService.searchAddress(value).pipe(
            catchError(() => of([]))
          );
        }
        return of([]);
      })
    );
  }

  onVehiculeChange(): void {
    const vehiculeId = this.reservationForm.get('vehiculeId')?.value;
    this.vehiculeSelectionne = this.vehicules.find(v => v.id === vehiculeId);
    this.calculateTarif();
  }

  onDateTimeChange(): void {
    this.calculateTarif();
  }

  onDepartSelected(event: MatAutocompleteSelectedEvent): void {
    this.calculateTarif();
  }

  onArriveeSelected(event: MatAutocompleteSelectedEvent): void {
    this.calculateTarif();
  }

  calculateTarif(): void {
    const vehiculeId = this.reservationForm.get('vehiculeId')?.value;
    const dateHeure = this.reservationForm.get('dateHeureReservation')?.value;
    const lieuDepart = this.reservationForm.get('lieuPriseEnCharge')?.value;
    const lieuArrivee = this.reservationForm.get('lieuDepose')?.value;

    if (!vehiculeId || !dateHeure || !lieuDepart || !lieuArrivee) {
      return;
    }

    // Calculate distance once
    this.reservationService.calculerDistance(lieuDepart, lieuArrivee).subscribe({
      next: (result) => {
        this.distance = result.distance;
        console.log('Adresses envoyées:', lieuDepart, lieuArrivee);
        // Then calculate tariff
        this.reservationService.calculerTarif(vehiculeId, dateHeure, this.distance, lieuDepart, lieuArrivee).subscribe({
          next: (tarifResult) => {
            this.tarifCalcule = tarifResult;
          },
          error: (error) => {
            console.error('Erreur lors du calcul du tarif:', error);

            // Check if this is a VAN-related error
            if (error.error && error.error.includes && error.error.includes('van')) {
              // Create a custom tariff object for VAN
              this.tarifCalcule = {
                montantTotal: 0,
                typetarif: "SUR DEVIS",
                modeTarification: "SUR DEVIS",
                detailCalcul: "Les réservations de véhicule type VAN sont uniquement sur devis. Notre équipe vous contactera pour confirmer le tarif."
              };
            } else {
              this.snackBar.open('Impossible de calculer le tarif', 'Fermer', { duration: 3000 });
            }
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors du calcul de la distance:', error);
        this.snackBar.open('Impossible de calculer la distance', 'Fermer', { duration: 3000 });
      }
    });
  }
  getNumberArray(max: number): number[] {
    return Array.from({ length: max + 1 }, (_, i) => i);
  }
  isVanSelected(): boolean {
    if (!this.vehiculeSelectionne) return false;
    return this.vehiculeSelectionne.gamme.toLowerCase().includes('van');
  }
  onSubmit(): void {
    if (this.reservationForm.invalid || !this.tarifCalcule) {
      return;
    }

    this.isSubmitting = true;

    // Prepare reservation data
    const reservationData: ReservationRequest = {
      ...this.reservationForm.value,
      distance: this.distance
    };

    // Submit reservation
    this.reservationService.creerReservation(reservationData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.snackBar.open('Réservation créée avec succès!', 'Fermer', { duration: 5000 });

        // Reset form or redirect
        if (this.isUserConnected) {
          this.router.navigate(['/client']);
        } else {
          this.reservationForm.reset();
          // Reset default values
          this.reservationForm.patchValue({
            nombrePassagers: 1,
            nombreBagagesCabine: 0,
            nombreBagagesSoute: 0,
            siegeBebe: false,
            rehausseur: false,
            cgvAcceptees: false
          });
          this.tarifCalcule = null;
          this.distance = 0;
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Erreur lors de la création de la réservation:', error);
        this.snackBar.open('Erreur lors de la création de la réservation', 'Fermer', { duration: 5000 });
      }

    });
  }

  goToSearch() {
    this.router.navigate(['/search']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
