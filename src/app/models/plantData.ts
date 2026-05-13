export class PlantData {
  plant_id: string;
  cmn_name: string;
  max_hum: number;
  max_light: number;
  max_temp: number;
  min_hum: number;
  min_light: number;
  min_temp: number;
  scy_name: string;

  constructor(plant_id: string, cmn_name: string, max_hum: number, max_light: number, max_temp: number, min_hum: number, min_light: number, min_temp: number, scy_name: string
  ) {
    this.plant_id = plant_id;
    this.cmn_name = cmn_name;
    this.max_hum = max_hum;
    this.max_light = max_light;
    this.max_temp = max_temp;
    this.min_hum = min_hum;
    this.min_light = min_light;
    this.min_temp = min_temp;
    this.scy_name = scy_name;
  }
}