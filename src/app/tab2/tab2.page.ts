import { Component } from '@angular/core';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [ExploreContainerComponent]
})
export class Tab2Page {

   header = { 
    title: 'Tab 2', 
    showBackButton: false,
    defaultHref: '/tabs/home',
    active: true
  }
  constructor() {}

}
