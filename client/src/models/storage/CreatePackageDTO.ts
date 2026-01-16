import { PackageStatus } from "../../enums/PackageStatus";


export interface CreatePackageDTO {
    naziv: string;
    adresaPosiljaoca: string;
    skladisteId: number;
    parfemiIds: string; 
    status?: PackageStatus;
}