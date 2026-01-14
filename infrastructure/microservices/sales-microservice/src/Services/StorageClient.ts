import { StorageClientResponse } from "../Domain/types/StorageClientResponse";
import { IStorageClient } from "../Domain/services/IStorageClient";
import { SendPackagesResponseDTO } from "../Domain/DTOs/SendPackagesResponseDTO";

export class StorageClient implements IStorageClient {
  constructor(private readonly baseUrl: string) {}

  async sendPackages(
    brojAmbalaza: number,
    userRole: string
  ): Promise<StorageClientResponse<SendPackagesResponseDTO>> {
    const res = await fetch(`${this.baseUrl}/storage/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": userRole,
      },
      body: JSON.stringify({ brojAmbalaza }),
    });

    let data: SendPackagesResponseDTO | null = null;

    try {
      data = await res.json() as SendPackagesResponseDTO; 
    } catch {
      return {
        success: false,
        message: "Invalid response from storage service",
      };
    }

    if (!res.ok) {
      const message = 
        typeof (data as any)?.message === "string" 
          ? (data as any).message 
          : "Storage service error";

      return {
        success: false,
        message,
      };
    }

    return {
      success: true,
      data, 
    };
  }
}