export interface BlogDto {
  id: number;
  createdDate: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
}

export interface ImageGalleryDto {
  id: number;
  imageUrl: string;
  title: string;
}

export interface SiteSettingsDto {
  clinicName: string;
  phoneNumber: string;
  address: string;
  instagramUrl: string;
  receptionSchedule: string;
  logoUrl: string;
  footerImageUrl: string;
  footerImageWebpUrl: string;
  attributionText: string;
  heroDesktopImageUrl: string;
  heroMobileImageUrl: string;
  doctorDesktopImageUrl: string;
  doctorMobileImageUrl: string;
}

export interface ServiceDto {
  id: number;
  title: string;
  description: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
}
