import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonContent, 
  IonLabel, IonBadge, IonCol, 
  IonGrid, IonIcon, IonItem, IonList, 
  IonRow, IonSpinner, IonText } from '@ionic/angular';
import { AsyncPipe, CommonModule } from '@angular/common';
import { map } from 'rxjs';
import { addIcons } from 'ionicons';
import { carOutline } from 'ionicons/icons';
import { ActiveTripComponent } from './activetrip/activetrip.component';
import { AuthService } from '../services/auth-service';
import { DriverTrip, DriverTripsService } from '../services/driver-trips.service';

export interface Trip {
  id: string;
  date: string;
  time: string;
  tripType: string;
  pickup: string;
  pickupAddress?: string;
  dropoff: string;
  dropoffAddress?: string;
  passenger: string;
  passengers?: number;
  flight?: string;
  terminal?: string;
  distance?: string;
  duration?: string;
  bookingReference?: string;
  voucherNumber?: string;
  vehicle?: string;
  service?: string;
  notes?: string;
  status: string;
  accepted: boolean;
  driverRate: number;
}

interface DashboardCard {
  name: string;
  count: number;
  color: string;
  txtColor: string;
}

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [

    IonHeader, 
    IonToolbar, 
    IonContent,
    CommonModule,
    IonGrid,
    IonRow,
    IonCol,
    IonText,
    IonIcon,
    IonSpinner,
    IonList,
    ActiveTripComponent,
    AsyncPipe
  ],
})
export class Tab3Page {
  public environmentInjector = inject(EnvironmentInjector);
  private authService =
  inject(AuthService);
  private router =
  inject(Router);
  private driverTripsService =
  inject(DriverTripsService);
  private redirectingToWelcome = false;
  cards: DashboardCard[] = [];
    currentUser$ =
    this.authService.currentUser$;
    driverInitials$ =
    this.currentUser$.pipe(map((user) => this.authService.getInitials(user?.displayName)));
    tripsViewModel$ = this.driverTripsService.viewModel$.pipe(
      map((state) => {
        const todaysTrips = state.trips
          .filter((trip) => this.isToday(trip))
          .sort((firstTrip, secondTrip) => this.compareDepartureTimes(firstTrip, secondTrip));
        this.cards = this.getDashboardCards(todaysTrips, state.trips);

        return {
          ...state,
          trips: todaysTrips,
        };
      }),
    );

   header = { 
    title: 'Dashboard', 
    showBackButton: false,
    defaultHref: '/tabs/home',
    active: true
  }
    today: Date = new Date();
  constructor() {
    addIcons({ carOutline });
    this.currentUser$.subscribe((user) => {
      if (!user && !this.redirectingToWelcome) {
        this.redirectingToWelcome = true;
        void this.authService.logout().finally(() => {
          void this.router.navigateByUrl('/welcome');
        });
      }
      if (user) {
        this.redirectingToWelcome = false;

      }

    });
  }

  private isToday(trip: DriverTrip): boolean {
    const timestamp = trip.tripDate?.seconds;
    if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) {
      return false;
    }

    const tripDate = new Date(timestamp * 1000);
    if (Number.isNaN(tripDate.getTime())) {
      return false;
    }

    const currentDate = new Date();
    return tripDate.getUTCFullYear() === currentDate.getFullYear()
      && tripDate.getUTCMonth() === currentDate.getMonth()
      && tripDate.getUTCDate() === currentDate.getDate();
  }

  private compareDepartureTimes(firstTrip: DriverTrip, secondTrip: DriverTrip): number {
    const firstMinutes = this.getTimeInMinutes(firstTrip.departureTime);
    const secondMinutes = this.getTimeInMinutes(secondTrip.departureTime);

    if (firstMinutes === null && secondMinutes === null) {
      return 0;
    }
    if (firstMinutes === null) {
      return 1;
    }
    if (secondMinutes === null) {
      return -1;
    }

    return firstMinutes - secondMinutes;
  }

  private getTimeInMinutes(value: string | undefined): number | null {
    const match = value?.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) {
      return null;
    }

    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();

    if (minutes > 59 || hours > 23 || (meridiem && hours > 12)) {
      return null;
    }
    if (meridiem === 'AM' && hours === 12) {
      hours = 0;
    } else if (meridiem === 'PM' && hours < 12) {
      hours += 12;
    }

    return hours * 60 + minutes;
  }

  private getDashboardCards(todaysTrips: DriverTrip[], allTrips: DriverTrip[]): DashboardCard[] {
    const status = (trip: DriverTrip): string => trip.status.trim().toLowerCase().replace(/[_-]/g, ' ');
    const countByStatus = (...statuses: string[]): number =>
      todaysTrips.filter((trip) => statuses.includes(status(trip))).length;
    const completedTripCount = allTrips.filter((trip) =>
      ['done', 'completed', 'complete'].includes(status(trip)),
    ).length;

    return [
      { name: 'Today', count: todaysTrips.length, color: '#f3f4f6', txtColor: '#1f2937' },
      { name: 'No Show', count: countByStatus('no show', 'noshow'), color: '#fee2e2', txtColor: '#991b1b' },
      { name: 'Done', count: completedTripCount, color: '#dcfce7', txtColor: '#166534' },
      { name: 'Awaiting', count: countByStatus('awaiting', 'pending', 'confirmed'), color: '#fef3c7', txtColor: '#92400e' },
    ];
  }
}
