export interface IProductionAPI {
  getAllPlants(token: string): Promise<any[]>;
  plant(token: string, plantType: string): Promise<any>;
  adjust(token: string, plantId: number, percent: number): Promise<any>;
  harvest(token: string, plantType: string, quantity: number): Promise<{ harvested: number }>;
}
