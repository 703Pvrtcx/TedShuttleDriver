import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, startWith, switchMap, tap } from 'rxjs';
import { where } from 'firebase/firestore';

import { AuthService } from './auth-service';
import { FirebaseService } from './firebase.service';

export interface DriverNotification {
  id: string;
  userId?: string;
  driverId?: string;
  title?: string;
  message?: string;
  body?: string;
  type?: string;
  read?: boolean;
  isRead?: boolean;
  createdAt?: unknown;
  timestamp?: unknown;
  tripId?: string;
  reservationId?: string;
  [key: string]: unknown;
}

export interface NotificationsViewModel {
  status: 'loading' | 'loaded' | 'error';
  notifications: DriverNotification[];
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);

  readonly viewModel$: Observable<NotificationsViewModel> =
    this.authService.currentUser$.pipe(
      switchMap((user) => {
        if (!user) {
          return of({ status: 'loaded', notifications: [], error: null } satisfies NotificationsViewModel);
        }

        return this.firebaseService.getCollection<DriverNotification>('notifications', [
          where('userId', '==', user.uid),
        ]).pipe(
          map((notifications) => notifications.sort((first, second) => this.getTimestamp(second) - this.getTimestamp(first))),
          tap((notifications) => console.info('[NotificationsService] Notifications loaded:', notifications.length)),
          map((notifications) => ({ status: 'loaded', notifications, error: null } satisfies NotificationsViewModel)),
          startWith({ status: 'loading', notifications: [], error: null } satisfies NotificationsViewModel),
          catchError((error: unknown) => {
            console.error('[NotificationsService] Failed to load notifications:', error);
            return of({
              status: 'error',
              notifications: [],
              error: error instanceof Error ? error.message : 'Unable to load notifications.',
            } satisfies NotificationsViewModel);
          }),
        );
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

  async markAsRead(notificationId: string): Promise<void> {
    await this.firebaseService.updateDocument<DriverNotification>('notifications', notificationId, {
      read: true,
    });
  }

  async markAllAsRead(notifications: DriverNotification[]): Promise<void> {
    await Promise.all(
      notifications
        .filter((notification) => !this.isRead(notification))
        .map((notification) => this.markAsRead(notification.id)),
    );
  }

  isRead(notification: DriverNotification): boolean {
    return notification.isRead === true || notification.read === true;
  }

  getMessage(notification: DriverNotification): string {
    return notification.message || notification.body || 'You have a new update.';
  }

  formatDate(value: unknown): string {
    const timestamp = this.getTimestamp(value);
    return timestamp
      ? new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'UTC',
          year: 'numeric',
        }).format(new Date(timestamp))
      : 'Date unavailable';
  }

  getNotificationDate(notification: DriverNotification): string {
    return this.formatDate(notification.createdAt ?? notification.timestamp);
  }

  private getTimestamp(value: unknown): number {
    if (typeof value === 'number') {
      return value < 10000000000 ? value * 1000 : value;
    }

    if (value instanceof Date) {
      return value.getTime();
    }

    if (typeof value === 'object' && value !== null) {
      const timestamp = value as { seconds?: number; nanoseconds?: number };
      if (typeof timestamp.seconds === 'number') {
        return timestamp.seconds * 1000 + (timestamp.nanoseconds ?? 0) / 1000000;
      }
    }

    return 0;
  }
}
