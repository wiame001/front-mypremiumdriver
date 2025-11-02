// src/app/components/admin/admin.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { HttpClient } from '@angular/common/http';

interface Reservation {
  id: number;
  dateHeure: string;
  lieuPriseEnCharge: string;
  lieuDepose: string;
  statut: string;
  client: { nom: string; prenom: string };
  montantTotal: number;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatCardModule, MatTabsModule],
  template: `
    <div class="admin-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Tableau de bord administrateur</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-tab-group>
            <mat-tab label="Réservations en attente">
              <table mat-table [dataSource]="reservationsEnAttente">
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Date</th>
                  <td mat-cell *matCellDef="let res">{{res.dateHeure | date:'short'}}</td>
                </ng-container>

                <ng-container matColumnDef="client">
                  <th mat-header-cell *matHeaderCellDef>Client</th>
                  <td mat-cell *matCellDef="let res">{{res.client.prenom}} {{res.client.nom}}</td>
                </ng-container>

                <ng-container matColumnDef="depart">
                  <th mat-header-cell *matHeaderCellDef>Départ</th>
                  <td mat-cell *matCellDef="let res">{{res.lieuPriseEnCharge}}</td>
                </ng-container>

                <ng-container matColumnDef="arrivee">
                  <th mat-header-cell *matHeaderCellDef>Arrivée</th>
                  <td mat-cell *matCellDef="let res">{{res.lieuDepose}}</td>
                </ng-container>

                <ng-container matColumnDef="montant">
                  <th mat-header-cell *matHeaderCellDef>Montant</th>
                  <td mat-cell *matCellDef="let res">{{res.montantTotal}}€</td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let res">
                    <button mat-button color="primary" (click)="validerReservation(res.id)">Valider</button>
                    <button mat-button color="warn" (click)="refuserReservation(res.id)">Refuser</button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .admin-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    table {
      width: 100%;
      margin-top: 20px;
    }
    .mat-mdc-row:hover {
      background-color: #f5f5f5;
    }
  `]
})
export class AdminComponent implements OnInit {
  reservationsEnAttente: Reservation[] = [];
  displayedColumns = ['date', 'client', 'depart', 'arrivee', 'montant', 'actions'];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.chargerReservationsEnAttente();
  }

  chargerReservationsEnAttente() {
    this.http.get<Reservation[]>('/api/reservations/admin/en-attente')
      .subscribe(res => this.reservationsEnAttente = res);
  }

  validerReservation(id: number) {
    this.http.put(`/api/reservations/${id}/valider`, {})
      .subscribe(() => this.chargerReservationsEnAttente());
  }

  refuserReservation(id: number) {
    const motif = prompt('Motif du refus:');
    if (motif) {
      this.http.put(`/api/reservations/${id}/refuser`, { motif })
        .subscribe(() => this.chargerReservationsEnAttente());
    }
  }
}
