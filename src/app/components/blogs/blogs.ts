import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogDto } from '../../models/api.models';
import { BlogData } from '../../services/blog-data';
import { BlogCard } from '../blog-card/blog-card';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule, RouterLink, BlogCard],
  templateUrl: './blogs.html',
  styleUrl: './blogs.scss',
})
export class Blogs implements OnInit {
  readonly blogs = signal<BlogDto[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly blogData: BlogData) {}

  ngOnInit(): void {
    this.loading.set(true);
    this.blogData.getPaged(1, 3).subscribe({
      next: result => { this.blogs.set(result.items ?? []); this.loading.set(false); },
      error: error => {
        console.error('خطا در دریافت مطالب:', error);
        this.errorMessage.set('دریافت مطالب در حال حاضر امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.');
        this.loading.set(false);
      }
    });
  }
}
