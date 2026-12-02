import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CertificateData } from '../../services/certificate-data';
import { environment } from '../../../environments/environment';
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';

declare const bootstrap: any;

@Component({
  selector: 'app-certificate',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './certificate.html',
  styleUrls: ['./certificate.scss'],
})
export class Certificate implements OnInit, AfterViewInit, OnDestroy {
  readonly images = signal<string[]>([]);
  readonly currentImage = signal('');
  private modal: any;
  private swiper?: Swiper;

  constructor(
    private readonly certificateData: CertificateData,
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) {}

  ngOnInit(): void {
    this.certificateData.getAll().subscribe({
      next: data => {
        this.images.set(Array.isArray(data) ? data.map(item => item?.imageUrl).filter(Boolean) : []);
        this.initSwiper();
      },
      error: err => console.error('خطا در دریافت گواهی‌نامه‌ها:', err)
    });
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const modalEl = document.getElementById('imageModal');
      if (modalEl) this.modal = new bootstrap.Modal(modalEl);
    }
  }

  /**
   * API may return either an absolute image URL or a path relative to the
   * backend host. Resolve relative paths against the API host, not /api.
   */
  imageUrl(imagePath: string | null | undefined): string {
    if (typeof imagePath !== 'string' || !imagePath.trim()) return '';

    try {
      const apiOrigin = new URL(environment.apiBaseUrl).origin;
      const resolved = new URL(imagePath.trim().replace(/\\/g, '/'), `${apiOrigin}/`);

      // Only allow web URLs for remote images.
      return resolved.protocol === 'http:' || resolved.protocol === 'https:'
        ? resolved.toString()
        : '';
    } catch {
      return '';
    }
  }

  private initSwiper(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.swiper) this.swiper.destroy(true, true);

    setTimeout(() => {
      this.swiper = new Swiper('.mySwiper', {
        modules: [Navigation, Pagination, Autoplay],
        slidesPerView: 4,
        spaceBetween: 10,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        autoplay: {
          delay: 3000,
          disableOnInteraction: false
        },
        breakpoints: {
          0: { slidesPerView: 1, spaceBetween: 5 },
          768: { slidesPerView: 3, spaceBetween: 10 },
          1200: { slidesPerView: 3, spaceBetween: 10 }
        }
      });
    }, 0);
  }

  openModal(index: number): void {
    this.currentImage.set(this.images()[index]);
    this.modal?.show();
  }

  ngOnDestroy(): void {
    this.swiper?.destroy();
  }
}
