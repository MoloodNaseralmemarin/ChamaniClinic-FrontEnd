import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'blogs', renderMode: RenderMode.Server },
  { path: 'blogs/:id/:slug', renderMode: RenderMode.Server },
  { path: 'services/:id/:slug', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Server }
];
