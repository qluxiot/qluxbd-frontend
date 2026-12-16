import type { Routes } from '@angular/router';

import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login.page').then((m) => m.LoginPage) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: 'home', loadComponent: () => import('./home/home.page').then((m) => m.HomePage) },
      { path: 'customers', loadComponent: () => import('./customers/customers.page').then((m) => m.CustomersPage) },
      { path: 'projects', loadComponent: () => import('./projects/projects.page').then((m) => m.ProjectsPage) },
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
