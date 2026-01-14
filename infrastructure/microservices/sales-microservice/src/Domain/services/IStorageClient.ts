import { StorageClientResponse } from "../types/StorageClientResponse";
import { SendPackagesResponseDTO} from "../DTOs/SendPackagesResponseDTO";

export interface IStorageClient {
  sendPackages(brojAmbalaza: number, userRole: string): Promise<StorageClientResponse<SendPackagesResponseDTO>>;
}