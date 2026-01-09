import { CreatePackageDTO } from "../../Domain/DTOs/CreatePackageDTO";
import { UpdatePackageDTO } from "../../Domain/DTOs/UpdatePackageDTO";
import { PackageStatus } from "../../Domain/enums/PackageStatus";

export function validateCreatePackage(
    data: CreatePackageDTO
): { success: boolean; message?: string } {
    if (!data) {
        return { success: false, message: "Request body is missing" };
    }
    if (!data.naziv?.trim()) {
        return { success: false, message: "Naziv ambalaže je obavezan" };
    }
    if (data.naziv.length > 200) {
        return { success: false, message: "Naziv ambalaže je predugačak (max 200 karaktera)" };
    }
    if (!data.adresaPosiljaoca?.trim()) {
        return { success: false, message: "Adresa pošiljaoca je obavezna" };
    }
    if (data.adresaPosiljaoca.length > 300) {
        return { success: false, message: "Adresa pošiljaoca je predugačka (max 300 karaktera)" };
    }
    if (!data.skladisteId || data.skladisteId <= 0) {
        return { success: false, message: "ID skladišta mora biti pozitivan broj" };
    }
    if (!data.parfemiIds?.trim()) {
        return { success: false, message: "Lista ID-eva parfema je obavezna" };
    }

    // Validacija JSON formata za parfemiIds
    try {
        const parsed = JSON.parse(data.parfemiIds);
        if (!Array.isArray(parsed)) {
            return { success: false, message: "parfemiIds mora biti JSON niz" };
        }
    } catch {
        return { success: false, message: "parfemiIds mora biti validan JSON format" };
    }

    if (data.status && !Object.values(PackageStatus).includes(data.status)) {
        return { success: false, message: "Nevažeći status ambalaže" };
    }

    return { success: true };
}

export function validateUpdatePackage(
    data: UpdatePackageDTO
): { success: boolean; message?: string } {
    if (!data || Object.keys(data).length === 0) {
        return { success: false, message: "Barem jedno polje mora biti prosleđeno za ažuriranje" };
    }
    if (data.naziv !== undefined) {
        if (!data.naziv.trim()) {
            return { success: false, message: "Naziv ambalaže ne može biti prazan" };
        }
        if (data.naziv.length > 200) {
            return { success: false, message: "Naziv ambalaže je predugačak (max 200 karaktera)" };
        }
    }
    if (data.adresaPosiljaoca !== undefined) {
        if (!data.adresaPosiljaoca.trim()) {
            return { success: false, message: "Adresa pošiljaoca ne može biti prazna" };
        }
        if (data.adresaPosiljaoca.length > 300) {
            return { success: false, message: "Adresa pošiljaoca je predugačka (max 300 karaktera)" };
        }
    }
    if (data.skladisteId !== undefined && data.skladisteId <= 0) {
        return { success: false, message: "ID skladišta mora biti pozitivan broj" };
    }
    if (data.parfemiIds !== undefined) {
        try {
            const parsed = JSON.parse(data.parfemiIds);
            if (!Array.isArray(parsed)) {
                return { success: false, message: "parfemiIds mora biti JSON niz" };
            }
        } catch {
            return { success: false, message: "parfemiIds mora biti validan JSON format" };
        }
    }
    if (data.status && !Object.values(PackageStatus).includes(data.status)) {
        return { success: false, message: "Nevažeći status ambalaže" };
    }

    return { success: true };
}