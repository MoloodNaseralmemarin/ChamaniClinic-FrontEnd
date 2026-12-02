import { Component } from '@angular/core';
import { About } from '../../components/about/about';
import { Banner } from '../../components/banner/banner';
import { Blogs } from '../../components/blogs/blogs';
import { ImageGallery } from '../../components/image-gallery/image-gallery';
import { OurServices } from '../../components/our-services/our-services';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [Banner, OurServices, About, ImageGallery, Blogs],
  templateUrl: './home.html'
})
export class HomePage {}
