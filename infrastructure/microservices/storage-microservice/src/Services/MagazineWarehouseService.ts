import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IStorageService } from "../Domain/services/IStorageService";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class MagazineWarehouseService implements IStorageService {
    private readonly packagesPerShipment = 1;
    private readonly timePerPackage = 2.5; // sekunde

    constructor(
        private readonly packageRepo: Repository<Package>,
        private readonly auditingService: IAuditingService 
    ) {}

    async sendPackages(brojAmbalaza: number): Promise<PackageDTO[]> {
        const sentPackages: PackageDTO[] = [];
        
        try {
            const availableCount = await this.packageRepo.count({
                where: { status: PackageStatus.SPAKOVAN }
            });

            if (availableCount === 0) {
                await this.auditingService.log(
                    AuditLogType.WARNING,
                    `[STORAGE] Magacinski centar: Nema dostupnih ambalažа za slanje!`
                );
                throw new Error("Nema dostupnih spakovanih ambalažа");
            }

            if (availableCount < brojAmbalaza) {
                await this.auditingService.log(
                    AuditLogType.WARNING,
                    `[STORAGE] Magacinski centar: Traženo ${brojAmbalaza} ambalažа, dostupno samo ${availableCount}`
                );
                throw new Error(
                    `Nedovoljno spakovanih ambalažа! Dostupno: ${availableCount}, Traženo: ${brojAmbalaza}`
                );
            }

            for (let i = 0; i < brojAmbalaza; i++) {
                const availablePackage = await this.packageRepo.findOne({
                    where: { status: PackageStatus.SPAKOVAN },
                    relations: ["warehouse"]
                });

                if (!availablePackage) {
                    await this.auditingService.log(
                        AuditLogType.ERROR,
                        `[STORAGE] Magacinski centar: Neočekivana greška - ambalaža nestala tokom slanja!`
                    );
                    throw new Error("Greška pri nabavci ambalaže");
                }

                // Simulacija vremena nabavke (2.5 sekundi po ambalažи)
                await this.delay(this.timePerPackage);

                // Označi kao poslatu
                availablePackage.status = PackageStatus.POSLAT;
                const sent = await this.packageRepo.save(availablePackage);
                sentPackages.push(sent);

                await this.auditingService.log(
                    AuditLogType.INFO,
                    `[STORAGE] Magacinski centar: Poslata ambalaža ${sent.naziv} (ID: ${sent.id})`
                );
            }

            await this.auditingService.log(
                AuditLogType.INFO,
                `[STORAGE] Magacinski centar: Uspešno poslato ${sentPackages.length} ambalaž${sentPackages.length === 1 ? 'a' : 'e'}`
            );

            return sentPackages;
        } catch (error) {
            await this.auditingService.log(
                AuditLogType.ERROR,
                `[STORAGE] Magacinski centar: Greška pri slanju ambalažа - ${(error as Error).message}`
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