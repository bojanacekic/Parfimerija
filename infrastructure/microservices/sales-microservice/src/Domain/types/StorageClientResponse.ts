export type StorageClientResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};