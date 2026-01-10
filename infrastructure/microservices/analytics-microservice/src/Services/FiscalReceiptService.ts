import { Repository } from "typeorm";
import { FiscalReceipt } from "../Domain/models/FiscalReceipt";
import { IFiscalReceiptService } from "../Domain/services/IFiscalReceiptService";
import { CreateFiscalReceiptDTO } from "../Domain/DTOs/CreateFiscalReceiptDTO";
import { FiscalReceiptDTO } from "../Domain/DTOs/FiscalReceiptDTO";
import { IAuditingService } from "../Domain/services/IAuditingService";
import { AuditLogType } from "../Domain/enums/AuditLogType";

export class FiscalReceiptService implements IFiscalReceiptService {

  constructor(
    private readonly repo: Repository<FiscalReceipt>,
    private readonly auditing: IAuditingService
  ) {}

  async create(data: CreateFiscalReceiptDTO): Promise<FiscalReceiptDTO> {
    const receipt = this.repo.create({
      ...data,
      createdAt: new Date()
    });

    const saved = await this.repo.save(receipt);

    await this.auditing.log(
      AuditLogType.INFO,
      `[ANALYTICS] Kreiran fiskalni račun ${saved.brojRacuna}`
    );

    return this.toDTO(saved);
  }

  async getAll(): Promise<FiscalReceiptDTO[]> {
    const list = await this.repo.find({ order: { createdAt: "DESC" } });
    return list.map(x => this.toDTO(x));
  }

  async getById(id: number): Promise<FiscalReceiptDTO> {
    const receipt = await this.repo.findOne({ where: { id } });
    if (!receipt) {
      throw new Error("Fiscal receipt not found");
    }
    return this.toDTO(receipt);
  }

  private toDTO(r: FiscalReceipt): FiscalReceiptDTO {
    return {
      id: r.id,
      brojRacuna: r.brojRacuna,
      tipProdaje: r.tipProdaje,
      nacinPlacanja: r.nacinPlacanja,
      ukupnoStavki: r.ukupnoStavki,
      ukupnaKolicina: r.ukupnaKolicina,
      iznosZaNaplatu: Number(r.iznosZaNaplatu),
      createdAt: r.createdAt.toISOString()
    };
  }
}