import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { VehicleService } from '../../services/vehicle.service';

@Component({
  selector: 'app-vehicle-form-dialog',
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
    <h2 mat-dialog-title>{{ data ? 'Edit' : 'Add' }} Vehicle</h2>
    <form [formGroup]="vehicleForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Range</mat-label>
          <input matInput formControlName="gamme" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" required></textarea>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Passenger Capacity</mat-label>
          <input matInput type="number" formControlName="capacitePassagers" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Cabin Luggage Capacity</mat-label>
          <input matInput type="number" formControlName="capaciteBagagesCabine" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Hold Luggage Capacity</mat-label>
          <input matInput type="number" formControlName="capaciteBagagesSoute" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Image URL</mat-label>
          <input matInput formControlName="imageUrl">
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="!vehicleForm.valid">
          {{ data ? 'Update' : 'Add' }}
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
      min-width: 400px;
    }
  `]
})
export class VehicleFormDialogComponent {
  vehicleForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private vehicleService: VehicleService,
    public dialogRef: MatDialogRef<VehicleFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.vehicleForm = this.fb.group({
      gamme: ['', Validators.required],
      description: ['', Validators.required],
      capacitePassagers: ['', [Validators.required, Validators.min(1)]],
      capaciteBagagesCabine: ['', [Validators.required, Validators.min(0)]],
      capaciteBagagesSoute: ['', [Validators.required, Validators.min(0)]],
      imageUrl: ['']
    });

    if (data) {
      this.vehicleForm.patchValue(data);
    }
  }

  onSubmit() {
    if (this.vehicleForm.valid) {
      const vehicle = this.vehicleForm.value;

      if (this.data) {
        // Update existing vehicle
        this.vehicleService.update(this.data.id, vehicle).subscribe(
          result => this.dialogRef.close(result)
        );
      } else {
        // Create new vehicle
        this.vehicleService.create(vehicle).subscribe(
          result => this.dialogRef.close(result)
        );
      }
    }
  }
}

