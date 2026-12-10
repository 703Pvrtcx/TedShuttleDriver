import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alertCircle, calendarOutline, checkmarkDoneOutline, notificationsOutline } from 'ionicons/icons';

import { AuthService } from '../../../services/auth-service';
import { DriverNotification, NotificationsService } from '../../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: true,
  imports: [
    AsyncPipe,
    CommonModule,
    RouterLink,
    IonAccordion,
    IonAccordionGroup,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class NotificationsPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly notificationsService = inject(NotificationsService);
  readonly viewModel$ = this.notificationsService.viewModel$;
  readonly currentUser$ = this.authService.currentUser$;

  constructor() {
    addIcons({ alertCircle, calendarOutline, checkmarkDoneOutline, notificationsOutline });
  }

  trackNotification(_index: number, notification: DriverNotification): string {
    return notification.id;
  }

  async markAsRead(notification: DriverNotification): Promise<void> {
    if (!this.notificationsService.isRead(notification)) {
      await this.notificationsService.markAsRead(notification.id);
    }
  }

  async markAllAsRead(notifications: DriverNotification[]): Promise<void> {
    await this.notificationsService.markAllAsRead(notifications);
  }

  async openNotification(notification: DriverNotification): Promise<void> {
    await this.markAsRead(notification);

    const tripId = notification.tripId ?? notification.reservationId;
    if (tripId) {
      await this.router.navigate(['/tabs/tab3/trips/details', tripId]);
    }
  }

  getIcon(notification: DriverNotification): string {
    return notification.type?.toLowerCase().includes('trip')
      ? 'calendar-outline'
      : notification.type?.toLowerCase().includes('alert')
        ? 'alert-circle'
        : 'notifications-outline';
  }

  getNotificationSections(notifications: DriverNotification[]) {
    const unread = notifications.filter((notification) => !this.notificationsService.isRead(notification));
    const read = notifications.filter((notification) => this.notificationsService.isRead(notification));

    return [
      { key: 'unread', label: 'Unread', items: unread },
      { key: 'read', label: 'Earlier', items: read },
    ].filter((section) => section.items.length > 0);
  }
}
