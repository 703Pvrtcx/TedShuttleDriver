import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full',
  },
  {
    path: 'welcome',
    loadChildren: () => import('./Welcome/welcome.module').then((m) => m.WelcomePageModule),
  },
  {
    path: 'login',
    loadComponent: () => import('./Auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./Auth/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'forgotpassword',
    loadComponent: () => import('./Auth/forgotpassword/forgotpassword.page').then((m) => m.ForgotpasswordPage),
  },
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'trips/details/:id',
    loadComponent: () => import('./tab3/Pages/trip-details/trip-details.page').then( m => m.TripDetailsPage)
  },
  {
    path: '404',
    loadComponent: () => import('./not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    redirectTo: '404',
    pathMatch: 'full',
  },
];
