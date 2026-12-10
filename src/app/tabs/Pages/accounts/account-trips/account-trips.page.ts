import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonButton,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { documentTextOutline } from 'ionicons/icons';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DriverTrip, DriverTripsService } from '../../../../services/driver-trips.service';

interface CompletedTrip {
  id: string;
  date: string;
  route: string;
  driverValue: number;
  tripDate: Date;
}

@Component({
  selector: 'app-account-trips-page',
  templateUrl: './account-trips.page.html',
  styleUrls: ['./account-trips.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonButton,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class AccountTripsPage implements OnInit {
  private readonly driverTripsService = inject(DriverTripsService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  completedTrips: CompletedTrip[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    addIcons({ documentTextOutline });
    this.driverTripsService.viewModel$.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((viewModel) => {
      this.isLoading = viewModel.status === 'loading';
      this.errorMessage = viewModel.error ?? '';
      this.completedTrips = viewModel.trips
        .filter((trip) => ['complete', 'completed', 'done'].includes(trip.status.trim().toLowerCase()))
        .map((trip) => this.toCompletedTrip(trip))
        .filter((trip): trip is CompletedTrip => trip !== null)
        .sort((firstTrip, secondTrip) => secondTrip.tripDate.getTime() - firstTrip.tripDate.getTime());
      this.changeDetectorRef.markForCheck();
    });
  }

  getTripTotal(type: 'week' | 'month' | 'year'): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (type === 'week') {
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    } else if (type === 'month') {
      start.setDate(1);
    } else {
      start.setMonth(0, 1);
    }

    return this.completedTrips
      .filter((trip) => trip.tripDate >= start && trip.tripDate <= now)
      .reduce((sum, trip) => sum + trip.driverValue, 0);
  }

  exportTrips(type: 'week' | 'month' | 'year'): void {
    const total = this.getTripTotal(type);
    alert(`Exporting ${type} trip report: R${total}`);
  }

  private toCompletedTrip(trip: DriverTrip): CompletedTrip | null {
    const tripDate = typeof trip.tripDate?.seconds === 'number'
      ? new Date(trip.tripDate.seconds * 1000)
      : null;
    if (!tripDate || Number.isNaN(tripDate.getTime())) {
      return null;
    }

    return {
      id: trip.id,
      date: new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium' }).format(tripDate),
      route: `${trip.pickupLocation || 'Pickup'} to ${trip.dropoffLocation || 'Dropoff'}`,
      driverValue: trip.driverValue ?? 0,
      tripDate,
    };
  }
}
