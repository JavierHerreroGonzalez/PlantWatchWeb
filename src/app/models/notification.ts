export class Notification {
    rod_id: string;
    excess_hum: boolean;
    excess_light: boolean;
    excess_temp: boolean;
    insuf_hum: boolean;
    insuf_light: boolean;
    insuf_temp: boolean;

    constructor(rod_id: string, excess_hum: boolean, excess_light: boolean, excess_temp: boolean, insuf_hum: boolean, insuf_light: boolean, insuf_temp: boolean) {
        this.rod_id = rod_id;
        this.excess_hum = excess_hum;
        this.excess_light = excess_light;
        this.excess_temp = excess_temp;
        this.insuf_hum = insuf_hum;
        this.insuf_light = insuf_light;
        this.insuf_temp = insuf_temp;
    }
}