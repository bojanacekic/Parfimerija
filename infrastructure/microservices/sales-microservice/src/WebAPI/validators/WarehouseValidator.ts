import { CreateWarehouseDTO } from "../../Domain/DTOs/CreateWarehouseDTO";
import { UpdateWarehouseDTO } from "../../Domain/DTOs/UpdateWarehouseDTO";

export function validateCreateWarehouse(
    data: CreateWarehouseDTO
): { success: boolean; message?: string } {
    if (!data) {
        return { success: false, message: "Request body is missing" };
    }
    if (!data.naziv?.trim()) {
        return { success: false, message: "Naziv skladišta je obavezan" };
    }
    if (data.naziv.length > 200) {
        return { success: false, message: "Naziv skladišta je predugačak (max 200 karaktera)" };
    }
    if (!data.lokacija?.trim()) {
        return { success: false, message: "Lokacija skladišta je obavezna" };
    }
    if (data.lokacija.length > 300) {
        return { success: false, message: "Lokacija skladišta je predugačka (max 300 karaktera)" };
    }
    if (!data.maksimalanBrojAmbalaza || data.maksimalanBrojAmbalaza <= 0) {
        return { success: false, message: "Maksimalan broj ambalažа mora biti pozitivan broj" };
    }

    return { success: true };
}

export function validateUpdateWarehouse(
    data: UpdateWarehouseDTO
): { success: boolean; message?: string } {
    if (!data || Object.keys(data).length === 0) {
        return { success: false, message: "Barem jedno polje mora biti prosleđeno za ažuriranje" };
    }
    if (data.naziv !== undefined) {
        if (!data.naziv.trim()) {
            return { success: false, message: "Naziv skladišta ne može biti prazan" };
        }
        if (data.naziv.length > 200) {
            return { success: false, message: "Naziv skladišta je predugačak (max 200 karaktera)" };
        }
    }
    if (data.lokacija !== undefined) {
        if (!data.lokacija.trim()) {
            return { success: false, message: "Lokacija skladišta ne može biti prazna" };
        }
        if (data.lokacija.length > 300) {
            return { success: false, message: "Lokacija skladišta je predugačka (max 300 karaktera)" };
        }
    }
    if (data.maksimalanBrojAmbalaza !== undefined && data.maksimalanBrojAmbalaza <= 0) {
        return { success: false, message: "Maksimalan broj ambalažа mora biti pozitivan broj" };
    }

    return { success: true };
}