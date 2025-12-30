import axios from "axios";
import { IProcessingAPI } from "./IProcessingAPI";

export default class ProcessingAPI implements IProcessingAPI {
  async processPerfume(
    perfumeType: string,
    quantity: number,
    volumeMl: number
  ) {
    const response = await axios.post(
      "http://localhost:3002/api/v1/processing/process",
      {
        perfumeType,
        quantity,
        volumeMl
      }
    );

    return response.data;
  }
}
