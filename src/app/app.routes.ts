import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'دکتر وحید چمنی | کلینیک ارتوز و پروتز' },
  { path: 'blogs/:id/:slug', loadComponent: () => import('./pages/blog-detail/blog-detail').then(m => m.BlogDetail) },
  { path: 'services/:id/:slug', loadComponent: () => import('./pages/service-detail/service-detail').then(m => m.ServiceDetail) },
  { path: '**', redirectTo: '' }
];
