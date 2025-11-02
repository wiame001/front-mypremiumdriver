import { Component, Inject } from '@angular/core';
import {MatDialogRef, MAT_DIALOG_DATA, MatDialogContent, MatDialogActions} from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-change-password-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogContent,
    MatDialogActions
  ],
  template: `
    <h2 mat-dialog-title>Changer votre mot de passe</h2>
    <form [formGroup]="passwordForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <div class="section-title">Mot de passe actuel</div>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Mot de passe actuel</mat-label>
          <input matInput type="password" formControlName="currentPassword" required>
          <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
            Le mot de passe actuel est requis
          </mat-error>
        </mat-form-field>

        <div class="section-title">Nouveau mot de passe</div>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Nouveau mot de passe</mat-label>
          <input matInput type="password" formControlName="newPassword" required>
          <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('required')">
            Le nouveau mot de passe est requis
          </mat-error>
          <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">
            Le mot de passe doit contenir au moins 6 caractères
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Confirmer le nouveau mot de passe</mat-label>
          <input matInput type="password" formControlName="confirmPassword" required>
          <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('required')">
            La confirmation du mot de passe est requise
          </mat-error>
          <mat-error *ngIf="passwordForm.hasError('notMatching')">
            Les mots de passe ne correspondent pas
          </mat-error>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Annuler</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="passwordForm.invalid">
          Changer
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
export class ChangePasswordDialogComponent {
  passwordForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ChangePasswordDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordsMatch });
  }

  passwordsMatch(group: FormGroup) {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { notMatching: true };
  }

  onSubmit() {
    if (this.passwordForm.valid) {
      this.dialogRef.close(this.passwordForm.value);
    }
  }
}
