import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Package } from "./Package";

@Entity("warehouses")
export class Warehouse {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 200 })
    naziv!: string;

    @Column({ type: "varchar", length: 300 })
    lokacija!: string;

    @Column({ type: "int" })
    maksimalanBrojAmbalaza!: number;

    @OneToMany(() => Package, (pkg) => pkg.warehouse)
    ambalaze!: Package[];
}