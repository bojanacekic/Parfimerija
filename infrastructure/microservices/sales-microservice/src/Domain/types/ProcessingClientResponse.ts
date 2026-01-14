export interface ProcessingClientResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}