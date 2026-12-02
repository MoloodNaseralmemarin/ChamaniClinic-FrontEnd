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
}
