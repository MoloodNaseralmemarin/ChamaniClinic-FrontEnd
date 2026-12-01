import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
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
    private readonly http: HttpClient,
    @Inject(PLATFORM_ID) private readonly platformId: object,
  ) {}

  ngOnInit(): void {
    this.http.get<any[]>('https://dr-vahidchamani.ir/api/Certificates').subscribe({
      next: data => {
        this.images.set(Array.isArray(data) ? data.map(item => item?.imageUrl).filter(Boolean) : []);
        this.initSwiper();
      },
      error: () => this.images.set([]),
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const modalElement = document.getElementById('imageModal');
    if (modalElement && typeof bootstrap !== 'undefined') {
      this.modal = new bootstrap.Modal(modalElement);
    }
  }

  imageUrl(path: string): string {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    const normalized = path.replace(/^\/+/, '');
    return normalized.startsWith('images/') ? '/' + normalized : '/images/' + normalized;
  }

  private initSwiper(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.swiper) this.swiper.destroy(true, true);

    setTimeout(() => {
      const element = document.querySelector('.mySwiper');
      if (!element) return;
      this.swiper = new Swiper(element as HTMLElement, {
        modules: [Navigation, Pagination, Autoplay],
        slidesPerView: 1,
        spaceBetween: 12,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
        },
        autoplay: {
          delay: 4500,
          disableOnInteraction: true,
        },
        breakpoints: {
          576: { slidesPerView: 2, spaceBetween: 16 },
          768: { slidesPerView: 3, spaceBetween: 18 },
          1200: { slidesPerView: 3, spaceBetween: 20 },
        },
      });
    });
  }

  openModal(index: number): void {
    const image = this.images()[index];
    if (!image) return;
    this.currentImage.set(image);
    this.modal?.show();
  }

  ngOnDestroy(): void {
    this.swiper?.destroy(true, true);
    this.modal?.dispose();
  }
}
