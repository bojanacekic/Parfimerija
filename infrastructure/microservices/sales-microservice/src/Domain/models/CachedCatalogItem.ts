import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

@Entity("cached_catalog_items")
export class CachedCatalogItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  @Index()
  parfemId!: number;

  @Column({ type: "varchar", length: 200 })
  naziv!: string;

  @Column({ type: "varchar", length: 50 })
  tip!: string; // PARFEM ili KOLONJSKA_VODA

  @Column({ type: "int" })
  netoMl!: number;

  @Column({ type: "varchar", length: 100 })
  serijskiBroj!: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  cena!: number;

  @Column({ type: "int" })
  dostupno!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: "timestamp", nullable: true })
  lastSyncedAt?: Date;
}