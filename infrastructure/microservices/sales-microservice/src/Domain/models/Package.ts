import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { PackageStatus } from "../enums/PackageStatus";
import { Warehouse } from "./Warehouse";

@Entity("packages")
export class Package {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 200 })
    naziv!: string;

    @Column({ type: "varchar", length: 300 })
    adresaPosiljaoca!: string;

    @Column({ type: "int" })
    skladisteId!: number;

    @ManyToOne(() => Warehouse, (warehouse) => warehouse.ambalaze,{onDelete:"CASCADE"})
    @JoinColumn({ name: "skladisteId" })
    warehouse!: Warehouse;

    @Column({ type: "text" })
    parfemiIds!: string; // JSON format: "[1,2,3]"

    @Column({ type: "enum", enum: PackageStatus, default: PackageStatus.SPAKOVAN })
    status!: PackageStatus;
}