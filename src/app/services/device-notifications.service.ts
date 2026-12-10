import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
} from '@capacitor/local-notifications';

import type { DriverTrip } from './driver-trips.service';

@Injectable({ providedIn: 'root' })
export class DeviceNotificationsService {
  private readonly stateKey = 'harmony-trip-notification-state';
  private nextNotificationId = 1;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized || !Capacitor.isNativePlatform()) {
      return;
    }

    const permission = await LocalNotifications.checkPermissions();
    const granted = permission.display === 'granted'
      ? permission
      : await LocalNotifications.requestPermissions();

    if (granted.display !== 'granted') {
      console.warn('[DeviceNotifications] Notification permission was not granted.');
      return;
    }

    await LocalNotifications.createChannel({
      id: 'trip-updates',
      name: 'Trip updates',
      description: 'Trip assignments, PINs, and status changes',
      importance: 5,
      visibility: 1,
      vibration: true,
    });

    this.initialized = true;
  }

  async observeTrips(trips: DriverTrip[]): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await this.initialize();
    if (!this.initialized) {
      return;
    }

    const previousState = this.readState();
    const nextState: Record<string, string> = {};
    const notifications: Array<{ title: string; body: string }> = [];

    for (const trip of trips) {
      const currentStatus = this.normalizeStatus(trip.status);
      const previousStatus = previousState[trip.id];
      nextState[trip.id] = currentStatus;

      if (previousStatus === undefined) {
        notifications.push({
          title: 'New trip assigned',
          body: `${trip.pickupLocation || 'Pickup'} to ${trip.dropoffLocation || 'destination'}`,
        });
      } else if (previousStatus !== currentStatus) {
        notifications.push({
          title: 'Trip status updated',
          body: `${this.getStatusLabel(trip.status)}: ${trip.pickupLocation || 'Pickup'} to ${trip.dropoffLocation || 'destination'}`,
        });
      }

      const pin = this.getTripPin(trip);
      if (pin && previousStatus !== undefined && previousState[`${trip.id}:pin`] !== pin) {
        notifications.push({
          title: 'Trip PIN available',
          body: `PIN ${pin} for ${trip.bookerName || 'your passenger'}`,
        });
        nextState[`${trip.id}:pin`] = pin;
      } else if (pin) {
        nextState[`${trip.id}:pin`] = pin;
      }
    }

    localStorage.setItem(this.stateKey, JSON.stringify(nextState));

    for (const notification of notifications) {
      await this.notify(notification.title, notification.body);
    }
  }

  async clearForLogout(): Promise<void> {
    localStorage.removeItem(this.stateKey);
    this.nextNotificationId = 1;

    if (!Capacitor.isNativePlatform()) {
      return;
    }

    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({
          notifications: pending.notifications.map(({ id }) => ({ id })),
        });
      }
    } catch (error) {
      console.warn('[DeviceNotifications] Unable to clear scheduled notifications:', error);
    }
  }

  private async notify(title: string, body: string): Promise<void> {
    await LocalNotifications.schedule({
      notifications: [{
        id: this.nextNotificationId++,
        title,
        body,
        channelId: 'trip-updates',
        schedule: { at: new Date(Date.now() + 250) },
      }],
    });
  }

  private readState(): Record<string, string> {
    try {
      return JSON.parse(localStorage.getItem(this.stateKey) || '{}') as Record<string, string>;
    } catch {
      return {};
    }
  }

  private normalizeStatus(status: string | undefined): string {
    return status?.trim().toLowerCase().replace(/[_-]/g, ' ') || 'unknown';
  }

  private getStatusLabel(status: string | undefined): string {
    return this.normalizeStatus(status)
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  private getTripPin(trip: DriverTrip): string | null {
    const candidate = trip['pin'] ?? trip['tripPin'] ?? trip['pickupPin'] ?? trip['pinCode'];
    return candidate === undefined || candidate === null || candidate === '' ? null : String(candidate);
  }
}
