import { Component } from '@angular/core';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';
import { CommonModule } from '@angular/common';
import { IonBadge, IonCol, IonGrid, IonItem, IonLabel, IonList, IonRow, IonText } from '@ionic/angular';

export interface Trip {
  id: string;
  date: string;
  time: string;
  tripType: string;
  pickup: string;
  pickupAddress?: string;
  dropoff: string;
  dropoffAddress?: string;
  passenger: string;
  passengers?: number;
  flight?: string;
  terminal?: string;
  distance?: string;
  duration?: string;
  bookingReference?: string;
  voucherNumber?: string;
  vehicle?: string;
  service?: string;
  notes?: string;
  status: string;
  accepted: boolean;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [ExploreContainerComponent,
    CommonModule,
    IonGrid,
    IonRow,
    IonCol,
    IonText,
    IonList,
    IonItem,
    IonLabel,
    IonBadge
  ],
})
export class Tab1Page {

  header = { 
    title: 'Dashboard', 
    showBackButton: false,
    defaultHref: '/tabs/home',
    active: true
  }
    cards: any[] = [
    {
      name: 'Today',
      count: 5,
      color: 'rgba(248, 247, 247, 0.35)',
      txtColor: '#333'
    },
        {
      name: 'No Show',
      count: 5,
      color: 'rgba(253, 153, 153, 0.35)',
      txtColor: 'red'
    },
        {
      name: 'Done',
      count: 5,
      color: 'rgba(38, 247, 101, 0.18)',
      txtColor: 'green'       
    },
        {
      name: 'Awaiting',
      count: 5,
      color: 'rgba(255, 154, 87, 0.35)',
      txtColor: 'brown'    },
  ];
  today: Date = new Date();
  MOCK_TRIPS: Trip[] = [
  {
    id: 'TRIP-001',
    date: '2026-09-22',
    time: '06:30',

    tripType: 'Airport Transfer',

    pickup: 'Sandton City',
    pickupAddress: '83 Rivonia Road, Sandton, Johannesburg',

    dropoff: 'OR Tambo International Airport',
    dropoffAddress: '1 Jones Road, Kempton Park',

    passenger: 'Thabo Mokoena',
    passengers: 2,

    flight: 'SA304',
    terminal: 'Terminal A',

    distance: '38.5 km',
    duration: '45 min',

    bookingReference: 'BK-10001',
    voucherNumber: 'VCH-2026-001',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Airport Transfer',

    notes: 'Passenger has 2 large bags.',

    status: 'completed',
    accepted: true
  },


  {
    id: 'TRIP-002',
    date: '2026-09-22',
    time: '09:00',

    tripType: 'Point to Point',

    pickup: 'Midrand Gautrain Station',
    pickupAddress: 'New Road, Midrand, Johannesburg',

    dropoff: 'Menlyn Maine',
    dropoffAddress: 'Corner Aramist Avenue & Corobay Avenue, Pretoria',

    passenger: 'Sarah Williams',
    passengers: 1,

    distance: '42.1 km',
    duration: '55 min',

    bookingReference: 'BK-10002',
    voucherNumber: 'VCH-2026-002',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Executive Shuttle',

    notes: 'Passenger requested luggage assistance.',

    status: 'confirmed',
    accepted: true
  },


  {
    id: 'TRIP-003',
    date: '2026-09-22',
    time: '11:30',

    tripType: 'Point to Point',

    pickup: 'Rosebank Mall',
    pickupAddress: '15A Cradock Avenue, Rosebank, Johannesburg',

    dropoff: 'Montecasino',
    dropoffAddress: '1 Montecasino Boulevard, Fourways',

    passenger: 'Michael Dlamini',
    passengers: 4,

    distance: '18.7 km',
    duration: '30 min',

    bookingReference: 'BK-10003',
    voucherNumber: 'VCH-2026-003',

    vehicle: 'Toyota Quantum - GP 456 DEF',

    service: 'Group Shuttle',

    notes: '',

    status: 'pending',
    accepted: false
  },


  {
    id: 'TRIP-004',
    date: '2026-09-22',
    time: '14:00',

    tripType: 'Intercity',

    pickup: 'Pretoria CBD',
    pickupAddress: 'Church Square, Pretoria',

    dropoff: 'Hartbeespoort',
    dropoffAddress: 'Hartbeespoort, North West',

    passenger: 'Nomsa Khumalo',
    passengers: 3,

    distance: '61.4 km',
    duration: '65 min',

    bookingReference: 'BK-10004',
    voucherNumber: 'VCH-2026-004',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Corporate Transfer',

    notes: 'Corporate client transfer.',

    status: 'enroute-to-pickup',
    accepted: true
  },


  {
    id: 'TRIP-005',
    date: '2026-09-22',
    time: '17:30',

    tripType: 'Airport Transfer',

    pickup: 'OR Tambo International Airport',
    pickupAddress: '1 Jones Road, Kempton Park',

    dropoff: 'Four Seasons Hotel The Westcliff',
    dropoffAddress: '67 Jan Smuts Avenue, Westcliff',

    passenger: 'David Smith',
    passengers: 2,

    flight: 'BA56',
    terminal: 'International Arrivals',

    distance: '34.8 km',
    duration: '42 min',

    bookingReference: 'BK-10005',
    voucherNumber: 'VCH-2026-005',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Airport Transfer',

    notes: 'Meet passenger at arrivals hall.',

    status: 'arrived',
    accepted: true
  },


  {
    id: 'TRIP-006',
    date: '2026-09-22',
    time: '20:00',

    tripType: 'Point to Point',

    pickup: 'Menlyn Maine',
    pickupAddress: 'Corner Aramist Avenue & Corobay Avenue, Pretoria',

    dropoff: 'Centurion',
    dropoffAddress: 'Centurion, Gauteng',

    passenger: 'Lerato Molefe',
    passengers: 5,

    distance: '25.6 km',
    duration: '35 min',

    bookingReference: 'BK-10006',
    voucherNumber: 'VCH-2026-006',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Evening Shuttle',

    notes: 'Evening shuttle service.',

    status: 'confirmed',
    accepted: true
  },


  {
    id: 'TRIP-007',
    date: '2026-09-23',
    time: '05:45',

    tripType: 'Airport Transfer',

    pickup: 'Midrand',
    pickupAddress: 'Carlswald, Midrand',

    dropoff: 'OR Tambo International Airport',
    dropoffAddress: '1 Jones Road, Kempton Park',

    passenger: 'James Nkosi',
    passengers: 1,

    flight: 'FA201',
    terminal: 'Terminal A',

    distance: '41.2 km',
    duration: '50 min',

    bookingReference: 'BK-10007',
    voucherNumber: 'VCH-2026-007',

    vehicle: 'Toyota Quantum - GP 123 ABC',

    service: 'Airport Transfer',

    notes: 'Early morning pickup.',

    status: 'confirmed',
    accepted: true
  },


  {
    id: 'TRIP-008',
    date: '2026-09-23',
    time: '10:15',

    tripType: 'Corporate',

    pickup: 'Rosebank',
    pickupAddress: 'Oxford Road, Rosebank',

    dropoff: 'Pretoria CBD',
    dropoffAddress: 'Church Square, Pretoria',

    passenger: 'Nomvula Dube',
    passengers: 6,

    distance: '58.9 km',
    duration: '70 min',

    bookingReference: 'BK-10008',
    voucherNumber: 'VCH-2026-008',

    vehicle: 'Toyota Quantum - GP 456 DEF',

    service: 'Corporate Shuttle',

    notes: 'Corporate team transfer.',

    status: 'pending',
    accepted: false
  }

];
  constructor() {}
}
