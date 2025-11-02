import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-admin-profile-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule
  ],
  template: `
    <h2 mat-dialog-title>Modifier mon profil</h2>
    <mat-dialog-content>
      <form [formGroup]="profileForm">
        <div class="form-row">
          <mat-form-field appearance="fill">
            <mat-label>Nom</mat-label>
            <input matInput formControlName="nom">
            <mat-error *ngIf="profileForm.get('nom')?.invalid">
              Le nom est requis
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Prénom</mat-label>
            <input matInput formControlName="prenom">
            <mat-error *ngIf="profileForm.get('prenom')?.invalid">
              Le prénom est requis
            </mat-error>
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="fill">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email">
            <mat-error *ngIf="profileForm.get('email')?.hasError('required')">
              L'email est requis
            </mat-error>
            <mat-error *ngIf="profileForm.get('email')?.hasError('email')">
              Veuillez entrer une adresse email valide
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Téléphone</mat-label>
            <input matInput type="tel" formControlName="telephone">
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="fill" style="width: 100%;">
            <mat-label>Adresse</mat-label>
            <input matInput formControlName="adresse">
          </mat-form-field>
        </div>

        <div class="role-info">
          <p><strong>Rôle :</strong> Administrateur</p>
          <small>Le rôle ne peut pas être modifié</small>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Annuler</button>
      <button mat-button [disabled]="profileForm.invalid"
              [mat-dialog-close]="profileForm.value" color="primary">
        Enregistrer
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      min-width: 450px;
      padding-top: 20px;
    }

    .form-row {
      display: flex;
      gap: 15px;
      margin-bottom: 15px;
    }

    .form-row mat-form-field {
      flex: 1;
    }

    .role-info {
      margin-top: 20px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #B19540;
    }

    .role-info p {
      margin: 0 0 5px 0;
      color: #333;
    }

    .role-info small {
      color: #6c757d;
      font-style: italic;
    }

    @media (max-width: 600px) {
      mat-dialog-content {
        min-width: 300px;
      }

      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }
  `]
})
export class AdminProfileDialogComponent implements OnInit {
  profileForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AdminProfileDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.profileForm = this.fb.group({
      nom: [data?.nom || '', Validators.required],
      prenom: [data?.prenom || '', Validators.required],
      email: [data?.email || '', [Validators.required, Validators.email]],
      telephone: [data?.telephone || ''],
      adresse: [data?.adresse || '']
    });
  }

  ngOnInit(): void {
    // Pré-remplir le formulaire si des données sont fournies
    if (this.data) {
      this.profileForm.patchValue(this.data);
    }
  }
}
