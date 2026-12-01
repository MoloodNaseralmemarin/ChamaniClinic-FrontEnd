import { Component } from '@angular/core';
import { About } from './components/about/about';
import { Banner } from './components/banner/banner';
import { Blogs } from './components/blogs/blogs';
import { Certificate } from './components/certificate/certificate';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';
import { OurServices } from './components/our-services/our-services';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Header, Banner, OurServices, About, Certificate, Blogs, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
