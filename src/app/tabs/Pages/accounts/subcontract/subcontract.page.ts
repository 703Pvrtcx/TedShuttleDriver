import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTab, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { peopleOutline,
  carOutline,
  settingsOutline,
  
  triangle, ellipse, square, home, notifications, calendarNumber } from 'ionicons/icons';

@Component({
  selector: 'app-subcontract',
  templateUrl: './subcontract.page.html',
  styleUrls: ['./subcontract.page.scss'],
  imports: [IonContent,IonBackButton,IonButtons, IonHeader, IonTitle, IonToolbar, 
    IonTabs, 
    IonTab,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    CommonModule, FormsModule]
})
export class SubcontractPage implements OnInit {


  constructor() {
    addIcons({ peopleOutline,
      carOutline, settingsOutline,
      triangle, ellipse, square, home, notifications, calendarNumber });
  }
  ngOnInit() {
  }

}
