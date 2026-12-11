import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServiceDto } from '../../models/api.models';
import { ServiceData } from '../../services/service-data';

@Component({
  selector: 'app-our-services',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './our-services.html',
  styleUrl: './our-services.scss',
})
export class OurServices implements OnInit {
  readonly services = signal<ServiceDto[]>([]);
  readonly loading = signal(true);
  readonly hasError = signal(false);

  constructor(private readonly serviceData: ServiceData) {}

  ngOnInit(): void {
    this.serviceData.getServices().subscribe({
      next: data => {
        this.services.set(Array.isArray(data) ? data.filter(item => item?.id && item?.title) : []);
        this.loading.set(false);
      },
      error: () => { this.hasError.set(true); this.loading.set(false); }
    });
  }

  slugify(value: string): string {
    return value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  }

  iconFor(title: string): string {
    const value = (title ?? '').toLowerCase();
    if (/نوزاد|کودک|اطفال/.test(value)) return 'fa-baby';
    if (/کفش|کفی|کف پا|پاشنه/.test(value)) return 'fa-shoe-prints';
    if (/پروتز/.test(value)) return 'fa-hand-holding-medical';
    if (/ستون|فقرات|کمر|گردن/.test(value)) return 'fa-bone';
    if (/دست|مچ|انگشت|آرنج|فوقانی/.test(value)) return 'fa-hand';
    if (/ویلچر|صندلی چرخدار/.test(value)) return 'fa-wheelchair-move';
    if (/عصا|واکر|کمک حرکتی/.test(value)) return 'fa-person-cane';
    if (/جوراب|پوشش/.test(value)) return 'fa-socks';
    if (/زانو|پا|تحتانی|راه/.test(value)) return 'fa-person-walking';
    return 'fa-stethoscope';
  }
}
