import axios from "axios";

export class SalesGatewayService {
  private readonly baseUrl =
    process.env.SALES_SERVICE_URL ?? "http://localhost:3007/api/v1";

  async getCatalog(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/sales/catalog`, { headers });
    return res.data;
  }

  async checkout(body: any, token?: string, userRole?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (userRole) headers["x-user-role"] = userRole;

    const res = await axios.post(`${this.baseUrl}/sales/checkout`, body, {
      headers,
    });
    return res.data;
  }

  async health() {
    const res = await axios.get(`${this.baseUrl}/sales/health`);
    return res.data;
  }
}
