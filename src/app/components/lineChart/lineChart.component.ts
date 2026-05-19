import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { RodHist } from '../../models/rodHist';
import { ChartModule } from 'primeng/chart';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import 'chartjs-adapter-date-fns';

Chart.register(annotationPlugin);

@Component({
  standalone: true,
  selector: 'line-chart',
  templateUrl: './lineChart.component.html',
  styleUrl: './lineChart.component.css',
  imports: [CommonModule, ChartModule]
})
export class LineChartComponent implements OnInit, OnChanges {
  @Input() data: RodHist[] = [];
  @Input() dataType: string = '';
  @Input() upperLimitTemp: number = 35;   
  @Input() lowerLimitTemp: number = 5;   
  @Input() upperLimitHum: number = 3000;
  @Input() lowerLimitHum: number = 2000;
  @Input() upperLimitLight: number = 4000;
  @Input() lowerLimitLight: number = 1000;

  chartData: any;
  chartOptions: any;

  @Input() startDate: Date = new Date(new Date().getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
  @Input() endDate: Date = new Date();

  private red: string = '#d12121';
  private blue: string = '#0000ff';
  private yellow: string = '#ffff00';
  private gray = '#bbbbbb';
  private black = '#000000';

  private minHum = 4095;
  private maxHum = 500;
  private minLight = 0;
  private maxLight = 4095;

  ngOnInit() {
    this.buildChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    this.buildChart();
  }

  private buildChart() {
    const sortedData = [...this.data].sort(
      (a, b) =>
        new Date(a.hist_time).getTime() -
        new Date(b.hist_time).getTime()
    );

    let chartPoints: any[] = [];
    let rawData: number[] = [];

    switch (this.dataType) {
      case 'temp':
        chartPoints = sortedData.map(h => ({ x: new Date(h.hist_time), y: h.temp }));

        break;

      case 'hum':
        chartPoints = sortedData.map(h => ({ x: new Date(h.hist_time), y: this.normalizeHum(h.hum) }));
        rawData = sortedData.map(h => h.hum);

        break;

      case 'light':
        chartPoints = sortedData.map(h => ({ x: new Date(h.hist_time), y: this.normalizeLight(h.light) }));
        rawData = sortedData.map(h => h.light);

        break;
    }

    this.chartData = {
      datasets: [
        {
          label: this.getLabel(),
          data: chartPoints,
          rawData: rawData,
          fill: false,
          tension: 0.3,
          borderColor: this.getColor(),
        },
      ],
    };
  
    this.chartOptions = {
      responsive: false,
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: { labels: { color: '#495057' } },
        tooltip: this.getTooltip(),
        annotation: {
          annotations: this.getAnnotations(),
        },
      },
      scales: {
        x: {
          type: 'time',
          min: this.startDate,
          max: this.endDate,
          time: {
            displayFormats: {
              hour: 'HH:mm',
            },
          },
          ticks: {
            color: '#495057',
          },
        },
        y: { ticks: { color: '#495057' } },
      },
    };
  }

  private getLabel(): string {
    switch (this.dataType) {
      case 'temp':  return 'Temperature (°C)';
      case 'hum':   return 'Humidity (%)';
      case 'light': return 'Light (%)';
      default:      return '';
    }
  }

  private getColor(): string {
    switch (this.dataType) {
      case 'temp':  return this.red;
      case 'hum':   return this.blue;
      case 'light': return this.yellow;
      default:      return this.gray;
    }
  }

  private getAnnotations(): any[] {
    const lines: any[] = [];
    const dash = [10, 10];
    const borderWidth = 3.0;
    const hitTolerance = 10;

    switch (this.dataType) {
      case 'temp':
        lines.push({
          type: 'line',
          yMin: this.lowerLimitTemp,
          yMax: this.lowerLimitTemp,
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Min Temp: ${this.lowerLimitTemp}°C`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        lines.push({
          type: 'line',
          yMin: this.upperLimitTemp,
          yMax: this.upperLimitTemp,
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Max Temp: ${this.upperLimitTemp}°C`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        break;

      case 'hum':
        lines.push({
          type: 'line',
          yMin: this.normalizeHum(this.lowerLimitHum),
          yMax: this.normalizeHum(this.lowerLimitHum),
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Min Hum: ${this.normalizeHum(this.lowerLimitHum).toFixed(1)}% (${this.lowerLimitHum} raw value)`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        lines.push({
          type: 'line',
          yMin: this.normalizeHum(this.upperLimitHum),
          yMax: this.normalizeHum(this.upperLimitHum),
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Max Hum: ${this.normalizeHum(this.upperLimitHum).toFixed(1)}% (${this.upperLimitHum} raw value)`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        break;

      case 'light':
        lines.push({
          type: 'line',
          yMin: this.normalizeLight(this.lowerLimitLight),
          yMax: this.normalizeLight(this.lowerLimitLight),
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Min Light: ${this.normalizeLight(this.lowerLimitLight).toFixed(1)}% (${this.lowerLimitLight} raw value)`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        lines.push({
          type: 'line',
          yMin: this.normalizeLight(this.upperLimitLight),
          yMax: this.normalizeLight(this.upperLimitLight),
          borderColor: this.black,
          borderDash: dash,
          borderWidth: borderWidth,
          hitTolerance: hitTolerance,
          label: {
            display: false,
            content: `Max Light: ${this.normalizeLight(this.upperLimitLight).toFixed(1)}% (${this.upperLimitLight} raw value)`,
            position: 'end',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: '#fff',
          },

          enter: ({ element }: any) => {
            element.label.options.display = true;
            return true;
          },

          leave: ({ element }: any) => {
            element.label.options.display = false;
            return true;
          },
        });

        break;
    }

    return lines;
  }

  private getTooltip() {
    if (this.dataType !== 'hum' && this.dataType !== 'light') {
      return undefined;
    }

    return {
      callbacks: {
        label: (context: any) => {
          const pct = context.parsed.y;
          const idx = context.dataIndex;
          const raw = context.dataset.rawData[idx];   // ← from rawData

          const unit =
            this.dataType === 'hum' ? 'Humidity: ' : 'Light: ';

          return `${unit}${pct.toFixed(1)}% (${raw} raw value)`;
        },
      },
    };
  }

  private normalizeHum = (raw: number): number => {
    const percent = Math.round(
      100 * (this.minHum - raw) / (this.minHum - this.maxHum)
    );

    return Math.max(0, Math.min(100, percent));
  };

  private normalizeLight = (raw: number): number => {
    const span = this.maxLight - this.minLight;

    return 100 * (raw - this.minLight) / span;
  };
}