import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubscriptionPlansViewModule } from './subscription-plans-view.module';

// The plans list moved into Settings → "Subscriptions" tab (old URL redirects
// there). Create / update forms keep their existing routes.
const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/admin/settings?tab=subscriptions',
  },
  {
    path: 'create',
    loadChildren: () =>
      import('./create/create.module').then((m) => m.CreateModule),
  },
  {
    path: 'update/:id',
    loadChildren: () =>
      import('./create/create.module').then((m) => m.CreateModule),
  },
];

@NgModule({
  imports: [SubscriptionPlansViewModule, RouterModule.forChild(routes)],
})
export class SubscriptionPlansModule {}
