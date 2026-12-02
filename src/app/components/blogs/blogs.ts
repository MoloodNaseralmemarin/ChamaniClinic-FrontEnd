import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { BlogDto } from '../../models/api.models';
import { BlogData } from '../../services/blog-data';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './blogs.html',
  styleUrl: './blogs.scss',
})
export class Blogs implements OnInit {
  readonly blogs = signal<BlogDto[]>([]);
  readonly page = signal(1);
  readonly pageSize = 6;
  readonly totalPages = signal(0);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly blogData: BlogData) {}

  ngOnInit(): void {
    this.loadPage(1);
  }

  loadPage(page: number): void {
    if (page < 1 || (this.totalPages() > 0 && page > this.totalPages())) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.blogData.getPaged(page, this.pageSize).subscribe({
      next: result => {
        this.blogs.set(result.items ?? []);
        this.page.set(result.page);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: error => {
        console.error('خطا در دریافت مطالب:', error);
        this.errorMessage.set('دریافت مطالب در حال حاضر امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.');
        this.loading.set(false);
      }
    });
  }

  previousPage(): void {
    this.loadPage(this.page() - 1);
  }

  nextPage(): void {
    this.loadPage(this.page() + 1);
  }

  trackById(_index: number, blog: BlogDto): number {
    return blog.id;
  }
}
