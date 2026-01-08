import { PackageStatus } from "../../enums/PackageStatus";

export interface PackageDTO {
    id: number;
    naziv: string;
    adresaPosiljaoca: string;
    skladisteId: number;
    parfemiIds: string;
    status: PackageStatus;
}