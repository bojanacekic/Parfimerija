import { PackageStatus } from "../../enums/PackageStatus";

export interface UpdatePackageDTO {
    naziv?: string;
    adresaPosiljaoca?: string;
    skladisteId?: number;
    parfemiIds?: string;
    status?: PackageStatus;
}