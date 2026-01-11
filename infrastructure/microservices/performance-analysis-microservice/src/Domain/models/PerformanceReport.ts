import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("performance_reports")
export class PerformanceReport {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  nazivIzvestaja!: string;

  @Column({ type: "varchar", length: 100 })
  algoritam!: string; // "distribucioni_centar" ili "magacinski_centar"

  @Column({ type: "int" })
  brojSimulacija!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  prosecnoVreme!: number; // u sekundama

  @Column({ type: "int" })
  maksimalnoAmbalaža!: number; // koliko ambalaza moze da obradi po pozivu

  @Column({ type: "decimal", precision: 10, scale: 2 })
  efikasnost!: number; // procenat (0-100)

  @Column({ type: "text", nullable: true })
  zakljucak?: string;

  @Column({ type: "text", nullable: true })
  opis?: string;

  @CreateDateColumn()
  createdAt!: Date;
}