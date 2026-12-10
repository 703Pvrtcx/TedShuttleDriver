import { CommonModule } from '@angular/common';
import { Component, Input, input } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonBackButton, IonButton, IonButtons, IonIcon, IonLabel } from '@ionic/angular';

@Component({
  selector: 'app-explore-container',
  templateUrl: './explore-container.component.html',
  styleUrls: ['./explore-container.component.scss'],
  imports: [IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent,
    IonBackButton,
    IonButtons,
    CommonModule,
  ],
})
export class ExploreContainerComponent {

  @Input() header = {
    active: true,
    title:'N/A',
    showBackButton: true,
    defaultHref: '/',
  }
  @Input() title: string = '';
  @Input() showBackButton: boolean = false;
  @Input() defaultHref: string = '/';
  // readonly name = input<string>();
}
