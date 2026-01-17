import { Repository } from "typeorm";
import { Package } from "../Domain/models/Package";
import { IStorageService } from "../Domain/services/IStorageService";
import { PackageDTO } from "../Domain/DTOs/PackageDTO";
import { PackageStatus } from "../Domain/enums/PackageStatus";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class DistributionWarehouseService implements IStorageService {
    private readonly packagesPerShipment = 3;
    private readonly timePerPackage = 0.5;

    constructor(
        private readonly packageRepo: Repository<Package>,
        private readonly auditingService: IAuditingService
    ) { }

    async sendPackages(brojAmbalaza: number, requestedPerfumeIds?: number[]): Promise<PackageDTO[]> {
        const sentPackages: PackageDTO[] = [];

        try {
            const availablePackages = await this.packageRepo.find({
                where: { status: PackageStatus.SPAKOVAN },
                relations: ["warehouse"]
            });

            if (availablePackages.length === 0) {
                await this.auditingService.log(
                    AuditLogType.WARNING,
                    `[STORAGE] Distribucioni centar: Nema dostupnih ambalаža za slanje!`
                );
                throw new Error("Nema dostupnih spakovanih ambalаža");
            }

            if (availablePackages.length < brojAmbalaza) {
                await this.auditingService.log(
                    AuditLogType.WARNING,
                    `[STORAGE] Distribucioni centar: Traženo ${brojAmbalaza} ambalаža, dostupno samo ${availablePackages.length}`
                );
                throw new Error(
                    `Nedovoljno spakovanih ambalаža! Dostupno: ${availablePackages.length}, Traženo: ${brojAmbalaza}`
                );
            }


            let sortedPackages = availablePackages;

            if (requestedPerfumeIds && requestedPerfumeIds.length > 0) {
                sortedPackages = this.sortPackagesByPriority(
                    availablePackages,
                    requestedPerfumeIds
                );

                await this.auditingService.log(
                    AuditLogType.INFO,
                    `[STORAGE] Distribucioni centar: Prioritizovanje paketa sa traženim parfemima: [${requestedPerfumeIds.join(', ')}]`
                );

                for (const perfumeId of requestedPerfumeIds) {
                    const pkg = sortedPackages.find(p =>
                        this.parseParfemiIds(p.parfemiIds).includes(perfumeId)
                    );

                    if (!pkg) {
                        throw new Error(`Nema ambalaže sa parfemom ${perfumeId}`);
                    }

                    this.removeOnePerfume(pkg, perfumeId);
                    await this.packageRepo.save(pkg);
                }

                return [];
            }



            const shipmentsNeeded = Math.ceil(brojAmbalaza / this.packagesPerShipment);

            for (let shipment = 0; shipment < shipmentsNeeded; shipment++) {
                const packagesInThisShipment = Math.min(
                    this.packagesPerShipment,
                    brojAmbalaza - sentPackages.length
                );

                const packagesToSend = sortedPackages.slice(
                    sentPackages.length,
                    sentPackages.length + packagesInThisShipment
                );

                if (packagesToSend.length < packagesInThisShipment) {
                    await this.auditingService.log(
                        AuditLogType.ERROR,
                        `[STORAGE] Distribucioni centar: Neočekivana greška - nedostaje ambalаža tokom slanja!`
                    );
                    throw new Error("Greška pri nabavci ambalаža");
                }

                await this.delay(this.timePerPackage);

                for (const pkg of packagesToSend) {
                    pkg.status = PackageStatus.POSLAT;
                    const sent = await this.packageRepo.save(pkg);
                    sentPackages.push(sent);

                    await this.auditingService.log(
                        AuditLogType.INFO,
                        `[STORAGE] Distribucioni centar: Poslata ambalаža ${sent.naziv} (ID: ${sent.id}, Parfemi: ${sent.parfemiIds || 'N/A'})`
                    );
                }

                await this.auditingService.log(
                    AuditLogType.INFO,
                    `[STORAGE] Distribucioni centar: Poslata pošiljka ${shipment + 1}/${shipmentsNeeded} (${packagesToSend.length} ambalаž${packagesToSend.length === 1 ? 'a' : 'e'})`
                );
            }

            await this.auditingService.log(
                AuditLogType.INFO,
                `[STORAGE] Distribucioni centar: Uspešno poslato ${sentPackages.length} ambalаž${sentPackages.length === 1 ? 'a' : 'e'} u ${shipmentsNeeded} pošiljk${shipmentsNeeded === 1 ? 'i' : 'a'}`
            );

            return sentPackages;
        } catch (error) {
            await this.auditingService.log(
                AuditLogType.ERROR,
                `[STORAGE] Distribucioni centar: Greška pri slanju ambalаža - ${(error as Error).message}`
            );
            throw error;
        }
    }

    private removeOnePerfume(pkg: Package, perfumeId: number): void {
        const ids = this.parseParfemiIds(pkg.parfemiIds);

        const index = ids.indexOf(perfumeId);
        if (index === -1) {
            throw new Error(`Parfem ${perfumeId} nije u ambalaži ${pkg.id}`);
        }

        ids.splice(index, 1);
        pkg.parfemiIds = JSON.stringify(ids);

        if (ids.length === 0) {
            pkg.status = PackageStatus.POSLAT;
        }
    }


    private sortPackagesByPriority(packages: Package[], requestedPerfumeIds: number[]): Package[] {
        return packages.sort((a, b) => {
            const aPerfumeIds = this.parseParfemiIds(a.parfemiIds);
            const bPerfumeIds = this.parseParfemiIds(b.parfemiIds);

            const aMatchCount = this.countMatchingPerfumes(aPerfumeIds, requestedPerfumeIds);
            const bMatchCount = this.countMatchingPerfumes(bPerfumeIds, requestedPerfumeIds);


            if (bMatchCount !== aMatchCount) {
                return bMatchCount - aMatchCount;
            }


            return a.id - b.id;
        });
    }


    private countMatchingPerfumes(packagePerfumeIds: number[], requestedPerfumeIds: number[]): number {
        return packagePerfumeIds.filter(id => requestedPerfumeIds.includes(id)).length;
    }


    private parseParfemiIds(raw: string): number[] {
        if (!raw) return [];

        let parsed: number[] = [];
        try {
            parsed = JSON.parse(raw) as number[];
        } catch {
            return [];
        }

        if (!Array.isArray(parsed)) return [];

        const out: number[] = [];
        for (const v of parsed) {
            if (typeof v === "number" && Number.isFinite(v)) out.push(v);
        }
        return out;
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