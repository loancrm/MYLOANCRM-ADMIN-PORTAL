import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ActivityAnalyticsComponent } from './activity-analytics.component';

const routes: Routes = [{ path: '', component: ActivityAnalyticsComponent }];

@NgModule({
  declarations: [ActivityAnalyticsComponent],
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    RippleModule,
    DropdownModule,
    CalendarModule,
    InputTextModule,
    TableModule,
    NgApexchartsModule,
    RouterModule.forChild(routes),
  ],
})
export class ActivityAnalyticsModule {}
