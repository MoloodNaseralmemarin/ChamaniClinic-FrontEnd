import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { switchMap } from 'rxjs';
import { ServiceDto } from '../../models/api.models';
import { ServiceData } from '../../services/service-data';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './service-detail.html',
  styleUrls: ['./service-detail.scss']
})
export class ServiceDetail implements OnInit {
  readonly service = signal<ServiceDto | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly serviceData: ServiceData,
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(switchMap(params => {
      const id = Number(params.get('id'));
      return Number.isInteger(id) && id > 0 ? this.serviceData.getById(id) : this.serviceData.getById(-1);
    })).subscribe({
      next: service => {
        this.service.set(service);
        this.loading.set(false);
        this.notFound.set(false);
        this.updateSeo(service);
      },
      error: () => { this.loading.set(false); this.notFound.set(true); }
    });
  }

  private updateSeo(service: ServiceDto): void {
    const description = (service.description || service.title).replace(/<[^>]*>/g, '').slice(0, 155);
    this.title.setTitle(`${service.title} | خدمات کلینیک دکتر وحید چمنی`);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'service' });
    this.meta.updateTag({ property: 'og:title', content: service.title });
    this.meta.updateTag({ property: 'og:description', content: description });
    const canonical = `https://dr-vahidchamani.ir/services/${service.id}/${this.slugify(service.title)}`;
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = this.document.createElement('link'); link.rel = 'canonical'; this.document.head.appendChild(link); }
    link.href = canonical;
    this.document.getElementById('page-jsonld')?.remove();
    const script = this.document.createElement('script');
    script.id = 'page-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Service', name: service.title,
      description, provider: { '@type': 'MedicalBusiness', name: 'کلینیک ارتوز و پروتز دکتر وحید چمنی' }, url: canonical
    });
    this.document.head.appendChild(script);
  }

  private slugify(value: string): string {
    return value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  }
}
