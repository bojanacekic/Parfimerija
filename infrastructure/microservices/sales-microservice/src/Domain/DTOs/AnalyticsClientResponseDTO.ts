export interface AnalyticsClientResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}