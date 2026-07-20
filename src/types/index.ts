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

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  history: ChatMessage[];
}

export interface ChatResponse {
  response: string;
}

export interface AIComparisonRequest {
  phone1Id: string;
  phone2Id: string;
}

export interface AIComparisonResponse {
  winner: string;
  overallWinner: string;
  comparison: {
    Design: string;
    Display: string;
    Performance: string;
    Gaming: string;
    Camera: string;
    Battery: string;
    Charging: string;
    Software: string;
    ValueForMoney: string;
  };
  pros: string[];
  cons: string[];
  summary: string;
  recommendedFor: string;
}
