import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { TarifService, Tarif } from '../../services/tarif.service';

@Component({
  selector: 'app-tarif-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.tarif ? 'Modifier' : 'Ajouter' }} un tarif</h2>
    <form [formGroup]="tarifForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Véhicule</mat-label>
          <mat-select formControlName="vehiculeId" required>
            <mat-option *ngFor="let vehicle of data.vehicles" [value]="vehicle.id">
              {{ vehicle.gamme }}
            </mat-option>
          </mat-select>
          <mat-error *ngIf="tarifForm.get('vehiculeId')?.hasError('required')">
            Veuillez sélectionner un véhicule
          </mat-error>
        </mat-form-field>

        <div class="section-title">Tarifs journaliers</div>
        <div class="row">
          <mat-form-field appearance="fill">
            <mat-label>Tarif minimum jour</mat-label>
            <input matInput type="number" formControlName="tarifJourMinimum" required>
            <span matTextSuffix>€</span>
            <mat-error *ngIf="tarifForm.get('tarifJourMinimum')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('tarifJourMinimum')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Tarif km jour</mat-label>
            <input matInput type="number" formControlName="tarifJourKm" required>
            <span matTextSuffix>€/km</span>
            <mat-error *ngIf="tarifForm.get('tarifJourKm')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('tarifJourKm')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Seuil km jour</mat-label>
            <input matInput type="number" formControlName="seuilKmJour" required>
            <span matTextSuffix>km</span>
            <mat-error *ngIf="tarifForm.get('seuilKmJour')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('seuilKmJour')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>
        </div>

        <div class="section-title">Tarifs nocturnes</div>
        <div class="row">
          <mat-form-field appearance="fill">
            <mat-label>Tarif minimum nuit</mat-label>
            <input matInput type="number" formControlName="tarifNuitMinimum" required>
            <span matTextSuffix>€</span>
            <mat-error *ngIf="tarifForm.get('tarifNuitMinimum')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('tarifNuitMinimum')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Tarif km nuit</mat-label>
            <input matInput type="number" formControlName="tarifNuitKm" required>
            <span matTextSuffix>€/km</span>
            <mat-error *ngIf="tarifForm.get('tarifNuitKm')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('tarifNuitKm')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Seuil km nuit</mat-label>
            <input matInput type="number" formControlName="seuilKmNuit" required>
            <span matTextSuffix>km</span>
            <mat-error *ngIf="tarifForm.get('seuilKmNuit')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('seuilKmNuit')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>
        </div>

        <div class="section-title">Forfaits</div>
        <div class="row">
          <mat-form-field appearance="fill">
            <mat-label>Forfait Rennes-Rennes</mat-label>
            <input matInput type="number" formControlName="forfaitRennesRennes" required>
            <span matTextSuffix>€</span>
            <mat-error *ngIf="tarifForm.get('forfaitRennesRennes')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('forfaitRennesRennes')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Forfait Rennes-Aéroport</mat-label>
            <input matInput type="number" formControlName="forfaitRennesAeroport" required>
            <span matTextSuffix>€</span>
            <mat-error *ngIf="tarifForm.get('forfaitRennesAeroport')?.hasError('required')">
              Ce champ est requis
            </mat-error>
            <mat-error *ngIf="tarifForm.get('forfaitRennesAeroport')?.hasError('min')">
              La valeur doit être positive
            </mat-error>
          </mat-form-field>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Annuler</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="!tarifForm.valid">
          {{ data.tarif ? 'Modifier' : 'Ajouter' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 15px;
    }
    mat-dialog-content {
      min-width: 500px;
      padding: 10px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      margin-bottom: 15px;
    }
    .row mat-form-field {
      flex: 1;
      min-width: 120px;
    }
    .section-title {
      font-weight: 500;
      margin: 15px 0 10px 0;
      color: #B19540;
      border-bottom: 1px solid #444;
      padding-bottom: 5px;
    }
    ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      height: 20px;
    }
    ::ng-deep .mat-mdc-dialog-container {
      background-color: #1e1e1e;
      color: #ffffff;
    }
    ::ng-deep .mat-mdc-dialog-title {
      color: #B19540;
    }
    ::ng-deep .mat-mdc-form-field-label {
      color: #A7A7A7;
    }
    ::ng-deep .mat-mdc-form-field-outline {
      background-color: #2d2d2d;
    }
    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: #2d2d2d;
    }
    ::ng-deep .mat-mdc-select-value-text {
      color: #ffffff;
    }
    ::ng-deep .mat-mdc-select-arrow {
      color: #B19540;
    }
    ::ng-deep .mat-mdc-raised-button.mat-primary {
      background-color: #B19540;
      color: #000000;
    }
    ::ng-deep .mat-mdc-input-element {
      color: #ffffff;
    }
    ::ng-deep .mat-mdc-form-field-error {
      color: #f44336;
    }
  `]
})
export class TarifFormDialogComponent {
  tarifForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private tarifService: TarifService,
    public dialogRef: MatDialogRef<TarifFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { vehicles: any[], tarif: Tarif | null }
  ) {
    this.tarifForm = this.fb.group({
      vehiculeId: [null, Validators.required],
      tarifJourMinimum: ['', [Validators.required, Validators.min(0)]],
      tarifNuitMinimum: ['', [Validators.required, Validators.min(0)]],
      tarifJourKm: ['', [Validators.required, Validators.min(0)]],
      tarifNuitKm: ['', [Validators.required, Validators.min(0)]],
      seuilKmJour: ['', [Validators.required, Validators.min(0)]],
      seuilKmNuit: ['', [Validators.required, Validators.min(0)]],
      forfaitRennesRennes: ['', [Validators.required, Validators.min(0)]],
      forfaitRennesAeroport: ['', [Validators.required, Validators.min(0)]]
    });

    if (data.tarif) {
      this.tarifForm.patchValue(data.tarif);
    }
  }
  onSubmit() {
    if (this.tarifForm.valid) {
      const tarif = this.tarifForm.value;

      if (this.data.tarif && this.data.tarif.id !== undefined) {
        // Update existing tarif
        this.tarifService.update(this.data.tarif.id, tarif).subscribe({
          next: (result) => this.dialogRef.close(result),
          error: (error) => {
            console.error('Error updating tarif:', error);
            // Show error message
            alert('Erreur lors de la mise à jour du tarif.');
          }
        });
      } else {
        // Check if the selected vehicle already has a tarif
        this.tarifService.getByVehiculeId(tarif.vehiculeId).subscribe({
          next: (existingTarif) => {
            if (existingTarif) {
              // Show error message
              alert('Ce véhicule possède déjà un tarif. Veuillez le modifier plutôt que d\'en créer un nouveau.');
            }
          },
          error: (error) => {
            if (error.status === 404) {
              // No tarif exists for this vehicle, proceed with creation
              this.tarifService.create(tarif).subscribe({
                next: (result) => this.dialogRef.close(result),
                error: (createError) => {
                  console.error('Error creating tarif:', createError);
                  alert('Erreur lors de la création du tarif.');
                }
              });
            } else {
              console.error('Error checking existing tarif:', error);
            }
          }
        });
      }
    }
  }
}
