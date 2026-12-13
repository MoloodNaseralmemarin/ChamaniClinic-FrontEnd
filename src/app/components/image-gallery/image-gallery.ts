import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { ImageGalleryData } from '../../services/image-gallery-data';
import { environment } from '../../../environments/environment';
import { imageSrcset } from '../../utils/responsive-image';
import Swiper from 'swiper';
import { A11y, Autoplay, Keyboard, Navigation, Pagination } from 'swiper/modules';

declare const bootstrap: any;

@Component({
  selector: 'app-image-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-gallery.html',
  styleUrl: './image-gallery.scss',
})
export class ImageGallery implements OnInit, AfterViewInit, OnDestroy {
  readonly images = signal<{ url: string; title: string }[]>([]);
  readonly currentImage = signal('');
  readonly currentTitle = signal('');
  private modal: any;
  private swiper?: Swiper;

  constructor(
    private readonly galleryData: ImageGalleryData,
    @Inject(PLATFORM_ID) private readonly platformId: Object
  ) {}

  ngOnInit(): void {
    this.galleryData.getAll().subscribe({
      next: items => {
        this.images.set(Array.isArray(items)
          ? items.filter(item => item?.imageUrl).map(item => ({ url: item.imageUrl, title: item.title || 'گالری تصاویر کلینیک' }))
          : []);
        this.initSwiper();
      },
      error: error => console.error('خطا در دریافت تصاویر گالری:', error)
    });
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const modalEl = document.getElementById('galleryImageModal');
      if (modalEl && typeof bootstrap !== 'undefined') this.modal = new bootstrap.Modal(modalEl);
    }
  }

  imageUrl(path: string | null | undefined): string {
    if (typeof path !== 'string' || !path.trim()) return '';
    try {
      const origin = new URL(environment.apiBaseUrl).origin;
      const resolved = new URL(path.trim().replace(/\\/g, '/'), `${origin}/`);
      return resolved.protocol === 'http:' || resolved.protocol === 'https:' ? resolved.toString() : '';
    } catch { return ''; }
  }

  srcset(path: string | null | undefined): string {
    return imageSrcset(path, 'webp');
  }

  private initSwiper(): void {
    if (!isPlatformBrowser(this.platformId) || !this.images().length) return;
    if (this.swiper) this.swiper.destroy(true, true);
    setTimeout(() => {
      this.swiper = new Swiper('.imageGallerySwiper', {
        modules: [Navigation, Pagination, Autoplay, A11y, Keyboard],
        slidesPerView: 3,
        spaceBetween: 16,
        navigation: { nextEl: '.gallery-next', prevEl: '.gallery-prev' },
        pagination: {
          el: '.gallery-pagination',
          clickable: true,
          renderBullet: (index, className) =>
            `<button type="button" class="${className}" aria-label="تصویر ${index + 1}"></button>`
        },
        a11y: {
          prevSlideMessage: 'تصویر قبلی',
          nextSlideMessage: 'تصویر بعدی',
          paginationBulletMessage: 'رفتن به تصویر {{index}}'
        },
        keyboard: { enabled: true, onlyInViewport: true },
        autoplay: { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true },
        breakpoints: {
          0: { slidesPerView: 1, spaceBetween: 8 },
          576: { slidesPerView: 2, spaceBetween: 12 },
          992: { slidesPerView: 3, spaceBetween: 16 }
        }
      });
    }, 0);
  }

  openModal(index: number): void {
    const item = this.images()[index];
    if (!item) return;
    this.currentImage.set(item.url);
    this.currentTitle.set(item.title);
    this.modal?.show();
  }

  ngOnDestroy(): void {
    this.swiper?.destroy();
  }
}
