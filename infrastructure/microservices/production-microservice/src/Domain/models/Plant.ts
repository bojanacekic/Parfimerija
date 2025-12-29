import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";
import { PlantStatus } from "../enums/PlantStatus";

@Entity("plants")
export class Plant {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 120 })
  plantType!: string; // npr: "Lavender", "Rose"

  @Column({ type: "float" })
  oilStrength!: number; // npr: 0.0 - 10.0

  @Column({ type: "enum", enum: PlantStatus, default: PlantStatus.PLANTED })
  status!: PlantStatus;

  @CreateDateColumn()
  createdAt!: Date;
}
