import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';

@Injectable({ providedIn: 'root' })
export class SplashScreenService {
  async hideAfterAppReady(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 700);
    });

    try {
      await SplashScreen.hide();
    } catch (error) {
      console.warn('[SplashScreen] Unable to hide native splash screen:', error);
    }
  }
}
