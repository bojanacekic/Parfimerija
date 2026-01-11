import axios from "axios";

export class PerformanceGatewayService {
  private readonly baseUrl =
    process.env.PERFORMANCE_SERVICE_API ?? "http://localhost:3009/api/v1";

  // SIMULACIJA
  async simulate(body: any, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.post(`${this.baseUrl}/performance/simulate`, body, { headers });
    return res.data;
  }

  // REPORTS
  async createReport(body: any, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.post(`${this.baseUrl}/performance/reports`, body, { headers });
    return res.data;
  }

  async getReports(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/performance/reports`, { headers });
    return res.data;
  }

  async getReportById(id: number, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/performance/reports/${id}`, { headers });
    return res.data;
  }

  // PDF: mora binary
  async exportPdf(id: number, token?: string): Promise<{ buffer: Buffer; filename: string }> {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/performance/reports/${id}/pdf`, {
      headers,
      responseType: "arraybuffer",
    });

    const filename = `performance-report-${id}.pdf`;
    return { buffer: Buffer.from(res.data), filename };
  }

  async health() {
    // microservice ima /health bez /api/v1
    const host = this.baseUrl.replace(/\/api\/v1\/?$/, "");
    const res = await axios.get(`${host}/health`);
    return res.data;
  }
}
