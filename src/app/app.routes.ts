import type { Routes } from '@angular/router';

import { adminGuard, authGuard, bdOrAdminGuard, iotGuard } from './core/guards';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login.page').then((m) => m.LoginPage) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: 'home', canActivate: [bdOrAdminGuard], loadComponent: () => import('./home/home.page').then((m) => m.HomePage) },
      { path: 'customers', canActivate: [bdOrAdminGuard], loadComponent: () => import('./customers/customers.page').then((m) => m.CustomersPage) },
      { path: 'projects', canActivate: [bdOrAdminGuard], loadComponent: () => import('./projects/projects.page').then((m) => m.ProjectsPage) },
      { path: 'iot', canActivate: [iotGuard], loadComponent: () => import('./iot/iot.page').then((m) => m.IotPage) },
      { path: 'iot-profile', canActivate: [iotGuard], loadComponent: () => import('./iot-profile/iot-profile.page').then((m) => m.IotProfilePage) },
      { path: 'chat', loadComponent: () => import('./chat/chat.page').then((m) => m.ChatPage) },
      { path: 'notifications', loadComponent: () => import('./notifications/notifications.page').then((m) => m.NotificationsPage) },
      {
        path: 'team',
        canActivate: [adminGuard],
        loadComponent: () => import('./team/team.page').then((m) => m.TeamPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
