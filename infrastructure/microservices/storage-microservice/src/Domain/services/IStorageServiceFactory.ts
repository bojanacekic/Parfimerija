import { IStorageService } from "./IStorageService";

export interface IStorageServiceFactory {
    getService(userRole: string): IStorageService;
}