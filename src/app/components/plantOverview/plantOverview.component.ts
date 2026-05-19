import { Component, inject } from '@angular/core';
import { Database, onValue, ref, update } from '@angular/fire/database';
import { Observable, Subscription, take } from 'rxjs';
import { AuthService } from '../../auth.service';
import { RodData } from '../../models/rodData';
import { PlantData } from '../../models/plantData';
import { Notification } from '../../models/notification';
import { CommonModule } from '@angular/common';
import { RodHist } from '../../models/rodHist';
import { LineChartComponent } from '../lineChart/lineChart.component';
import { TabViewModule } from 'primeng/tabview';
import { CalendarModule } from 'primeng/calendar';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ButtonModule } from 'primeng/button';
import { SliderModule } from 'primeng/slider';

type Rod = {
  rod_id: string;
  plant_id: string;
  plantData?: PlantData;
  histArray: RodHist[];
  notification?: Notification;
  tempWarnings: NotificationWarning[];
  humWarnings: NotificationWarning[];
  lightWarnings: NotificationWarning[];
}

type RodHistGroup = {
  rodId: string;
  histArray: RodHist[];
};

type NotificationWarning = {
  field: 'excess_temp' | 'excess_hum' | 'excess_light' | 'insuf_temp' | 'insuf_hum' | 'insuf_light';
  message: string;
}

@Component({
  standalone: true,
  selector: 'plant-overview',
  templateUrl: './plantOverview.component.html',
  styleUrl: './plantOverview.component.css',
  imports: [CommonModule, LineChartComponent, TabViewModule, CalendarModule, FormsModule, InputNumberModule, FloatLabelModule, ButtonModule, SliderModule],
})
export class PlantOverview {
  private db = inject(Database);
  private authService = inject(AuthService);

  private authSub?: Subscription;
  private unsubs: Array<() => void> = [];

  plants: PlantData[] = [];
  rods: RodData[] = [];
  rodsHist: RodHist[] = [];
  notifications: Notification[] = [];

  rodHistGroups: RodHistGroup[] = [];
  activeTabIdx = 0;

  viewRods: Rod[] = [];

