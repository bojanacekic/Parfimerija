import { PerfumeDTO } from "../../models/sales/PerfumeDTO";
import { CheckoutRequestDTO } from "../../models/sales/CheckoutRequestDTO";

export interface ISalesAPI {
  getCatalog(token: string): Promise<PerfumeDTO[]>;
  checkout(token: string, data: CheckoutRequestDTO): Promise<any>;
}
