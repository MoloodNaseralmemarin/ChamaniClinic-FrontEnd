export interface BlogDto {
  id: number;
  createdDate: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
}

export interface CertificateDto {
  imageUrl: string;
  title: string;
}

export interface ServiceDto {
  title: string;
  description: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
