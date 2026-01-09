export type StorageClientResponse<T = any> = {
  success: boolean;
  data?: T;
  message?: string;
};