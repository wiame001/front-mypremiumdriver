import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { UserService } from '../../services/client.service';

@Component({
  selector: 'app-client-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>Modifier vos informations</h2>
    <form [formGroup]="clientForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <div class="section-title">Informations personnelles</div>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Nom</mat-label>
          <input matInput formControlName="nom" required>
          <mat-error *ngIf="clientForm.get('nom')?.hasError('required')">
            Le nom est requis
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Prénom</mat-label>
          <input matInput formControlName="prenom" required>
          <mat-error *ngIf="clientForm.get('prenom')?.hasError('required')">
            Le prénom est requis
          </mat-error>
        </mat-form-field>

        <div class="section-title">Coordonnées</div>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" required type="email">
          <mat-error *ngIf="clientForm.get('email')?.hasError('required')">
            L'email est requis
          </mat-error>
          <mat-error *ngIf="clientForm.get('email')?.hasError('email')">
            Veuillez entrer une adresse email valide
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Numéro de téléphone</mat-label>
          <input matInput formControlName="telephone" required>
          <mat-error *ngIf="clientForm.get('telephone')?.hasError('required')">
            Le numéro de téléphone est requis
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Adresse</mat-label>
          <textarea matInput formControlName="adresse" required rows="3"></textarea>
          <mat-error *ngIf="clientForm.get('adresse')?.hasError('required')">
            L'adresse est requise
          </mat-error>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Annuler</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="!clientForm.valid || clientForm.pristine">
          Mettre à jour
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
    .section-title {
      font-weight: 500;
      margin: 15px 0 10px 0;
      color: #B19540;
      border-bottom: 1px solid #444;
      padding-bottom: 5px;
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
    ::ng-deep .mat-mdc-input-element {
      color: #ffffff;
    }
    ::ng-deep .mat-mdc-form-field-error {
      color: #f44336;
    }
    ::ng-deep .mat-mdc-raised-button.mat-primary {
      background-color: #B19540;
      color: #000000;
    }
  `]
})
export class ClientFormDialogComponent {
  clientForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    public dialogRef: MatDialogRef<ClientFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.clientForm = this.fb.group({
      id: [data.id],
      nom: [data.nom, Validators.required],
      prenom: [data.prenom, Validators.required],
      email: [data.email, [Validators.required, Validators.email]],
      telephone: [data.telephone, Validators.required],
      adresse: [data.adresse, Validators.required],
      role: ['CLIENT'],
      actif: [data.actif]
    });
  }

  onSubmit() {
    if (this.clientForm.valid) {
      this.userService.updateUser(this.data.id, this.clientForm.value).subscribe({
        next: (result) => {
          this.dialogRef.close(result);
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du client:', error);
        }
      });
    }
  }
}
