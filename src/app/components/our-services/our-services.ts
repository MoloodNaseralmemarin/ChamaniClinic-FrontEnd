import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ServiceData } from '../../services/service-data';

interface ClinicService {
  title: string;
  description: string;
}

@Component({
  selector: 'app-our-services',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './our-services.html',
  styleUrl: './our-services.scss',
})
export class OurServices implements OnInit {
  readonly services = signal<ClinicService[]>([]);
  readonly loading = signal(true);
  readonly hasError = signal(false);

  constructor(private readonly serviceData: ServiceData) {}

  ngOnInit(): void {
    this.serviceData.getServices().subscribe({
      next: (data: ClinicService[] | null) => {
        this.services.set(Array.isArray(data) ? data.filter(item => item?.title && item?.description) : []);
        this.loading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.loading.set(false);
      },
    });
  }
}
