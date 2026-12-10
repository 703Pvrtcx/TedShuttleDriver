import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Trip, TripsService } from '../../../../../services/trips.service';

@Component({
  selector: 'app-tripsummary',
  templateUrl: './tripsummary.component.html',
  styleUrls: ['./tripsummary.component.scss'],
  standalone: false,
})
export class TripSummaryComponent implements OnInit, OnDestroy {
  currentDate = new Date();
  todayTrips: Trip[] = [];
  isLoading = true;
  private clockTimer?: ReturnType<typeof setInterval>;

  constructor(
    private tripsService: TripsService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {
    this.clockTimer = setInterval(() => {
      this.currentDate = new Date();
      this.changeDetectorRef.markForCheck();
    }, 1000);
    this.tripsService.getTrips().subscribe((trips) => {
      this.todayTrips = trips.filter((trip) => trip.date === this.getTodayKey());
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    }, () => {
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    });
  }

  ngOnInit(): void {
     this.currentDate = new Date();
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
  }

  get totalTrips(): number {
    return this.todayTrips.length;
  }

  get pendingTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'upcoming').length;
  }

  get activeTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'active').length;
  }

  get completedTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'completed').length;
  }

  private getTodayKey(): string {
    const year = this.currentDate.getFullYear();
    const month = String(this.currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.currentDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
