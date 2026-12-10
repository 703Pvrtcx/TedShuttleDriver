
import { Component } from '@angular/core';

import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { App } from '@capacitor/app';
import { ThemeService } from './services/theme.service';
import { DeviceNotificationsService } from './services/device-notifications.service';
import { SplashScreenService } from './services/splash-screen.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    IonApp,
    IonRouterOutlet
  ],
})
export class AppComponent {
  constructor(
    private readonly themeService: ThemeService,
    private readonly deviceNotifications: DeviceNotificationsService,
    private readonly splashScreen: SplashScreenService,
  ) {
    void this.themeService;
    void this.deviceNotifications.initialize();
    void this.splashScreen.hideAfterAppReady();
    this.initializeApp();
  }
  async initializeApp() {
    // Handle Android back button
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
  }
}

