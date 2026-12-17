import { Component,EnvironmentInjector, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonContent, 
  IonLabel, IonBadge, IonCol, 
  IonAccordion, IonAccordionGroup, IonGrid, IonItem, 
  IonIcon, IonRow, IonSpinner, IonText } from '@ionic/angular';
import { AsyncPipe, CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { carOutline } from 'ionicons/icons';
import { map } from 'rxjs';
import { ActiveTripComponent } from '../../Components/activetrip/activetrip.component';
import { AuthService } from '../../../services/auth-service';
import { DriverTrip, DriverTripsService } from '../../../services/driver-trips.service';
import { TripsService } from '../../../services/trips.service';
// import { ActiveTripComponent } from './activetrip/activetrip.component';
// import { AuthService } from '../services/auth-service';
// import { DriverTripsService } from '../services/driver-trips.service';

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

interface TripMonthGroup {
  key: string;
  label: string;
  trips: DriverTrip[];
}


@Component({
  selector: 'app-trips',
  templateUrl: './trips.page.html',
  styleUrls: ['./trips.page.scss'],
   imports: [

    IonHeader, 
    IonToolbar, 
    IonContent,
    CommonModule,
    IonGrid,
    IonRow,
    IonCol,
    IonText,
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonIcon,
    IonLabel,
    IonSpinner,
    ActiveTripComponent,
    AsyncPipe
  ],})
export class TripsPage implements OnInit {
 public environmentInjector = inject(EnvironmentInjector);
  private authService =
  inject(AuthService);
  private router =
  inject(Router);
  private driverTripsService =
  inject(DriverTripsService);
  private redirectingToWelcome = false;
    currentUser$ =
    this.authService.currentUser$;
    driverInitials$ =
    this.currentUser$.pipe(map((user) => this.authService.getInitials(user?.displayName)));
    tripsViewModel$ =
    this.driverTripsService.viewModel$.pipe(
      map((state) => ({
        ...state,
        months: this.groupTripsByMonth(state.trips),
      })),
    );

   header = { 
    title: 'Dashboard', 
    showBackButton: false,
    defaultHref: '/tabs/home',
    active: true
  }
     cards: any[] = [
      {
        name: 'Today',
        count: 5,
        color: 'rgba(248, 247, 247, 0.35)',
        txtColor: '#333'
      },
          {
        name: 'No Show',
        count: 5,
        color: 'rgba(253, 153, 153, 0.35)',
        txtColor: 'red'
      },
          {
        name: 'Done',
        count: 5,
        color: 'rgba(38, 247, 101, 0.18)',
        txtColor: 'green'       
      },
          {
        name: 'Awaiting',
        count: 5,
        color: 'rgba(255, 154, 87, 0.35)',
        txtColor: 'brown'    },
    ];
    today: Date = new Date();
  constructor(private tripsService: TripsService) {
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

  ngOnInit() {
    this.tripsService.getTrips().subscribe((trips) => {
      console.log('Trips:', trips);
    });
  }

  private groupTripsByMonth(trips: DriverTrip[]): TripMonthGroup[] {
    const groups = new Map<string, TripMonthGroup>();

    for (const trip of trips) {
      const timestamp = trip.tripDate?.seconds;
      const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : null;
      const key = date
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : 'pending';
      const label = date
        ? new Intl.DateTimeFormat('en-GB', {
            month: 'long',
            year: 'numeric',
          }).format(date)
        : 'Date pending';

      const group = groups.get(key) ?? { key, label, trips: [] };
      group.trips.push(trip);
      groups.set(key, group);
    }

    return Array.from(groups.values());
  }

}
