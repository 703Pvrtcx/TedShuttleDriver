import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonAccordion,
  IonAccordionGroup,
  IonBadge,
  IonButton,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonItem,
  IonLabel,
  IonRow,
  IonText,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBack,
  call,
  car,
  chevronDown,
  chevronUp,
  flag,
  location,
  locationOutline,
  navigate,
  person,
  time,
  warning,
  logoWhatsapp,
} from 'ionicons/icons';
import { Observable, Subject, catchError, of, startWith, switchMap } from 'rxjs';

import { DriverTrip, DriverTripsService } from '../../../services/driver-trips.service';
import { FirebaseService } from '../../../services/firebase.service';

@Component({
  selector: 'app-trip-details',
  templateUrl: './trip-details.page.html',
  styleUrls: ['./trip-details.page.scss'],
  standalone: true,
  imports: [
    AsyncPipe,
    CommonModule,
    RouterLink,
    IonAccordion,
    IonAccordionGroup,
    IonBadge,
    IonButton,
    IonCol,
    IonContent,
    IonGrid,
    IonIcon,
    IonItem,
    IonLabel,
    IonRow,
    IonText,
  ],
})
export class TripDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly firebaseService = inject(FirebaseService);
  readonly driverTripsService = inject(DriverTripsService);
  private readonly alertController = inject(AlertController);
  private readonly refreshTrip$ = new Subject<void>();
  updatingStatus = false;
  statusError = '';

  readonly trip$: Observable<DriverTrip | null> = this.route.paramMap.pipe(
    switchMap((params) => {
      const tripId = params.get('id');
      if (!tripId) {
        return of(null);
      }

      return this.refreshTrip$.pipe(
        startWith(undefined),
        switchMap(() => this.firebaseService.getDocument<DriverTrip>('reservations', tripId)),
        catchError(() => of(null)),
      );
    }),
  );

  constructor() {
    addIcons({arrowBack,time,navigate,warning,call,logoWhatsapp,person,locationOutline,flag,car,chevronDown,
      chevronUp,
      location,
      // 'locationOutline':locationOutline,
      });
  }

  getStatusClass(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'status-completed';
      case 'confirmed':
      case 'accepted':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'arrived':
      case 'arrived-at-pickup':
        return 'status-arrived';
      case 'enroute-to-pickup':
      case 'e-to_pickup':
        return 'status-pickup';
      case 'enroute-to-destination':
      case 'enroute to destination':
      case 'in-progress':
      case 'in progress':
        return 'status-pickup';
      case 'no-show':
      case 'no show':
        return 'status-cancelled';
      case 'declined':
        return 'status-cancelled';
      case 'cancelled':
      case 'canceled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  }

  getTripDate(trip: DriverTrip | null): string {
    if (!trip) {
      return 'Date pending';
    }

    return this.driverTripsService.formatTripDate(trip.tripDate);
  }

  getGoogleMapsUrl(trip: DriverTrip | null): string {
    if (!trip) {
      return 'https://maps.google.com';
    }

    const pickup = encodeURIComponent(trip.pickupLocation || 'pickup location');
    const dropoff = encodeURIComponent(trip.dropoffLocation || 'dropoff location');
    return `https://www.google.com/maps/dir/?api=1&origin=${pickup}&destination=${dropoff}`;
  }

  getPhoneHref(phone?: string): string {
    return phone ? `tel:${phone.replace(/\s+/g, '')}` : '#';
  }

  getWhatsAppHref(phone?: string): string {
    const cleaned = phone?.replace(/\D/g, '') ?? '';
    return cleaned ? `https://wa.me/${cleaned}` : '#';
  }

  canAccept(trip: DriverTrip): boolean {
    return ['pending', 'awaiting'].includes(this.normalizeStatus(trip.status));
  }

  canDecline(trip: DriverTrip): boolean {
    return ['pending', 'awaiting', 'confirmed', 'accepted'].includes(this.normalizeStatus(trip.status));
  }

  canStartPickup(trip: DriverTrip): boolean {
    return ['confirmed', 'accepted'].includes(this.normalizeStatus(trip.status));
  }

  canStartDestination(trip: DriverTrip): boolean {
    return ['enroute to pickup', 'e to pickup', 'arrived', 'arrived at pickup'].includes(this.normalizeStatus(trip.status));
  }

  canMarkNoShow(trip: DriverTrip): boolean {
    return ['arrived', 'arrived at pickup', 'enroute to pickup', 'e to pickup'].includes(this.normalizeStatus(trip.status));
  }

  canComplete(trip: DriverTrip): boolean {
    return ['in progress', 'enroute to destination', 'enroute to dropoff'].includes(this.normalizeStatus(trip.status));
  }

  async updateTripStatus(trip: DriverTrip, status: string, confirmationMessage?: string): Promise<void> {
    if (confirmationMessage) {
      const alert = await this.alertController.create({
        header: status === 'declined' ? 'Decline trip?' : 'Mark passenger as no show?',
        message: confirmationMessage,
        buttons: [
          { text: 'Cancel', role: 'cancel' },
          { text: 'Confirm', role: 'destructive', handler: () => void this.persistTripStatus(trip, status) },
        ],
      });
      await alert.present();
      return;
    }

    await this.persistTripStatus(trip, status);
  }

  private async persistTripStatus(trip: DriverTrip, status: string): Promise<void> {
    this.updatingStatus = true;
    this.statusError = '';
    try {
      if (status === 'declined') {
        await this.firebaseService.updateDocument('reservations', trip.id, {
          status: 'pending',
          driverId: null,
          driverName: null,
          vehicleId: null,
          vehicleName: null,
          rejectedAt: new Date().toISOString(),
        });
      } else {
        await this.firebaseService.updateDocument<DriverTrip>('reservations', trip.id, { status });
      }

      if (status === 'declined') {
        await this.router.navigateByUrl('/tabs/tab3');
      } else {
        this.refreshTrip$.next();
      }
    } catch (error) {
      console.error('[TripDetailsPage] Failed to update trip status:', error);
      this.statusError = error instanceof Error ? error.message : 'Unable to update the trip status.';
    } finally {
      this.updatingStatus = false;
    }
  }

  private normalizeStatus(status: string | undefined): string {
    return status?.trim().toLowerCase().replace(/[_-]/g, ' ') ?? '';
  }
}

