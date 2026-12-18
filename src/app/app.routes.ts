import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'دکتر وحید چمنی | کلینیک ارتوز و پروتز' },
  { path: 'blogs', loadComponent: () => import('./pages/blog-list/blog-list').then(m => m.BlogList), title: 'مقالات کلینیک | دکتر وحید چمنی' },
  { path: 'blogs/:id/:slug', loadComponent: () => import('./pages/blog-detail/blog-detail').then(m => m.BlogDetail) },
  { path: 'services/:id/:slug', loadComponent: () => import('./pages/service-detail/service-detail').then(m => m.ServiceDetail) },
  { path: 'attendance', loadComponent: () => import('./pages/attendance/attendance').then(m => m.Attendance), title: 'ثبت ورود و خروج | کلینیک چمانی' },
  { path: '**', component: NotFound, title: 'صفحه پیدا نشد | کلینیک ارتوز و پروتز دکتر وحید چمنی' }
];
