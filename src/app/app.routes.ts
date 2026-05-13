import { Routes } from '@angular/router';
import { PlantOverview } from './components/plantOverview/plantOverview.component';

export const routes: Routes = [
  { path: '', component: PlantOverview },
  { path: '**', component: PlantOverview },
];
