import { PerfumeDTO } from "../../models/sales/PerfumeDTO";
import { CheckoutRequestDTO } from "../../models/sales/CheckoutRequestDTO";
import { CheckoutResponseDTO } from "../../models/sales/CheckoutResponseDTO";

export interface ISalesAPI {
  getCatalog(token: string): Promise<PerfumeDTO[]>;
  checkout(token: string, data: CheckoutRequestDTO): Promise<CheckoutResponseDTO>;
}