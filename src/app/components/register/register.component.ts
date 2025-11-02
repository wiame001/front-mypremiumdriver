import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    RouterLink,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <mat-icon class="auth-icon">person_add</mat-icon>
          <h1>Inscription</h1>
        </div>

        <div *ngIf="errorMessage" class="error-message">
          <mat-icon>error</mat-icon>
          {{ errorMessage }}
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline">
            <mat-label>Nom</mat-label>
            <input matInput formControlName="nom">
            <mat-icon matSuffix>badge</mat-icon>
            <mat-error *ngIf="registerForm.get('nom')?.hasError('required')">
              Le nom est requis
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Prénom</mat-label>
            <input matInput formControlName="prenom">
            <mat-icon matSuffix>person</mat-icon>
            <mat-error *ngIf="registerForm.get('prenom')?.hasError('required')">
              Le prénom est requis
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" type="email">
            <mat-icon matSuffix>email</mat-icon>
            <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
              L'email est requis
            </mat-error>
            <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
              Email invalide
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input matInput formControlName="motDePasse" type="password">
            <mat-icon matSuffix>lock</mat-icon>
            <mat-error *ngIf="registerForm.get('motDePasse')?.hasError('required')">
              Le mot de passe est requis
            </mat-error>
          </mat-form-field>

          <button mat-raised-button type="submit" [disabled]="registerForm.invalid || isLoading" class="auth-button">
            <mat-icon>how_to_reg</mat-icon>
            {{ isLoading ? 'Inscription en cours...' : 'S\\'inscrire' }}
          </button>

          <div class="auth-footer">
            <p>Déjà inscrit ?</p>
            <a routerLink="/login" class="login-link">Se connecter</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      background-color: #000000;
      color: #6D6D6D;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 2rem;
      font-family: 'Roboto', sans-serif;
    }

    .auth-card {
      background-color: #1e1e1e;
      border-radius: 8px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      border: 1px solid #333;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .auth-icon {
      font-size: 3rem;
      height: auto;
      width: auto;
      color: #B19540;
      margin-bottom: 1rem;
      font-family: 'Material Icons';
      font-weight: normal;
      font-style: normal;
      display: inline-block;
    }

    h1 {
      color: #B19540;
      font-size: 2rem;
      margin: 0;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: rgba(177, 149, 64, 0.1);
    }

    ::ng-deep .mat-mdc-form-field-flex {
      background-color: #2d2d2d;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: #2d2d2d;
    }

    ::ng-deep .mat-mdc-form-field-label {
      color: #A7A7A7;
    }

    ::ng-deep .mat-mdc-icon {
      color: #B19540;
    }

    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline__leading,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline__notch,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline__trailing {
      border-color: #B19540;
    }

    ::ng-deep .mat-mdc-form-field-infix {
      color: white;
    }

    .auth-button {
      background-color: #B19540;
      color: #000000;
      padding: 0.75rem;
      font-weight: bold;
      margin-top: 1rem;
      transition: all 0.3s ease;
    }

    .auth-button:hover:not([disabled]) {
      background-color: #c7aa4f;
      box-shadow: 0 4px 12px rgba(177, 149, 64, 0.5);
    }

    .auth-button[disabled] {
      background-color: #5d5d5d;
      color: #A7A7A7;
    }

    .auth-footer {
      margin-top: 2rem;
      text-align: center;
      color: #6D6D6D;
    }

    .login-link {
      color: #B19540;
      text-decoration: none;
      font-weight: bold;
      transition: all 0.3s ease;
      display: block;
      margin-top: 0.5rem;
    }

    .login-link:hover {
      color: #c7aa4f;
      text-decoration: underline;
    }
    .error-message {
      background-color: rgba(220, 53, 69, 0.1);
      color: #e57373;
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .error-message mat-icon {
      color: #e57373;
    }
  `]
})
// Update the register.component.ts file

export class RegisterComponent {
  registerForm: FormGroup;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      motDePasse: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.register({
        ...this.registerForm.value,
        role: 'CLIENT'
      }).subscribe({
        next: () => {
          this.isLoading = false;
          this.snackBar.open('Inscription réussie. Vous pouvez maintenant vous connecter.', 'Fermer', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/login']);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Erreur d\'inscription:', error);

          if (error.status === 409) {
            this.errorMessage = 'Un compte existe déjà avec cet email';
          } else {
            this.errorMessage = 'Une erreur est survenue lors de l\'inscription';
          }

          this.snackBar.open(this.errorMessage, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }
}
