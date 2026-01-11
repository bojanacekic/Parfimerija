import { PackageStatus } from "../../enums/PackageStatus";


export interface CreatePackageDTO {
    naziv: string;
    adresaPosiljaoca: string;
    skladisteId: number;
    parfemiIds: string; // JSON format: "[1,2,3]"
    status?: PackageStatus;
}