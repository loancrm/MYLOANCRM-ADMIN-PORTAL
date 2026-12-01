import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TabMenuModule } from 'primeng/tabmenu';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { UsersComponent } from './users.component';

// Declares + exports the admin users list (no routes) so it can be embedded as
// the "Users" tab in Settings.
@NgModule({
  declarations: [UsersComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    TabMenuModule,
    ButtonModule,
    DropdownModule,
    FormsModule,
    InputTextModule,
    MatMenuModule,
    MatButtonModule,
  ],
  exports: [UsersComponent],
})
export class UsersViewModule {}
