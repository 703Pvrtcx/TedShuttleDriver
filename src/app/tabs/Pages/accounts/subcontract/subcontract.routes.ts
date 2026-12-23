import { Routes } from '@angular/router';
import { SubcontractPage } from './subcontract.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: SubcontractPage,
    children: [
      {
        path: 'trips',
        loadComponent: () => import('./subcontract.page').then((m) => m.SubcontractPage),
      }, 
      {
        path: '',
        redirectTo: '/tabs/tab3',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/tab3',
    pathMatch: 'full',
  },
];
