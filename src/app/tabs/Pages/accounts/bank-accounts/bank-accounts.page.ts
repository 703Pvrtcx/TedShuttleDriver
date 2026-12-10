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
  IonItem,
  IonIcon,
  IonLabel,
  IonList,
  IonModal,
  IonSpinner,
  IonTitle,
  ToastController,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cardOutline } from 'ionicons/icons';
import { AuthService } from '../../../../services/auth-service';
import { FirebaseService } from '../../../../services/firebase.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';

interface BankAccount {
  id: number | string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-bank-accounts-page',
  templateUrl: './bank-accounts.page.html',
  styleUrls: ['./bank-accounts.page.scss'],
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
    IonItem,
    IonIcon,
    IonLabel,
    IonList,
    IonModal,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class BankAccountsPage implements OnInit {
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  isModalOpen = false;
  editingId: number | string | null = null;
  errorMessage = '';
  isSubmitting = false;
  isLoading = true;
  deletingId: number | string | null = null;
  private pendingModalToast = '';
  bankAccounts: BankAccount[] = [];
  bankDraft = { bankName: '', accountName: '', accountNumber: '' };

  ngOnInit(): void {
    addIcons({ cardOutline });
    this.authService.currentUser$.pipe(
      switchMap((user) => user
        ? this.firebaseService.getDocument<{ bankAccounts?: BankAccount[] }>('users', user.uid).pipe(catchError(() => of(null)))
        : of(null)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((profile) => {
      this.isLoading = false;
      this.bankAccounts = profile?.bankAccounts ?? [];
      this.changeDetectorRef.markForCheck();
    });
  }

  openAddModal(): void {
    this.editingId = null;
    this.errorMessage = '';
    this.bankDraft = { bankName: '', accountName: '', accountNumber: '' };
    this.isModalOpen = true;
  }

  openEditModal(account: BankAccount): void {
    this.editingId = account.id;
    this.errorMessage = '';
    this.bankDraft = { bankName: account.bankName, accountName: account.accountName, accountNumber: account.accountNumber };
    this.isModalOpen = true;
  }

  closeModal(): void {
    if (this.isSubmitting) {
      return;
    }
    this.isModalOpen = false;
    this.editingId = null;
  }

  async saveBankAccount(): Promise<void> {
    const bankName = this.bankDraft.bankName.trim();
    const accountName = this.bankDraft.accountName.trim();
    const accountNumber = this.bankDraft.accountNumber.trim();

    if (!bankName || !accountName || !accountNumber) {
      return;
    }

    const accounts = this.editingId === null
      ? [...this.bankAccounts, { id: Date.now().toString(), bankName, accountName, accountNumber, isDefault: this.bankAccounts.length === 0 }]
      : this.bankAccounts.map((account) => account.id === this.editingId ? { ...account, bankName, accountName, accountNumber } : account);
    const successMessage = this.editingId === null ? 'Bank account added' : 'Bank account updated';

    this.isSubmitting = true;
    this.errorMessage = '';
    try {
      await this.persistAccounts(accounts);
      this.isSubmitting = false;
      this.pendingModalToast = successMessage;
      this.closeModal();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to save bank account.';
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async setDefaultBankAccount(id: number | string): Promise<void> {
    if (this.isSubmitting || this.deletingId !== null) {
      return;
    }
    this.isSubmitting = true;
    const accounts = this.bankAccounts.map((account) => ({
      ...account,
      isDefault: account.id === id,
    }));
    try {
      await this.persistAccounts(accounts);
      await this.showToast('Default bank account updated');
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to update the default bank account.';
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async confirmDelete(account: BankAccount): Promise<void> {
    if (this.isSubmitting || this.deletingId !== null) {
      return;
    }
    const alert = await this.alertController.create({
      header: 'Delete bank account?',
      message: `Remove ${account.bankName} (${account.accountNumber})?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role === 'destructive') {
      await this.deleteBankAccount(account.id);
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

  private async deleteBankAccount(id: number | string): Promise<void> {
    this.deletingId = id;
    this.errorMessage = '';
    const accounts = this.bankAccounts.filter((account) => account.id !== id);
    if (accounts.length > 0 && !accounts.some((account) => account.isDefault)) {
      accounts[0].isDefault = true;
    }
    try {
      await this.persistAccounts(accounts);
      await this.showToast('Bank account deleted');
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to delete bank account.';
    } finally {
      this.deletingId = null;
      this.changeDetectorRef.markForCheck();
    }
  }

  private async persistAccounts(accounts: BankAccount[]): Promise<void> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('You must be signed in to update bank accounts.');
    }

    await this.firebaseService.updateDocument('users', user.uid, {
      bankAccounts: accounts,
      updatedAt: new Date().toISOString(),
    });
    this.bankAccounts = accounts;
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
