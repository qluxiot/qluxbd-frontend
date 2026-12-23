import type { Routes } from '@angular/router';

import { authGuard, roleGuard } from './core/guards';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login.page').then((m) => m.LoginPage) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: 'home', canActivate: [roleGuard('BD', 'SUPER_ADMIN')], loadComponent: () => import('./features/bd/home/home.page').then((m) => m.HomePage) },
      { path: 'customers', canActivate: [roleGuard('BD', 'SUPER_ADMIN')], loadComponent: () => import('./features/bd/customers/customers.page').then((m) => m.CustomersPage) },
      { path: 'projects', canActivate: [roleGuard('BD', 'SUPER_ADMIN')], loadComponent: () => import('./features/bd/projects/projects.page').then((m) => m.ProjectsPage) },
      { path: 'iot', canActivate: [roleGuard('IOT', 'SUPER_ADMIN')], loadComponent: () => import('./features/iot/iot/iot.page').then((m) => m.IotPage) },
      { path: 'iot-profile', canActivate: [roleGuard('IOT')], loadComponent: () => import('./features/iot/iot-profile/iot-profile.page').then((m) => m.IotProfilePage) },
      { path: 'chat', loadComponent: () => import('./features/shared/chat/chat.page').then((m) => m.ChatPage) },
      { path: 'notifications', loadComponent: () => import('./features/shared/notifications/notifications.page').then((m) => m.NotificationsPage) },
      { path: 'minutes', loadComponent: () => import('./features/shared/minutes/minutes.page').then((m) => m.MinutesPage) },
      { path: 'bd-profile', canActivate: [roleGuard('BD', 'SUPER_ADMIN')], loadComponent: () => import('./features/bd/bd-profile/bd-profile.page').then((m) => m.BdProfilePage) },
      {
        path: 'team',
        canActivate: [roleGuard('SUPER_ADMIN')],
        loadComponent: () => import('./features/admin/team/team.page').then((m) => m.TeamPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
