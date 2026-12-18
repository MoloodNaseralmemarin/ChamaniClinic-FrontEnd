import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { of, switchMap } from 'rxjs';
import { BlogDto } from '../../models/api.models';
import { PersianDigitsPipe } from '../../pipes/persian-digits.pipe';
import { BlogData } from '../../services/blog-data';
import { SiteSettingsData } from '../../services/site-settings-data';
import { resolveAssetUrl } from '../../utils/asset-url';
import { imageSrcset } from '../../utils/responsive-image';
import { slugify } from '../../utils/slug';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, PersianDigitsPipe],
  templateUrl: './blog-detail.html',
  styleUrls: ['./blog-detail.scss']
})
export class BlogDetail implements OnInit {
  readonly blog = signal<BlogDto | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly related = signal<BlogDto[]>([]);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly blogData: BlogData,
    readonly siteSettings: SiteSettingsData,
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  srcset(value: string | null | undefined): string {
    return imageSrcset(value, 'webp');
  }

  ngOnInit(): void {
    this.siteSettings.load();
    this.route.paramMap.pipe(switchMap(params => {
      const id = Number(params.get('id'));
      return Number.isInteger(id) && id > 0 ? this.blogData.getById(id) : of(null);
    })).subscribe({
      next: blog => {
        this.loading.set(false);
        if (!blog) { this.notFound.set(true); return; }
        this.blog.set(blog);
        this.notFound.set(false);
        this.updateSeo(blog);
        this.loadRelated(blog.id);
      },
      error: () => { this.loading.set(false); this.notFound.set(true); }
    });
  }

  private loadRelated(currentId: number): void {
    this.blogData.getPaged(1, 6).subscribe({
      next: result => this.related.set(
        (result.items ?? []).filter(item => item.id !== currentId).slice(0, 3)
      ),
      error: () => this.related.set([])
    });
  }

  private updateSeo(blog: BlogDto): void {
    const description = (blog.shortDescription || blog.title).replace(/<[^>]*>/g, '').slice(0, 155);
    const imageUrl = resolveAssetUrl(blog.imageUrl);
    this.title.setTitle(`${blog.title} | مقالات دکتر وحید چمنی`);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:title', content: blog.title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    const path = `/blogs/${blog.id}/${this.slugify(blog.title)}`;
    const canonical = `https://dr-vahidchamani.ir${path}`;
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = this.document.createElement('link'); link.rel = 'canonical'; this.document.head.appendChild(link); }
    link.href = canonical;
    this.document.getElementById('page-jsonld')?.remove();
    const script = this.document.createElement('script');
    script.id = 'page-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: blog.title, description, image: imageUrl,
      datePublished: blog.createdDate, mainEntityOfPage: canonical
    });
    this.document.head.appendChild(script);
  }

  slugify(value: string): string {
    return slugify(value);
  }
}
