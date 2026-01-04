import { IProcessingAPI, StartProcessingDTO } from "./IProcessingAPI";

export class ProcessingAPI implements IProcessingAPI {
  private readonly baseUrl =
    import.meta.env.VITE_GATEWAY_URL + "/processing";

  private authHeaders(): Record<string, string> {
    const token = localStorage.getItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async startProcessing(data: StartProcessingDTO) {
    const res = await fetch(`${this.baseUrl}/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.authHeaders(),
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    return res.json();
  }

  async getProcessingBatches() {
    const res = await fetch(`${this.baseUrl}/batches`, {
      headers: this.authHeaders(),
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    return res.json();
  }
}
