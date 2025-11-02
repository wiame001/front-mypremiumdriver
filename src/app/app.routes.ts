import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { authGuard } from './guards/auth.guard';
import { AdminDashboardComponent } from './components/dashboards/admin-dashboard';
import { ClientDashboardComponent } from './components/dashboards/client-dashboard';
import { roleGuard } from './guards/role.guard';
import { VehicleManagementComponent } from './components/admin/vehicle-management';
import { ClientManagementComponent } from './components/admin/client-management';
import {ClientReservationsComponent} from './components/client/client-reservations.component';
import {TarifManagementComponent} from './components/admin/tarif-management';
import { ReservationManagementComponent } from './components/admin/reservation-management';
import {PublicReservationSearchComponent} from './components/client/search-reservation.component';
//import { ReservationComponent } from './components/reservation/reservation.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'search', component: PublicReservationSearchComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [authGuard, () => roleGuard('ADMIN')]
  },
  {
    path: 'client',
    component: ClientDashboardComponent,
    canActivate: [authGuard, () => roleGuard('CLIENT')]
  },
  {
    path: 'client/reservations',
    component: ClientReservationsComponent,
    canActivate: [authGuard, () => roleGuard('CLIENT')]
  },
  {
    path: 'admin/vehicles',
    component: VehicleManagementComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin/tarifs',
    component: TarifManagementComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin/clients',
    component: ClientManagementComponent,
    canActivate: [authGuard]
  },
    {
    path: 'admin/reservations',
    component: ReservationManagementComponent,
    canActivate: [authGuard, () => roleGuard('ADMIN')]
  },
  //{ path: 'reservation', component: ReservationComponent },
  //{ path: '', redirectTo: '/reservation', pathMatch: 'full' },
  { path: '**', redirectTo: '' }
];
/*// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'admin',
    loadChildren: () => import('./components/admin/admin.routes').then(m => m.ADMIN_ROUTES),
    canActivate: [() => roleGuard('ADMIN')]
  },
  {
    path: 'client',
    loadChildren: () => import('./components/client/client.routes').then(m => m.CLIENT_ROUTES),
    canActivate: [() => roleGuard('CLIENT')]
  }
];
*/
