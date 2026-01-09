import { StorageClientResponse } from "../Domain/types/StorageClientResponse";

export class StorageClient {
  constructor(private readonly baseUrl: string) {}

  async sendPackages(
    brojAmbalaza: number,
    userRole: string
  ): Promise<StorageClientResponse<any>> {
    const res = await fetch(`${this.baseUrl}/storage/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": userRole
      },
      body: JSON.stringify({ brojAmbalaza })
    });

    let data: any = null;

    try {
      data = await res.json();
    } catch {
      return {
        success: false,
        message: "Invalid response from storage service"
      };
    }

    if (!res.ok) {
      return {
        success: false,
        message: data?.message || "Storage service error"
      };
    }

    return {
      success: true,
      data
    };
  }
}