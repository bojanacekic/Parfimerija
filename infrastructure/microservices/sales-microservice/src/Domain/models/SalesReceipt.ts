import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, Index } from "typeorm";
import { SalesReceiptItem } from "./SalesReceiptItem";

@Entity("sales_receipts")
export class SalesReceipt {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 100, unique: true })
  brojRacuna!: string;

  @Column({ type: "varchar", length: 50 })
  tipProdaje!: string;

  @Column({ type: "varchar", length: 50 })
  nacinPlacanja!: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  ukupanIznos!: number;

  @Column({ type: "int" })
  brojStavki!: number;

  @OneToMany(() => SalesReceiptItem, (item) => item.receipt, { 
    cascade: true,
    eager: true 
  })
  items!: SalesReceiptItem[];

  @CreateDateColumn()
  @Index()
  createdAt!: Date;

  @Column({ type: "int", nullable: true })
  analyticsReceiptId?: number;

  @Column({ type: "boolean", default: false })
  syncedWithAnalytics!: boolean;

  @Column({ type: "text", nullable: true })
  syncError?: string;
}