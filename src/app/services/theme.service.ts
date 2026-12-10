import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'harmony-theme-mode';

  constructor() {
    this.applyMode(this.getSavedMode());
  }

  get isDarkMode(): boolean {
    return this.document.body.classList.contains('dark-mode');
  }

  setMode(mode: ThemeMode): void {
    localStorage.setItem(this.storageKey, mode);
    this.applyMode(mode);
  }

  toggle(): void {
    this.setMode(this.isDarkMode ? 'light' : 'dark');
  }

  private getSavedMode(): ThemeMode {
    return localStorage.getItem(this.storageKey) === 'dark' ? 'dark' : 'light';
  }

  private applyMode(mode: ThemeMode): void {
    this.document.body.classList.toggle('dark-mode', mode === 'dark');
    this.document.body.classList.toggle('light-mode', mode === 'light');
    this.document.documentElement.setAttribute('data-theme', mode);
  }
}