  startDate: Date = new Date(new Date().getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
  endDate: Date = new Date();

  upperTemp: number = 35;
  lowerTemp: number = 5;
  upperHum: number = 3000;
  lowerHum: number = 2000;
  upperLight: number = 4000;
  lowerLight: number = 1000;

  private plantDataRef = ref(this.db, 'plant_data');
  private rodHistRef = ref(this.db, 'rod_hist');
  private notificationsRef = ref(this.db, 'notifications');

  private minHum = 4095;
  private maxHum = 500;
  private minLight = 0;
  private maxLight = 4095;

  ngOnInit() {
    this.authSub = this.authService.isAuthenticated$.subscribe((isAuth) => {
      if (isAuth) {
        this.loadAllData();
      } else {
        this.clearAllData();
      }
    });
  }

  loadAllData() {
    this.clearListeners();

    this.unsubs.push(
      onValue(this.plantDataRef, (snapshot) => {
        const data = snapshot.val();
        this.plants = data ? Object.values(data).map((item: any, index: number) => new PlantData(Object.keys(data)[index], item.cmn_name, item.max_hum, item.max_light, item.max_temp, item.min_hum, item.min_light, item.min_temp, item.scy_name)) : [];
        this.buildRods();
      })
    );

    this.unsubs.push(
      onValue(this.notificationsRef, (snapshot) => {
        const data = snapshot.val();
        this.notifications = data ? Object.values(data).map((item: any, index: number) => new Notification(Object.keys(data)[index], item.excess_hum, item.excess_light, item.excess_temp, item.insuf_hum, item.insuf_light, item.insuf_temp)) : [];
        this.buildRods();
      })
    );

    this.unsubs.push(
      onValue(this.rodHistRef, (snapshot) => {
        const data = snapshot.val();

        this.rodHistGroups = data ? Object.entries(data).map(([rodId, histArray]) => ({
          rodId,
          histArray: histArray as RodHist[],
        })) : [];

        if (this.rodHistGroups.length > 0) {
          this.activeTabIdx = 0;
        }

        this.buildRods();
      })
    );

    this.unsubs.push(
      onValue(ref(this.db, `users/${this.authService.uid}/rods_owned`), (snapshot) => {
        const owned = snapshot.val();

        if (!owned) {
          this.rods = [];
          return;
        }
        
        const ownedRods = Object.keys(owned).filter((key) => owned[key] === true);

        this.loadOwnedRods(ownedRods);
      })
    );
  }

  loadOwnedRods(rodIds: string[]) {
    this.rods = [];

    rodIds.forEach((rodId) => {
      const unsub = onValue(ref(this.db, `rod_data/${rodId}`), (snapshot) => {
        const data = snapshot.val();

        if (data) {
          const rod = new RodData(data.owner, data.plant_wchd, rodId);
          this.rods.push(rod);
        }

        this.buildRods();
      });

      this.unsubs.push(unsub);
    });
    

  }

  clearListeners() {
    this.unsubs.forEach((unsub) => unsub());
    this.unsubs = [];
  }

  clearAllData() {
    this.clearListeners();
    this.plants = [];
    this.rods = [];
    this.rodsHist = [];
    this.notifications = [];
  }

  get activeRodId(): string {
    return this.rodHistGroups[this.activeTabIdx]?.rodId ?? '';
  }

  buildRods() {
    this.viewRods = this.rods.map((rod) => {
      const plantData = this.plants.find(
        (p) => p.plant_id === rod.plant_wchd
      );

      const histGroup = this.rodHistGroups.find(
        (h) => h.rodId === rod.rod_id
      );

      const notification = this.notifications.find(
        (n) => n.rod_id === rod.rod_id
      );

      const tempWarnings: NotificationWarning[] = [];
      const humWarnings: NotificationWarning[] = [];
      const lightWarnings: NotificationWarning[] = [];

      if (notification?.excess_temp) {
        tempWarnings.push({
          field: 'excess_temp',
          message: 'Excess Temperature'
        });
      }

      if (notification?.insuf_temp) {
        tempWarnings.push({
          field: 'insuf_temp',
          message: 'Insufficient Temperature'
        });
      }

      if (notification?.excess_hum) {
        humWarnings.push({
          field: 'excess_hum',
          message: 'Excess Humidity'
        });
      }

      if (notification?.insuf_hum) {
        humWarnings.push({
          field: 'insuf_hum',
          message: 'Insufficient Humidity'
        });
      }

      if (notification?.excess_light) {
        lightWarnings.push({
          field: 'excess_light',
          message: 'Excess Light'
        });
      }

      if (notification?.insuf_light) {
        lightWarnings.push({
          field: 'insuf_light',
          message: 'Insufficient Light'
        });
      }

      return {
        rod_id: rod.rod_id,
        plant_id: rod.plant_wchd,
        plantData,
        histArray: histGroup?.histArray ?? [],
        notification,
        tempWarnings,
        humWarnings,
        lightWarnings
      };
    });
  }

  setNotificationFlag(
    rodId: string,
    field: 'excess_temp' | 'excess_hum' | 'excess_light' | 'insuf_temp' | 'insuf_hum' | 'insuf_light',
  ) {
    const notifRef = ref(this.db, `notifications/${rodId}`);

    update(notifRef, { [field]: false});
  }

  normalizeHum(raw: number): number {
    const percent = Math.round(100 * (this.minHum - raw) / (this.minHum - this.maxHum));
    return Math.max(0, Math.min(100, percent));
  }

  denormalizeHum(percent: number): number {
    const p = Math.max(0, Math.min(100, percent));
    return Math.round(this.minHum - (p / 100) * (this.minHum - this.maxHum));
  }

  normalizeLight(raw: number): number {
    return Math.round(
      100 * (raw - this.minLight) / (this.maxLight - this.minLight)
    );
  }

  denormalizeLight(percent: number): number {
    return Math.round(
      this.minLight +
      (percent / 100) * (this.maxLight - this.minLight)
    );
  }

  saveThresholds(plantId: string, plantData: PlantData) {
    const notifRef = ref(this.db, `plant_data/${plantId}`);
    
    update(notifRef, { 
      max_hum: plantData.max_hum,
      min_hum: plantData.min_hum,
      max_light: plantData.max_light,
      min_light: plantData.min_light,
      max_temp: plantData.max_temp,
      min_temp: plantData.min_temp,
    });
    
  }

  ngOnDestroy() {
    this.authSub?.unsubscribe();
    this.clearListeners();
  }
}
