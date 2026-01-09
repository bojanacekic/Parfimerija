type StorageErrorResponse = { message?: string };

export class StorageClient {
  constructor(private readonly baseUrl: string) {}

  async sendPackages(brojAmbalaza: number, userRole: string): Promise<any> {
    const res = await fetch(`${this.baseUrl}/storage/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": userRole
      },
      body: JSON.stringify({ brojAmbalaza })
    });

    const data: any = await res.json();

    if (!res.ok) {
      const err = data as StorageErrorResponse;
      throw new Error((data as any)?.message || "Storage service error");
    }

    return data;
  }
}
