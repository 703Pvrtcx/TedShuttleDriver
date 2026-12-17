import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { collection, doc, increment, orderBy, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { auth, db } from '../../../firebase/firebase.config';
import { FirebaseService } from '../../../services/firebase.service';

interface TripMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  text: string;
  createdAt?: unknown;
}

@Component({
  selector: 'app-trip-chat',
  templateUrl: './trip-chat.page.html',
  styleUrls: ['./trip-chat.page.scss'],
  standalone: true,
  imports: [
    AsyncPipe,
    CommonModule,
    FormsModule,
    RouterLink,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
})
export class TripChatPage {
  private readonly route = inject(ActivatedRoute);
  private readonly firebaseService = inject(FirebaseService);
  private readonly destroyRef = inject(DestroyRef);
  readonly currentDriverId = auth.currentUser?.uid ?? '';
  sending = false;
  error = '';

  readonly tripId$ = this.route.paramMap.pipe(map((params) => params.get('id') ?? ''));
  readonly messages$: Observable<TripMessage[]> = this.tripId$.pipe(
    switchMap((tripId) => tripId
      ? this.firebaseService.getCollection<TripMessage>(`reservations/${tripId}/messages`, [
          orderBy('createdAt', 'asc'),
        ]).pipe(
          catchError((error: unknown) => {
            console.error('[TripChatPage] Failed to load messages:', error);
            this.error = 'Unable to load trip messages.';
            return of([]);
          }),
        )
      : of([])),
  );

  draft = '';

  constructor() {
    addIcons({ arrowBack });
    this.tripId$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((tripId) => {
      if (tripId) {
        void this.firebaseService.updateDocument('reservations', tripId, {
          chatUnreadByDriver: 0,
        }).catch((error: unknown) => {
          console.error('[TripChatPage] Failed to mark messages as read:', error);
          this.error = 'Unable to update message status.';
        });
      }
    });
  }

  async sendMessage(): Promise<void> {
    const text = this.draft.trim();
    const user = auth.currentUser;
    const tripId = this.route.snapshot.paramMap.get('id');
    if (!text || !tripId || !user || this.sending) {
      return;
    }

    this.sending = true;
    this.error = '';
    try {
      const batch = writeBatch(db);
      const messagesRef = collection(db, `reservations/${tripId}/messages`);
      const messageRef = doc(messagesRef);
      batch.set(messageRef, {
        bookingId: tripId,
        senderId: user.uid,
        senderName: user.displayName || 'Driver',
        senderRole: 'driver',
        text,
        read: false,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'reservations', tripId), {
        lastChatMessage: text,
        lastChatMessageAt: serverTimestamp(),
        chatUnreadByDispatch: increment(1),
      });
      await batch.commit();
      this.draft = '';
    } catch (error) {
      console.error('[TripChatPage] Failed to send message:', error);
      this.error = 'Unable to send your message. Please try again.';
    } finally {
      this.sending = false;
    }
  }

  formatTime(value: unknown): string {
    let date: Date | null = null;
    if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'object' && value !== null && 'seconds' in value) {
      const seconds = (value as { seconds?: unknown }).seconds;
      if (typeof seconds === 'number') {
        date = new Date(seconds * 1000);
      }
    }
    return date
      ? date.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
      : 'Sending…';
  }
}
