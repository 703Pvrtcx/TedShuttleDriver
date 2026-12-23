import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'trips',
        loadComponent: () =>
          import('./Pages/trips/trips.page').then((m) => m.TripsPage),
      },
      {
        path: 'notifications',
        loadComponent: () => import('./Pages/notifications/notifications.page').then( m => m.NotificationsPage)
      },
      {
        path: 'accounts',
        loadComponent: () => import('./Pages/accounts/accounts.page').then((m) => m.AccountsPage),
      },
      {
        path: 'accounts/profile',
        loadComponent: () => import('./Pages/accounts/profile/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: 'accounts/bank-accounts',
        loadComponent: () => import('./Pages/accounts/bank-accounts/bank-accounts.page').then((m) => m.BankAccountsPage),
      },
      {
        path: 'accounts/vehicles',
        loadComponent: () => import('./Pages/accounts/vehicles/vehicles.page').then((m) => m.VehiclesPage),
      },
      {
        path: 'accounts/trips',
        loadComponent: () => import('./Pages/accounts/account-trips/account-trips.page').then((m) => m.AccountTripsPage),
      },
      {
        path: 'accounts/settings',
        loadComponent: () => import('./Pages/accounts/settings/settings.page').then((m) => m.SettingsPage),
      },
   
      {
        path: 'tab1',
        loadComponent: () =>
          import('../tab1/tab1.page').then((m) => m.Tab1Page),
      },
      {
        path: 'tab2',
        loadComponent: () =>
          import('../tab2/tab2.page').then((m) => m.Tab2Page),
      },
      {
        path: 'tab3',
        loadComponent: () =>
        import('../tab3/tab3.page').then((m) => m.Tab3Page),
        children:[
          {     
            path: 'trips/details/:id',
            loadComponent: () =>
              import('./../tab3/Pages/trip-details/trip-details.page').then((m) => m.TripDetailsPage),
          },
          {
            path: 'trips/chat/:id',
            loadComponent: () =>
              import('./../tab3/Pages/trip-chat/trip-chat.page').then((m) => m.TripChatPage),
          },
        ]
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
  {
    path: 'trips',
    loadComponent: () => import('./Pages/trips/trips.page').then( m => m.TripsPage)
  },
  {
    path: 'accounts',
    loadComponent: () => import('./Pages/accounts/accounts.page').then((m) => m.AccountsPage),
  },
  {
    path: 'tabs/accounts',
    loadComponent: () => import('./Pages/accounts/accounts.page').then((m) => m.AccountsPage),
  },
  {
    path: 'accounts/profile',
    loadComponent: () => import('./Pages/accounts/profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'tabs/accounts/profile',
    loadComponent: () => import('./Pages/accounts/profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'accounts/bank-accounts',
    loadComponent: () => import('./Pages/accounts/bank-accounts/bank-accounts.page').then((m) => m.BankAccountsPage),
  },
  {
    path: 'tabs/accounts/bank-accounts',
    loadComponent: () => import('./Pages/accounts/bank-accounts/bank-accounts.page').then((m) => m.BankAccountsPage),
  },
  {
    path: 'accounts/vehicles',
    loadComponent: () => import('./Pages/accounts/vehicles/vehicles.page').then((m) => m.VehiclesPage),
  },
  {
    path: 'tabs/accounts/vehicles',
    loadComponent: () => import('./Pages/accounts/vehicles/vehicles.page').then((m) => m.VehiclesPage),
  },
  {
    path: 'accounts/trips',
    loadComponent: () => import('./Pages/accounts/account-trips/account-trips.page').then((m) => m.AccountTripsPage),
  },
  {
    path: 'tabs/accounts/trips',
    loadComponent: () => import('./Pages/accounts/account-trips/account-trips.page').then((m) => m.AccountTripsPage),
  },
  {
    path: 'accounts/settings',
    loadComponent: () => import('./Pages/accounts/settings/settings.page').then((m) => m.SettingsPage),
  },
  {
    path: 'tabs/accounts/settings',
    loadComponent: () => import('./Pages/accounts/settings/settings.page').then((m) => m.SettingsPage),
  },
  {
    path: 'notifications',
    loadComponent: () => import('./Pages/notifications/notifications.page').then( m => m.NotificationsPage)
  },
  {
    path: 'tabs/accounts/subcontract',
    loadComponent: () => import('./Pages/accounts/subcontract/subcontract.page').then( m => m.SubcontractPage)
  },
];
