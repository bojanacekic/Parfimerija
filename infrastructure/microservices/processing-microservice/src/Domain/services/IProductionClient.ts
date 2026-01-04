export interface IProductionClient{
    harvest(plantType: string, quantity: number, token?:string): Promise<{harvested: number}>;
}