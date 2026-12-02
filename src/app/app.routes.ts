import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';
import { BlogDetail } from './pages/blog-detail/blog-detail';
import { ServiceDetail } from './pages/service-detail/service-detail';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'دکتر وحید چمنی | کلینیک ارتوز و پروتز' },
  { path: 'blogs/:id/:slug', component: BlogDetail },
  { path: 'services/:id/:slug', component: ServiceDetail },
  { path: '**', redirectTo: '' }
];
