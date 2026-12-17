import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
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
import { Observable, Subject, catchError, interval, of, startWith, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DriverTrip, DriverTripsService } from '../../../services/driver-trips.service';
import { FirebaseService } from '../../../services/firebase.service';
import { auth } from '../../../firebase/firebase.config';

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
  private readonly destroyRef = inject(DestroyRef);
  private readonly refreshTrip$ = new Subject<void>();
  updatingStatus = false;
  statusError = '';
  private currentTime = Date.now();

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
    interval(15_000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.currentTime = Date.now();
    });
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

  getTripStatusLabel(status: string | undefined): string {
    switch (this.normalizeStatus(status)) {
      case 'enroute to pickup':
        return 'On the way to pickup';
      case 'arrived at pickup':
      case 'arrived':
        return 'Arrived at pickup';
      case 'in progress':
      case 'enroute to destination':
        return 'On the way to destination';
      case 'completed':
        return 'Completed';
      default:
        return status?.replace(/\b\w/g, (letter) => letter.toUpperCase()) || 'Pending';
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
    if (!['confirmed', 'accepted'].includes(this.normalizeStatus(trip.status))) {
      return false;
    }

    const pickupAt = this.getPickupDate(trip);
    return pickupAt !== null && this.currentTime >= pickupAt.getTime() - 60 * 60 * 1000;
  }

  canShowPickupStartMessage(trip: DriverTrip): boolean {
    return ['confirmed', 'accepted'].includes(this.normalizeStatus(trip.status)) && !this.canStartPickup(trip);
  }

  canArriveAtPickup(trip: DriverTrip): boolean {
    return ['enroute to pickup', 'e to pickup'].includes(this.normalizeStatus(trip.status));
  }

  canStartDestination(trip: DriverTrip): boolean {
    return ['arrived', 'arrived at pickup'].includes(this.normalizeStatus(trip.status));
  }

  canMarkNoShow(trip: DriverTrip): boolean {
    return ['arrived', 'arrived at pickup', 'enroute to pickup', 'e to pickup'].includes(this.normalizeStatus(trip.status));
  }

  canComplete(trip: DriverTrip): boolean {
    return ['in progress', 'enroute to destination', 'enroute to dropoff'].includes(this.normalizeStatus(trip.status));
  }

  getPickupStartMessage(trip: DriverTrip): string {
    const pickupAt = this.getPickupDate(trip);
    if (!pickupAt) {
      return 'Pickup time is unavailable. Contact dispatch before starting.';
    }

    const earliestStart = new Date(pickupAt.getTime() - 60 * 60 * 1000);
    return `You can start this trip from ${earliestStart.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })} (one hour before pickup).`;
  }

  async updateTripStatus(trip: DriverTrip, status: string, confirmationMessage?: string): Promise<void> {
    if (status === 'declined') {
      const alert = await this.alertController.create({
        header: 'Decline trip?',
        message: 'A reason is required and will be sent to dispatch.',
        inputs: [{
          name: 'reason',
          type: 'textarea',
          placeholder: 'Reason for declining',
          attributes: { maxlength: 500, required: true },
        }],
        buttons: [
          { text: 'Keep trip', role: 'cancel' },
          {
            text: 'Decline trip',
            role: 'destructive',
            handler: (values: { reason?: string }) => {
              const reason = values.reason?.trim() ?? '';
              if (!reason) {
                this.statusError = 'Enter a reason before declining the trip.';
                return false;
              }
              void this.persistTripStatus(trip, status, reason);
              return true;
            },
          },
        ],
      });
      await alert.present();
      return;
    }

    if (confirmationMessage) {
      const alert = await this.alertController.create({
        header: 'Mark passenger as no show?',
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

  private async persistTripStatus(trip: DriverTrip, status: string, declineReason?: string): Promise<void> {
    this.updatingStatus = true;
    this.statusError = '';
    try {
      const user = auth.currentUser;
      const updatedBy = {
        id: user?.uid ?? '',
        name: user?.displayName || 'Driver',
        role: 'driver',
      };
      const updatedAt = new Date();
      if (status === 'declined') {
        await this.firebaseService.updateDocument('reservations', trip.id, {
          status: 'pending',
          driverId: null,
          driverName: null,
          vehicleId: null,
          vehicleName: null,
          rejectedAt: updatedAt,
          rejectedBy: user?.uid ?? '',
          declineReason,
          updatedAt,
          updatedBy,
        });
      } else {
        await this.firebaseService.updateDocument<DriverTrip>('reservations', trip.id, {
          status,
          updatedAt,
          updatedBy,
        });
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

  private getPickupDate(trip: DriverTrip): Date | null {
    const raw = trip.tripDate;
    if (typeof raw?.seconds === 'number') {
      return new Date(raw.seconds * 1000);
    }

    const candidate = trip['pickupTime'];
    if (candidate instanceof Date) {
      return candidate;
    }
    if (typeof candidate === 'string' || typeof candidate === 'number') {
      const date = new Date(candidate);
      return Number.isNaN(date.getTime()) ? null : date;
    }
    return null;
  }
}
