export class RodData {
  owner: string;
  plant_wchd: string;
  rod_id: string;

  constructor(owner: string, plant_wchd: string, rod_id: string) {
    this.owner = owner;
    this.plant_wchd = plant_wchd;
    this.rod_id = rod_id;
  }
}