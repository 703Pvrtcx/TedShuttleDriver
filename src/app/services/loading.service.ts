import { Injectable, inject } from '@angular/core';
import { LoadingController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private readonly loadingController = inject(LoadingController);
  private loadingElement?: HTMLIonLoadingElement;
  private transition = Promise.resolve();

  show(message = 'Loading...'): Promise<void> {
    return this.enqueue(async () => {
      if (this.loadingElement) {
        return;
      }

      const loadingElement = await this.loadingController.create({
        message,
        spinner: 'crescent',
        backdropDismiss: false,
      });
      this.loadingElement = loadingElement;
      await loadingElement.present();
    });
  }

  hide(): Promise<void> {
    return this.enqueue(async () => {
      const loadingElement = this.loadingElement;
      if (!loadingElement) {
        return;
      }

      this.loadingElement = undefined;
      await loadingElement.dismiss();
    });
  }

  private enqueue(action: () => Promise<void>): Promise<void> {
    this.transition = this.transition.then(action, action);
    return this.transition;
  }
}
