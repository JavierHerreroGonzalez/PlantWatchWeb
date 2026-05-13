export class RodHist {
    hist_time: number;
    hum: number;
    light: number;
    temp: number;

    constructor(hist_time: number, hum: number, light: number, temp: number) {
        this.hist_time = hist_time;
        this.hum = hum;
        this.light = light;
        this.temp = temp;
    }
}