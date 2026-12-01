import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { QuickLinksComponent } from './quick-links.component';

// Declares + exports QuickLinksComponent (no routes) so it can be embedded as
// the "Quick Links" tab in Settings as well as served by its own route.
@NgModule({
  declarations: [QuickLinksComponent],
  imports: [CommonModule, TooltipModule],
  exports: [QuickLinksComponent],
})
export class QuickLinksViewModule {}
