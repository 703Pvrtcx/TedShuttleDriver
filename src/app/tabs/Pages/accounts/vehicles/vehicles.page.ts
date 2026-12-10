import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonButton,
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonSpinner,
  IonTitle,
  ToastController,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { carOutline } from 'ionicons/icons';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { AuthService } from '../../../../services/auth-service';
import { FirebaseService } from '../../../../services/firebase.service';

interface Vehicle {
  id: number | string;
  make: string;
  model: string;
  plate: string;
  year: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-vehicles-page',
  templateUrl: './vehicles.page.html',
  styleUrls: ['./vehicles.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonBackButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonInput,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class VehiclesPage implements OnInit {
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  isModalOpen = false;
  editingId: number | string | null = null;
  isSubmitting = false;
  deletingId: number | string | null = null;
  errorMessage = '';
  isLoading = true;
  private pendingModalToast = '';

  vehicles: Vehicle[] = [];

  vehicleDraft = { make: '', model: '', plate: '', year: '' };

  ngOnInit(): void {
    addIcons({ carOutline });
    this.authService.currentUser$.pipe(
      switchMap((user) => user
        ? this.firebaseService.getCollection<Vehicle>(`users/${user.uid}/vehicles`)
        : of([])),
      catchError(() => of([])),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((vehicles) => {
      this.isLoading = false;
      this.vehicles = vehicles;
      this.changeDetectorRef.markForCheck();
    });
  }

  openAddModal(): void {
    this.editingId = null;
    this.errorMessage = '';
    this.vehicleDraft = { make: '', model: '', plate: '', year: '' };
    this.isModalOpen = true;
  }

  openEditModal(vehicle: Vehicle): void {
    this.editingId = vehicle.id;
    this.errorMessage = '';
    this.vehicleDraft = { make: vehicle.make, model: vehicle.model, plate: vehicle.plate, year: vehicle.year };
    this.isModalOpen = true;
  }

  closeModal(): void {
    if (this.isSubmitting) {
      return;
    }
    this.isModalOpen = false;
    this.editingId = null;
  }

  async saveVehicle(): Promise<void> {
    const make = this.vehicleDraft.make.trim();
    const model = this.vehicleDraft.model.trim();
    const plate = this.vehicleDraft.plate.trim();
    const year = this.vehicleDraft.year.trim();

    if (!make || !model || !plate || !year) {
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    const successMessage = this.editingId === null ? 'Vehicle added' : 'Vehicle updated';
    try {
      if (this.editingId === null) {
        const isDefault = this.vehicles.length === 0;
        const id = await this.firebaseService.addDocument(`users/${user.uid}/vehicles`, { make, model, plate, year, isDefault });
        this.vehicles = [...this.vehicles, { id, make, model, plate, year, isDefault }];
      } else {
        await this.firebaseService.updateDocument(`users/${user.uid}/vehicles`, String(this.editingId), { make, model, plate, year });
        this.vehicles = this.vehicles.map((vehicle) => vehicle.id === this.editingId ? { ...vehicle, make, model, plate, year } : vehicle);
      }
      this.isSubmitting = false;
      this.pendingModalToast = successMessage;
      this.closeModal();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to save vehicle.';
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async setDefaultVehicle(id: number | string): Promise<void> {
    if (this.isSubmitting || this.deletingId !== null) {
      return;
    }
    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.isSubmitting = true;
    try {
      await Promise.all(this.vehicles.map((vehicle) => this.firebaseService.updateDocument(`users/${user.uid}/vehicles`, String(vehicle.id), {
        isDefault: vehicle.id === id,
      })));
      this.vehicles = this.vehicles.map((vehicle) => ({
        ...vehicle,
        isDefault: vehicle.id === id,
      }));
      await this.showToast('Default vehicle updated');
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to update the default vehicle.';
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async confirmDelete(vehicle: Vehicle): Promise<void> {
    if (this.isSubmitting || this.deletingId !== null) {
      return;
    }
    const alert = await this.alertController.create({
      header: 'Delete vehicle?',
      message: `Remove ${vehicle.make} ${vehicle.model} (${vehicle.plate})?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role === 'destructive') {
      await this.deleteVehicle(vehicle.id);
    }
  }

  async onModalDidDismiss(): Promise<void> {
    this.isModalOpen = false;
    this.editingId = null;
    const message = this.pendingModalToast;
    this.pendingModalToast = '';
    if (message) {
      await this.showToast(message);
    }
  }

  private async deleteVehicle(id: number | string): Promise<void> {
    this.deletingId = id;
    this.errorMessage = '';
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.deletingId = null;
      return;
    }

    try {
      await this.firebaseService.deleteDocument(`users/${user.uid}/vehicles`, String(id));
      const remainingVehicles = this.vehicles.filter((vehicle) => vehicle.id !== id);
      const defaultVehicle = remainingVehicles.find((vehicle) => vehicle.isDefault) ?? remainingVehicles[0];
      await Promise.all(remainingVehicles.map((vehicle) => this.firebaseService.updateDocument(
        `users/${user.uid}/vehicles`,
        String(vehicle.id),
        { isDefault: vehicle.id === defaultVehicle?.id },
      )));
      this.vehicles = remainingVehicles.map((vehicle) => ({
        ...vehicle,
        isDefault: vehicle.id === defaultVehicle?.id,
      }));
      await this.showToast('Vehicle deleted');
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to delete vehicle.';
    } finally {
      this.deletingId = null;
      this.changeDetectorRef.markForCheck();
    }
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      cssClass: 'toast-soft-success',
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }
}
