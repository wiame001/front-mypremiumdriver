/*import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-reservation',
  templateUrl: './reservation.component.html',
  styleUrls: ['./reservation.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class ReservationComponent {
  reservationForm: FormGroup;
  distance: number = 0;
  montantTotal: number = 0;
  vehicules = [
    { id: 1, nom: 'Berline Eco' },
    { id: 4, nom: 'Berline Affaire' }
  ];

  constructor(
    private fb: FormBuilder,
    private reservationService: ReservationService
  ) {
    this.reservationForm = this.fb.group({
      vehiculeId: ['', Validators.required],
      dateHeureReservation: ['', Validators.required],
      lieuPriseEnCharge: ['', Validators.required],
      lieuDepose: ['', Validators.required],
      nombrePassagers: [1, [Validators.required, Validators.min(1)]],
      nombreBagagesCabine: [0, [Validators.required, Validators.min(0)]],
      nombreBagagesSoute: [0, [Validators.required, Validators.min(0)]],
      siegeBebe: [false],
      rehausseur: [false],
      nomClient: ['', Validators.required],
      prenomClient: ['', Validators.required],
      emailClient: ['', [Validators.required, Validators.email]],
      telephoneClient: ['', Validators.required],
      cgvAcceptees: [false, Validators.requiredTrue]
    });
  }

  calculerDistance() {
    const depart = this.reservationForm.get('lieuPriseEnCharge')?.value;
    const arrivee = this.reservationForm.get('lieuDepose')?.value;

    if (depart && arrivee) {
      this.reservationService.calculerDistance(depart, arrivee)
        .subscribe({
          next: (response) => {
            this.distance = response.distance;
            this.calculerTarif();
          },
          error: (error) => console.error('Erreur calcul distance:', error)
        });
    }
  }

  calculerTarif() {
    const formValues = this.reservationForm.value;
    if (formValues.vehiculeId && formValues.dateHeureReservation && this.distance) {
      this.reservationService.calculerTarif(
        formValues.vehiculeId,
        formValues.dateHeureReservation,
        this.distance,
        formValues.lieuPriseEnCharge,
        formValues.lieuDepose
      ).subscribe({
        next: (response) => this.montantTotal = response.montantTotal,
        error: (error) => console.error('Erreur calcul tarif:', error)
      });
    }
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      const reservationData = {
        ...this.reservationForm.value,
        distance: this.distance
      };
      this.reservationService.creerReservation(reservationData)
        .subscribe({
          next: (response) => console.log('Réservation créée:', response),
          error: (error) => console.error('Erreur création réservation:', error)
        });
    }
  }
}
*/
