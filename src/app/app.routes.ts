import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'alunos', loadComponent: () => import('./pages/app/students.component').then((m) => m.StudentsPageComponent) },
      { path: 'planos', loadComponent: () => import('./pages/app/plans-admin.component').then((m) => m.PlansAdminPageComponent) },
      { path: 'aulas', loadComponent: () => import('./pages/app/classes.component').then((m) => m.ClassesPageComponent) },
      { path: 'treinos', loadComponent: () => import('./pages/app/workouts.component').then((m) => m.WorkoutsPageComponent) },
      { path: 'checkin', loadComponent: () => import('./pages/app/checkin.component').then((m) => m.CheckinPageComponent) },
      { path: 'financeiro', loadComponent: () => import('./pages/app/finance.component').then((m) => m.FinancePageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'planos', loadComponent: () => import('./pages/public/plans.component').then((m) => m.PlansPageComponent) },
      { path: 'modalidades', loadComponent: () => import('./pages/public/modalities.component').then((m) => m.ModalitiesPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
