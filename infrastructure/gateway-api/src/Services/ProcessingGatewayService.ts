import axios from "axios";

export class ProcessingGatewayService {
  private readonly baseUrl = (process.env.PROCESSING_SERVICE_API ?? "") + "/processing";

  async start(data: any, token?: string) {
    const res = await axios.post(`${this.baseUrl}/start`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return res.data;
  }

  async getBatches(token?: string) {
    const res = await axios.get(`${this.baseUrl}/batches`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return res.data;
  }
}
