import axios from "axios";

export class AnalyticsGatewayService {
  private readonly baseUrl =
    process.env.ANALYTICS_SERVICE_URL ?? "http://localhost:3008/api/v1";

  async createReport(body: any, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.post(`${this.baseUrl}/analytics/reports`, body, { headers });
    return res.data;
  }

  async getReports(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports`, { headers });
    return res.data;
  }

  async getReportById(id: number, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/${id}`, { headers });
    return res.data;
  }

  async getSummary(period: string, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/summary/${period}`, { headers });
    return res.data;
  }

  async getTrend(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/trend`, { headers });
    return res.data;
  }

  async getTop10(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/top10`, { headers });
    return res.data;
  }

  async getTop10Revenue(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/top10/revenue`, { headers });
    return res.data;
  }

  // PDF: mora binary
  async exportPdf(id: number, token?: string): Promise<{ buffer: Buffer; filename: string }> {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/reports/${id}/pdf`, {
      headers,
      responseType: "arraybuffer",
    });

    const filename = `report-${id}.pdf`;
    return { buffer: Buffer.from(res.data), filename };
  }

  // receipts
  async createReceipt(body: any, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.post(`${this.baseUrl}/analytics/receipts`, body, { headers });
    return res.data;
  }

  async getReceipts(token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/receipts`, { headers });
    return res.data;
  }

  async getReceiptById(id: number, token?: string) {
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await axios.get(`${this.baseUrl}/analytics/receipts/${id}`, { headers });
    return res.data;
  }
}
