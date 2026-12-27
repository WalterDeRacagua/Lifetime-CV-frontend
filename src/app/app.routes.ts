import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

/**
 * loadComponent() consigue el efecto de LazyLoading de componentes, solo carga el componente cuando el usuario navega a esa ruta
 * --------------------------
 * Todas las rutas dentro de children tendran el prefijo /admin
 */
export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // Rutas públicas
  { path: 'home', loadComponent: () => import('./features/public/home/home').then((m) => m.Home) },
  {
    path: 'experiences',
    loadComponent: () =>
      import('./features/public/experiences/experiences').then((m) => m.Experiences),
  },
  {
    path: 'projects',
    loadComponent: () => import('./features/public/projects/projects').then((m) => m.Projects),
  },
  {
    path: 'skills',
    loadComponent: () => import('./features/public/skills/skills').then((m) => m.Skills),
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/public/contact/contact').then((m) => m.Contact),
  },
  { path: 'cv', loadComponent: () => import('./features/public/cv/cv').then((m) => m.Cv) },
  {
    path: 'privacy',
    loadComponent: () => import('./features/public/privacy/privacy').then((m) => m.Privacy),
  },

  // Panel: todo menos el login exige sesión
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./features/admin/layout/layout').then((m) => m.AdminLayout),
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },

  // Error 404
  { path: '**', redirectTo: 'home' },
];
