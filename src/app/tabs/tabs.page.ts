import { Component, EnvironmentInjector, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { triangle, ellipse, square, home, notifications, calendarNumber } from 'ionicons/icons';
import { map } from 'rxjs';
import { NotificationsService } from '../services/notifications.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [AsyncPipe, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);
  readonly unreadNotifications$ = inject(NotificationsService).viewModel$.pipe(
    map((state) => state.notifications.filter((notification) => !notification.read && !notification.isRead).length),
  );

  constructor() {
    addIcons({ triangle, ellipse, square,home, notifications, calendarNumber });
  }
}
