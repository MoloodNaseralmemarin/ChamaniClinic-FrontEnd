import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { switchMap } from 'rxjs';
import { BlogDto } from '../../models/api.models';
import { BlogData } from '../../services/blog-data';
import { resolveAssetUrl } from '../../utils/asset-url';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blog-detail.html',
  styleUrls: ['./blog-detail.scss']
})
export class BlogDetail implements OnInit {
  readonly blog = signal<BlogDto | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly blogData: BlogData,
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {}

  resolveAssetUrl(value: string | null | undefined): string {
    return resolveAssetUrl(value);
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(switchMap(params => {
      const id = Number(params.get('id'));
      return Number.isInteger(id) && id > 0 ? this.blogData.getById(id) : this.blogData.getById(-1);
    })).subscribe({
      next: blog => {
        this.blog.set(blog);
        this.loading.set(false);
        this.notFound.set(false);
        this.updateSeo(blog);
      },
      error: () => { this.loading.set(false); this.notFound.set(true); }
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

  private slugify(value: string): string {
    return value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  }
}
