import { SendPackagesRequestDTO } from "../../Domain/DTOs/SendPackagesRequestDTO";

export function validateSendPackages(
    data: SendPackagesRequestDTO
): { success: boolean; message?: string } {
    if (!data) {
        return { success: false, message: "Request body is missing" };
    }
    if (!data.brojAmbalaza || data.brojAmbalaza <= 0) {
        return { success: false, message: "Broj ambalažа mora biti pozitivan broj" };
    }
    if (!Number.isInteger(data.brojAmbalaza)) {
        return { success: false, message: "Broj ambalažа mora biti ceo broj" };
    }

    return { success: true };
}