import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, startWith, switchMap, tap } from 'rxjs';
import { where } from 'firebase/firestore';

import { AuthService } from './auth-service';
import { DeviceNotificationsService } from './device-notifications.service';
import { FirebaseService } from './firebase.service';

export interface DriverTrip {
  id: string;
  agencyName: string;
  audit?: { updatedAudit?: unknown[]; createdAudit?: unknown };
  bookerName: string;
  bookingType: string;
  confirmationNumber: string;
  createdAt?: unknown;
  specialRequests?: string;
  driverId: string;
  createdAt_DateTime?: string;
  createdBy?: { name: string; id: string };
  customerId?: string;
  customerName?: string;
  dateAndTimeCreated?: unknown;
  departureTime: string;
  distance?: number;
  driverName: string;
  driverValue?: number;
  dropoffLocation: string;
  duration?: number;
  email?: string;
  flightNumber?: string;
  fullName?: string;
  hasReturnTrip?: boolean;
  isEmergency?: boolean;
  isReturnLeg?: boolean;
  isReturnTrip?: boolean;
  isVIP?: boolean;
  newDate?: string;
  newUpdate?: string;
  pairedTripId?: string;
  passengers: number;
  phone?: string;
  pickupLocation: string;
  status: string;
  tripDate?: { nanoseconds: number; seconds: number };
  formattedTripDate?: string;
  tripValue?: number;
  updatedAt?: unknown;
  updatedBy?: { name: string; id: string; role?: string };
  declineReason?: string;
  rejectedAt?: unknown;
  rejectedBy?: string;
  voucherNumber?: string;
  [key: string]: unknown;
}

export interface DriverTripsState {
  status: 'loading' | 'loaded' | 'error';
  error: string | null;
}

export interface DriverTripsViewModel {
  status: DriverTripsState['status'];
  trips: DriverTrip[];
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class DriverTripsService {
  private readonly authService = inject(AuthService);
  private readonly deviceNotifications = inject(DeviceNotificationsService);
  private readonly firebaseService = inject(FirebaseService);

  formatTripDate(timestamp: DriverTrip['tripDate']): string {
    if (typeof timestamp?.seconds !== 'number') {
      return 'Date pending';
    }

    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      weekday: 'short',
      year: 'numeric',
    }).format(new Date(timestamp.seconds * 1000));
  }

  private sortTripsByDate(trips: DriverTrip[]): DriverTrip[] {
    return [...trips].sort((firstTrip, secondTrip) => {
      const firstSeconds = firstTrip.tripDate?.seconds ?? Number.MAX_SAFE_INTEGER;
      const secondSeconds = secondTrip.tripDate?.seconds ?? Number.MAX_SAFE_INTEGER;

      return secondSeconds - firstSeconds  || firstTrip.departureTime.localeCompare(secondTrip.departureTime);
    });
  }

  private formatSortedTrips(trips: DriverTrip[]): DriverTrip[] {
    return trips.map((trip) => ({
      ...trip,
      formattedTripDate: this.formatTripDate(trip.tripDate),
    }));
  }

  readonly viewModel$: Observable<DriverTripsViewModel> =
    this.authService.currentUser$.pipe(
      switchMap((user) => {
        if (!user) {
          console.info('[DriverTripsService] No authenticated driver.');
          return of({ status: 'loaded', trips: [], error: null } satisfies DriverTripsViewModel);
        }
        console.info('[DriverTripsService] Loading reservations for driver:', user.uid);

        const trips$ = this.firebaseService.getCollection<DriverTrip>('reservations', [
          where('driverId', '==', user.uid),
        ]).pipe(
          map((trips) => this.sortTripsByDate(trips)),
          map((trips) => this.formatSortedTrips(trips)),
          tap((trips) => {
            void this.deviceNotifications.observeTrips(trips);
            console.info('[DriverTripsService] Reservations loaded:', {
              driverId: user.uid,
              count: trips.length,
              trips: trips,
            });
          }),
        );

        return trips$.pipe(
          map((trips) => ({ status: 'loaded', trips, error: null } satisfies DriverTripsViewModel)),
          startWith({ status: 'loading', trips: [], error: null } satisfies DriverTripsViewModel),
          catchError((error: unknown) => {
            console.error('[DriverTripsService] Failed to load reservations:', error);
            return of({
              status: 'error',
              trips: [],
              error: error instanceof Error ? error.message : 'Unable to load trips.',
            } satisfies DriverTripsViewModel);
          }),
        );
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

  readonly currentDriverTrips$: Observable<DriverTrip[]> =
    this.viewModel$.pipe(map((viewModel) => viewModel.trips));
}
