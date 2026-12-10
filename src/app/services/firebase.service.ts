import { Injectable, NgZone, inject } from '@angular/core';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  updateDoc,
  setDoc,
  query,
  QueryConstraint,
  onSnapshot
} from 'firebase/firestore';

import { Observable } from 'rxjs';

import { db } from '../firebase/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private readonly ngZone = inject(NgZone);

  // ============================================================
  // COLLECTION
  // ============================================================

  /**
   * Get all documents from a collection.
   *
   * Example:
   *
   * this.firebase.getCollection('drivers')
   */
  getCollection<T = any>(
    collectionName: string,
    constraints: QueryConstraint[] = []
  ): Observable<T[]> {

    const collectionRef = collection(
      db,
      collectionName
    );

    const q = query(
      collectionRef,
      ...constraints
    );

    return new Observable<T[]>(subscriber => {
      const unsubscribe = onSnapshot(
        q,
        snapshot => {
          this.ngZone.run(() => {
            subscriber.next(
              snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
              })) as T[]
            );
          });
        },
        error => this.ngZone.run(() => subscriber.error(error))
      );

      return unsubscribe;
    });
  }


  // ============================================================
  // DOCUMENT
  // ============================================================

  /**
   * Get one document as an Observable.
   *
   * Similar to AngularFire docData().
   *
   * Example:
   *
   * this.firebase.getDocument<Driver>(
   *   'drivers',
   *   driverId
   * );
   */
  getDocument<T = any>(
    collectionName: string,
    id: string
  ): Observable<T> {

    const documentRef = doc(
      db,
      collectionName,
      id
    );

    return new Observable<T>(subscriber => {
      const unsubscribe = onSnapshot(
        documentRef,
        snapshot => {
          this.ngZone.run(() => {
            if (!snapshot.exists()) {
              subscriber.next(undefined as T);
              return;
            }

            subscriber.next({
              id: snapshot.id,
              ...snapshot.data()
            } as T);
          });
        },
        error => this.ngZone.run(() => subscriber.error(error))
      );

      return unsubscribe;
    });
  }


  // ============================================================
  // GET DOCUMENT ONCE
  // ============================================================

  /**
   * Get one document once.
   *
   * Does not listen for changes.
   */
  async getDocumentOnce<T = any>(
    collectionName: string,
    id: string
  ): Promise<T | null> {

    const documentRef = doc(
      db,
      collectionName,
      id
    );

    const snapshot = await getDoc(
      documentRef
    );

    if (!snapshot.exists()) {
      return null;
    }

    return {
      id: snapshot.id,
      ...snapshot.data()
    } as T;
  }


  // ============================================================
  // CREATE
  // ============================================================

  /**
   * Create a document with an automatically generated ID.
   *
   * Example:
   *
   * const id = await this.firebase.addDocument(
   *   'drivers',
   *   driver
   * );
   */
  async addDocument<T = any>(
    collectionName: string,
    data: T
  ): Promise<string> {

    const collectionRef = collection(
      db,
      collectionName
    );

    const result = await addDoc(
      collectionRef,
      data as any
    );

    return result.id;
  }


  // ============================================================
  // CREATE / SET WITH CUSTOM ID
  // ============================================================

  /**
   * Create or replace a document using a specific ID.
   *
   * Example:
   *
   * await this.firebase.setDocument(
   *   'drivers',
   *   driver.id,
   *   driver
   * );
   */
  async setDocument<T = any>(
    collectionName: string,
    id: string,
    data: T
  ): Promise<void> {

    const documentRef = doc(
      db,
      collectionName,
      id
    );

    await setDoc(
      documentRef,
      data as any
    );
  }


  // ============================================================
  // UPDATE
  // ============================================================

  /**
   * Update specific fields of a document.
   *
   * Example:
   *
   * await this.firebase.updateDocument(
   *   'drivers',
   *   driverId,
   *   {
   *     name: 'John',
   *     active: true
   *   }
   * );
   */
  async updateDocument<T = any>(
    collectionName: string,
    id: string,
    data: Partial<T>
  ): Promise<void> {

    const documentRef = doc(
      db,
      collectionName,
      id
    );

    await updateDoc(
      documentRef,
      data as any
    );
  }


  // ============================================================
  // DELETE
  // ============================================================

  /**
   * Delete a document.
   */
  async deleteDocument(
    collectionName: string,
    id: string
  ): Promise<void> {

    const documentRef = doc(
      db,
      collectionName,
      id
    );

    await deleteDoc(
      documentRef
    );
  }

}