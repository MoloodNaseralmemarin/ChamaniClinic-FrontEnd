import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { BlogData } from '../../services/blog-data';

interface ClinicBlog {
  title: string;
  imageUrl?: string;
  createdDate?: string;
  shortDescription: string;
}

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './blogs.html',
  styleUrl: './blogs.scss',
})
export class Blogs implements OnInit {
  readonly blogs = signal<ClinicBlog[]>([]);
  readonly loading = signal(true);
  readonly hasError = signal(false);

  constructor(private readonly blogData: BlogData) {}

  ngOnInit(): void {
    this.blogData.getServices().subscribe({
      next: (data: ClinicBlog[] | null) => {
        this.blogs.set(Array.isArray(data) ? data.filter(item => item?.title) : []);
        this.loading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.loading.set(false);
      },
    });
  }

  imageUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    const normalized = path.replace(/^\/+/, '');
    return normalized.startsWith('images/') ? '/' + normalized : '/images/' + normalized;
  }
}
