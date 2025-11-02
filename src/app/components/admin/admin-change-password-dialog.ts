import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-change-password-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    ReactiveFormsModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>lock</mat-icon>
      Changer le mot de passe
    </h2>

    <form [formGroup]="passwordForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <div class="form-container">
          <mat-form-field appearance="outline">
            <mat-label>Mot de passe actuel</mat-label>
            <input matInput
                   [type]="hideCurrentPassword ? 'password' : 'text'"
                   formControlName="currentPassword"
                   placeholder="Entrez votre mot de passe actuel">
            <button mat-icon-button matSuffix
                    type="button"
                    (click)="hideCurrentPassword = !hideCurrentPassword">
              <mat-icon>{{hideCurrentPassword ? 'visibility' : 'visibility_off'}}</mat-icon>
            </button>
            <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
              Le mot de passe actuel est requis
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Nouveau mot de passe</mat-label>
            <input matInput
                   [type]="hideNewPassword ? 'password' : 'text'"
                   formControlName="newPassword"
                   placeholder="Entrez le nouveau mot de passe">
            <button mat-icon-button matSuffix
                    type="button"
                    (click)="hideNewPassword = !hideNewPassword">
              <mat-icon>{{hideNewPassword ? 'visibility' : 'visibility_off'}}</mat-icon>
            </button>
            <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('required')">
              Le nouveau mot de passe est requis
            </mat-error>
            <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">
              Le mot de passe doit contenir au moins 8 caractères
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Confirmer le nouveau mot de passe</mat-label>
            <input matInput
                   [type]="hideConfirmPassword ? 'password' : 'text'"
                   formControlName="confirmPassword"
                   placeholder="Confirmez le nouveau mot de passe">
            <button mat-icon-button matSuffix
                    type="button"
                    (click)="hideConfirmPassword = !hideConfirmPassword">
              <mat-icon>{{hideConfirmPassword ? 'visibility' : 'visibility_off'}}</mat-icon>
            </button>
            <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('required')">
              La confirmation du mot de passe est requise
            </mat-error>
            <mat-error *ngIf="passwordForm.hasError('passwordMismatch') && passwordForm.get('confirmPassword')?.touched">
              Les mots de passe ne correspondent pas
            </mat-error>
          </mat-form-field>

          <div class="password-requirements">
            <p><strong>Exigences du mot de passe :</strong></p>
            <ul>
              <li [class.valid]="hasMinLength()">Au moins 8 caractères</li>
              <li [class.valid]="hasUpperCase()">Au moins une majuscule</li>
              <li [class.valid]="hasLowerCase()">Au moins une minuscule</li>
              <li [class.valid]="hasNumber()">Au moins un chiffre</li>
            </ul>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Annuler</button>
        <button mat-raised-button
                color="primary"
                type="submit"
                [disabled]="!passwordForm.valid">
          Changer le mot de passe
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .form-container {
      display: flex;
      flex-direction: column;
      min-width: 400px;
      gap: 16px;
    }

    mat-form-field {
      width: 100%;
    }

    mat-dialog-actions {
      padding-top: 20px;
    }

    h2 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
    }

    .password-requirements {
      margin-top: 10px;
      padding: 15px;
      background-color: #f5f5f5;
      border-radius: 8px;
      border-left: 4px solid #2196F3;
    }

    .password-requirements p {
      margin: 0 0 8px 0;
      font-weight: 500;
      color: #333;
    }

    .password-requirements ul {
      margin: 0;
      padding-left: 20px;
    }

    .password-requirements li {
      margin-bottom: 4px;
      color: #666;
      transition: color 0.3s ease;
    }

    .password-requirements li.valid {
      color: #4CAF50;
      font-weight: 500;
    }

    .password-requirements li.valid:before {
      content: '✓ ';
      color: #4CAF50;
      font-weight: bold;
      margin-right: 4px;
    }
  `]
})
export class ChangePasswordDialogComponent implements OnInit {
  passwordForm: FormGroup;
  hideCurrentPassword = true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ChangePasswordDialogComponent>
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {}

  passwordMatchValidator(control: AbstractControl): {[key: string]: any} | null {
    const password = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { 'passwordMismatch': true };
    }
    return null;
  }

  hasMinLength(): boolean {
    const password = this.passwordForm.get('newPassword')?.value;
    return password && password.length >= 8;
  }

  hasUpperCase(): boolean {
    const password = this.passwordForm.get('newPassword')?.value;
    return password && /[A-Z]/.test(password);
  }

  hasLowerCase(): boolean {
    const password = this.passwordForm.get('newPassword')?.value;
    return password && /[a-z]/.test(password);
  }

  hasNumber(): boolean {
    const password = this.passwordForm.get('newPassword')?.value;
    return password && /\d/.test(password);
  }

  onSubmit(): void {
    if (this.passwordForm.valid) {
      const formData = {
        currentPassword: this.passwordForm.get('currentPassword')?.value,
        newPassword: this.passwordForm.get('newPassword')?.value
      };
      this.dialogRef.close(formData);
    }
  }
}
