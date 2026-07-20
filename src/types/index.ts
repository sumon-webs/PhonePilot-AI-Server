import { ObjectId } from "mongodb";

export interface TMobile {
  _id?: ObjectId;
  title: string;
  shortDescription: string;
  description: string;
  price: number;
  brand: string;
  releaseDate: string;
  images: string[];
  rating?: number;
  userId?: string;
  createdAt?: Date;
}

export interface PaginationParams {
  page?: string;
  limit?: string;
  search?: string;
  minPrice?: string;
  maxPrice?: string;
}

export interface PaginationResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: PaginationResponse;
}
