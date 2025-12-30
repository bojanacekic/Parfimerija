import axios from "axios";

export class ProcessingGatewayService {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = (process.env.PROCESSING_SERVICE_API ?? "") + "/processing";

    if (!process.env.PROCESSING_SERVICE_API) {
      throw new Error("PROCESSING_SERVICE_API not defined");
    }
  }

  processPerfume(data: any, token?: string) {
    return axios
      .post(`${this.baseUrl}/process`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      .then((r) => r.data);
  }
}
