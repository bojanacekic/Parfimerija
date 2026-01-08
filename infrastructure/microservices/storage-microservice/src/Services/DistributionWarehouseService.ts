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
            // ✅ PROVERI koliko ima dostupnih ambalažа PRE nego što počneš
            const availableCount = await this.packageRepo.count({
                where: { status: PackageStatus.SPAKOVAN }
            });

            if (availableCount === 0) {
                await this.auditHelper.log(
                    AuditLogType.WARNING,
                    `Distribucioni centar: Nema dostupnih ambalažа za slanje!`
                );
                throw new Error("Nema dostupnih spakovanih ambalažа");
            }

            if (availableCount < brojAmbalaza) {
                await this.auditHelper.log(
                    AuditLogType.WARNING,
                    `Distribucioni centar: Traženo ${brojAmbalaza} ambalažа, dostupno samo ${availableCount}`
                );
                throw new Error(
                    `Nedovoljno spakovanih ambalažа! Dostupno: ${availableCount}, Traženo: ${brojAmbalaza}`
                );
            }

            // Distribucioni centar šalje po 3 ambalaže odjednom
            const shipmentsNeeded = Math.ceil(brojAmbalaza / this.packagesPerShipment);
            
            for (let shipment = 0; shipment < shipmentsNeeded; shipment++) {
                const packagesInThisShipment = Math.min(
                    this.packagesPerShipment,
                    brojAmbalaza - sentPackages.length
                );

                // Uzmi ambalaže za ovu pošiljku
                const availablePackages = await this.packageRepo.find({
                    where: { status: PackageStatus.SPAKOVAN },
                    take: packagesInThisShipment,
                    relations: ["warehouse"]
                });

                if (availablePackages.length < packagesInThisShipment) {
                    await this.auditHelper.log(
                        AuditLogType.ERROR,
                        `Distribucioni centar: Neočekivana greška - nedostaje ambalažа tokom slanja!`
                    );
                    throw new Error("Greška pri nabavci ambalažа");
                }

                // Simulacija vremena nabavke (0.5 sekundi po ambalažи u grupi od 3)
                await this.delay(this.timePerPackage);

                // Označi sve ambalaže u ovoj pošiljci kao poslate
                for (const pkg of availablePackages) {
                    pkg.status = PackageStatus.POSLAT;
                    const sent = await this.packageRepo.save(pkg);
                    sentPackages.push(sent);

                    await this.auditHelper.log(
                        AuditLogType.INFO,
                        `Distribucioni centar: Poslata ambalaža ${sent.naziv} (ID: ${sent.id})`
                    );
                }

                await this.auditHelper.log(
                    AuditLogType.INFO,
                    `Distribucioni centar: Poslata pošiljka ${shipment + 1}/${shipmentsNeeded} (${availablePackages.length} ambalaž${availablePackages.length === 1 ? 'a' : 'e'})`
                );
            }

            await this.auditHelper.log(
                AuditLogType.INFO,
                `Distribucioni centar: Uspešno poslato ${sentPackages.length} ambalaž${sentPackages.length === 1 ? 'a' : 'e'} u ${shipmentsNeeded} pošiljk${shipmentsNeeded === 1 ? 'i' : 'a'}`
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