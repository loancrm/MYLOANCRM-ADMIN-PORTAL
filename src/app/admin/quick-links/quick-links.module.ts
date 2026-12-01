import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QuickLinksViewModule } from './quick-links-view.module';

// Quick Links moved into Settings → "Quick Links" tab; the old URL redirects there.
const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/admin/settings?tab=quick-links',
  },
];

@NgModule({
  imports: [QuickLinksViewModule, RouterModule.forChild(routes)],
})
export class QuickLinksModule {}
