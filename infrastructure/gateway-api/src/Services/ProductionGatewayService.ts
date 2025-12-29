import axios from "axios";

export class ProductionGatewayService {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = (process.env.PRODUCTION_SERVICE_API ?? "") + "/production";
    if (!process.env.PRODUCTION_SERVICE_API) throw new Error("PRODUCTION_SERVICE_API not defined");
  }

  getAllPlants(token?: string) {
    return axios.get(`${this.baseUrl}/plants`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.data);
  }

  plant(data: any, token?: string) {
    return axios.post(`${this.baseUrl}/plant`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.data);
  }

  adjust(data: any, token?: string) {
    return axios.post(`${this.baseUrl}/adjust`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.data);
  }

  harvest(data: any, token?: string) {
    return axios.post(`${this.baseUrl}/harvest`, data, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.data);
  }
}
