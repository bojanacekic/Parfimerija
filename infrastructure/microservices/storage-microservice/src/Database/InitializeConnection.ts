import { Db } from "./DbConnectionPool";
import { Warehouse } from "../Domain/models/Warehouse";
import { Package } from "../Domain/models/Package";

export async function initialize_database(): Promise<void> {
    try {
        if (!Db.isInitialized) {
            await Db.initialize();
            console.log(Db.entityMetadatas.map(e => e.name));
            console.log("\x1b[34m[StorageDB@1.0.0]\x1b[0m Database connected");

            console.log(await Db.getRepository(Warehouse).find());
            console.log(await Db.getRepository(Package).find());
        }
    } catch (error) {
        console.error("\x1b[31m[StorageDB@1.0.0]\x1b[0m Connection error", error);
        throw error;
    }
}