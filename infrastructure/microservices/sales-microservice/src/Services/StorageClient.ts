import { StorageClientResponse } from "../Domain/types/StorageClientResponse";
import { IStorageClient } from "../Domain/services/IStorageClient";
import { SendPackagesResponseDTO } from "../Domain/DTOs/SendPackagesResponseDTO";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";

function hasMessage(obj: object): obj is { message: string } {
  return (
    "message" in obj &&
    typeof (obj as { message?: string }).message === "string"
  );
}

export class StorageClient implements IStorageClient {
  constructor(private readonly baseUrl: string) {}

  async sendPackages(
    brojAmbalaza: number,
    userRole: string,
    requestedPerfumeIds?: number[]
  ): Promise<StorageClientResponse<SendPackagesResponseDTO>> {
    const requestBody: {
      brojAmbalaza: number;
      requestedPerfumeIds?: number[];
    } = { brojAmbalaza };

    // Dodaj IDs traženih parfema ako su prosleđeni
    if (requestedPerfumeIds && requestedPerfumeIds.length > 0) {
      requestBody.requestedPerfumeIds = requestedPerfumeIds;
    }

    const res = await fetch(`${this.baseUrl}/storage/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": userRole,
      },
      body: JSON.stringify(requestBody),
    });

    let data: SendPackagesResponseDTO | object;

    try {
      data = (await res.json()) as SendPackagesResponseDTO;
    } catch {
      return {
        success: false,
        message: "Invalid response from storage service",
      };
    }

    if (!res.ok) {
      const message = hasMessage(data) ? data.message : "Storage service error";

      return {
        success: false,
        message,
      };
    }

    return {
      success: true,
      data: data as SendPackagesResponseDTO,
    };
  }

  async getPackagesByStatus(
    status: PackageStatus
  ): Promise<StorageClientResponse<PackageDTO[]>> {
    const res = await fetch(`${this.baseUrl}/packages/status/${status}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    let data: PackageDTO[] | object;

    try {
      data = (await res.json()) as PackageDTO[];
    } catch {
      return {
        success: false,
        message: "Invalid response from storage service",
      };
    }

    if (!res.ok) {
      const message = hasMessage(data) ? data.message : "Storage service error";
      return { success: false, message };
    }

    return { success: true, data: data as PackageDTO[] };
  }
}