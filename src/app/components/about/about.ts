import { Component } from '@angular/core';
import { ImageFormat, imageSrcset } from '../../utils/responsive-image';

/**
 * About artwork. The responsive variants live in
 * `public/images/optimized/about/` and are generated from `/images/img.jpg`
 * by `tools/generate-responsive-images.py`; the manifest is keyed by that
 * source path, so it is what `srcset()` looks up.
 */
const ABOUT_IMAGE_SOURCE = '/images/img.jpg';
const ABOUT_IMAGE = '/images/optimized/about/about-1500.webp';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class About {
  readonly aboutImage = ABOUT_IMAGE;

  srcset(format: ImageFormat): string {
    return imageSrcset(ABOUT_IMAGE_SOURCE, format);
  }
}
