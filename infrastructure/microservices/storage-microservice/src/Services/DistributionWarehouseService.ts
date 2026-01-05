import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IStorageService } from "../Domain/services/IStorageService";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { AuditHelper } from "../Domain/helpers/AuditHelper";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class DistributionWarehouseService implements IStorageService {
    private auditHelper: AuditHelper;
    private readonly packagesPerShipment = 3;
    private readonly timePerPackage = 0.5; // sekunde

    constructor(private readonly packageRepo: Repository<Package>) {
        this.auditHelper = new AuditHelper();
    }

    async sendPackages(brojAmbalaza: number): Promise<PackageDTO[]> {
        const sentPackages: PackageDTO[] = [];
        
        try {
            for (let i = 0; i < brojAmbalaza; i++) {
                // Uzmi prvu dostupnu ambalažu (spakovan status)
                const availablePackage = await this.packageRepo.findOne({
                    where: { status: PackageStatus.SPAKOVAN },
                    relations: ["warehouse"]
                });

                if (!availablePackage) {
                    await this.auditHelper.log(
                        AuditLogType.WARNING,
                        `Distribucioni centar: Nema dostupnih ambalaža za slanje. Poslato ${sentPackages.length}/${brojAmbalaza}`
                    );
                    break;
                }

                // Simulacija vremena nabavke
                await this.delay(this.timePerPackage);

                // Označi kao poslatu
                availablePackage.status = PackageStatus.POSLAT;
                const sent = await this.packageRepo.save(availablePackage);
                sentPackages.push(sent);

                await this.auditHelper.log(
                    AuditLogType.INFO,
                    `Distribucioni centar: Poslata ambalaža ${sent.naziv} (ID: ${sent.id})`
                );
            }

            await this.auditHelper.log(
                AuditLogType.INFO,
                `Distribucioni centar: Uspešno poslato ${sentPackages.length} ambalaža`
            );

            return sentPackages;
        } catch (error) {
            await this.auditHelper.log(
                AuditLogType.ERROR,
                `Distribucioni centar: Greška pri slanju ambalažа - ${(error as Error).message}`
            );
            throw error;
        }
    }

    getPackagesPerShipment(): number {
        return this.packagesPerShipment;
    }

    getTimePerPackage(): number {
        return this.timePerPackage;
    }

    private delay(seconds: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }
}