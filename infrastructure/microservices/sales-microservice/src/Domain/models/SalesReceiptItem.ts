import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { SalesReceipt } from "./SalesReceipt";

@Entity("sales_receipt_items")
export class SalesReceiptItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  receiptId!: number;

  @ManyToOne(() => SalesReceipt, (receipt) => receipt.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "receiptId" })
  receipt!: SalesReceipt;

  @Column({ type: "int" })
  perfumeId!: number;

  @Column({ type: "varchar", length: 200 })
  perfumeName!: string;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unitPrice!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  lineTotal!: number;
}