import { StorageClientResponse } from "../Domain/types/StorageClientResponse";

export class StorageClient {
  constructor(private readonly baseUrl: string) {}

  async sendPackages(
    brojAmbalaza: number,
    userRole: string
  ): Promise<StorageClientResponse<unknown>> {
    const res = await fetch(`${this.baseUrl}/storage/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": userRole,
      },
      body: JSON.stringify({ brojAmbalaza }),
    });

    let data: unknown = null;

    try {
      data = await res.json();
    } catch {
      return {
        success: false,
        message: "Invalid response from storage service",
      };
    }

    if (!res.ok) {
      const message =
        typeof (data as { message?: string })?.message === "string"
          ? (data as { message?: string }).message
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