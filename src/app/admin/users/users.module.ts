import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateUsersComponent } from './create-users/create-users.component';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { TableModule } from 'primeng/table';
import { TabMenuModule } from 'primeng/tabmenu';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { UsersViewModule } from './users-view.module';

// The users list moved into Settings → "Users" tab (old URL redirects there).
// Create / update forms keep their existing routes.
const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/admin/settings?tab=users' },
  {
    path: 'create',
    loadChildren: () =>
      import('./create-users/create-users.module').then((m) => m.CreateUsersModule),
  },
  {
    path: 'update/:id',
    loadChildren: () =>
      import('./create-users/create-users.module').then((m) => m.CreateUsersModule),
  },
];
@NgModule({
  declarations: [CreateUsersComponent],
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
    UsersViewModule,
    [RouterModule.forChild(routes)],
  ]
})
export class UsersModule { }
