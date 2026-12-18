import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogCard } from '../../components/blog-card/blog-card';
import { BlogDto } from '../../models/api.models';
import { PersianDigitsPipe } from '../../pipes/persian-digits.pipe';
import { BlogData } from '../../services/blog-data';

const PAGE_SIZE = 6;

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, BlogCard, PersianDigitsPipe],
  templateUrl: './blog-list.html',
  styleUrl: './blog-list.scss',
})
export class BlogList implements OnInit {
  readonly blogs = signal<BlogDto[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly page = signal(1);
  readonly totalPages = signal(0);
  readonly hasPreviousPage = signal(false);
  readonly hasNextPage = signal(false);
  readonly pageNumbers = signal<number[]>([]);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly blogData = inject(BlogData);
  private readonly platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const requested = Number(params.get('page'));
      this.load(Number.isInteger(requested) && requested > 0 ? requested : 1);
    });
  }

  goTo(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.page()) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: page === 1 ? {} : { page },
    });
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private load(page: number): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.blogData.getPaged(page, PAGE_SIZE).subscribe({
      next: result => {
        this.blogs.set(result.items ?? []);
        this.page.set(result.page ?? page);
        this.totalPages.set(result.totalPages ?? 0);
        this.hasPreviousPage.set(result.hasPreviousPage ?? (result.page ?? page) > 1);
        this.hasNextPage.set(result.hasNextPage ?? (result.page ?? page) < (result.totalPages ?? 0));
        this.pageNumbers.set(this.buildPageNumbers(this.page(), this.totalPages()));
        this.loading.set(false);
      },
      error: error => {
        console.error('خطا در دریافت مطالب:', error);
        this.errorMessage.set('دریافت مطالب در حال حاضر امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.');
        this.loading.set(false);
      }
    });
  }

  private buildPageNumbers(current: number, total: number): number[] {
    if (total <= 5) {
      return Array.from({ length: total }, (_, index) => index + 1);
    }
    const start = Math.max(1, Math.min(current - 2, total - 4));
    return Array.from({ length: 5 }, (_, index) => start + index);
  }
}
