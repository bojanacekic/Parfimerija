import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("performance_reports")
export class PerformanceReport {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  nazivIzvestaja!: string;

  @Column({ type: "varchar", length: 100 })
  algoritam!: string; 

  @Column({ type: "int" })
  brojSimulacija!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  prosecnoVreme!: number; 

  @Column({ type: "int" })
  maksimalnoAmbalaža!: number; 

  @Column({ type: "decimal", precision: 10, scale: 2 })
  efikasnost!: number; 

  @Column({ type: "text", nullable: true })
  zakljucak?: string;

  @Column({ type: "text", nullable: true })
  opis?: string;

  @CreateDateColumn()
  createdAt!: Date;
}