import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ToastService } from 'src/app/services/toast.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import {
  ReleaseNotesService,
  ReleaseStatus,
  apiErrorMessage,
} from './release-notes.service';

/**
 * What's New → list of release notes shown to CRM users (header gift icon,
 * post-update popup, Knowledge Hub tab). Create/edit opens its own page.
 */
@Component({
  selector: 'app-release-notes',
  templateUrl: './release-notes.component.html',
  styleUrl: './release-notes.component.scss',
})
export class ReleaseNotesComponent {
  loading = false;
  notes: any[] = [];
  search: string | null = null;
  status: ReleaseStatus | null = null;
  canWrite = false;

  readonly statusOptions = [
    { label: 'All', value: null },
    { label: 'Published', value: 'published' },
    { label: 'Draft', value: 'draft' },
  ];

  constructor(
    private location: Location,
    private router: Router,
    private toastService: ToastService,
    private confirmationService: ConfirmationService,
    private localStorage: LocalStorageService,
    private service: ReleaseNotesService,
  ) {
    const admin = this.localStorage.getItemFromLocalStorage('adminDetails');
    this.canWrite = Number(admin?.user?.role) === 1;
    this.load();
  }

  goBack(): void {
    this.location.back();
  }

  goToCreate(): void {
    this.router.navigate(['/admin/whats-new/create']);
  }

  goToEdit(row: any): void {
    this.router.navigate(['/admin/whats-new/edit', row.id]);
  }

  load(): void {
    this.loading = true;
    this.service
      .list({ status: this.status, search: this.search?.trim() || null })
      .subscribe({
        next: (res: any) => {
          this.notes = Array.isArray(res) ? res : [];
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.toastService.showError({
            error: apiErrorMessage(err, 'Failed to load release notes.'),
          });
        },
      });
  }

  clearSearch(): void {
    this.search = null;
    this.load();
  }

  toggleStatus(row: any): void {
    const next: ReleaseStatus =
      row.status === 'published' ? 'draft' : 'published';
    const run = () =>
      this.service.setStatus(row.id, next).subscribe({
        next: () => {
          this.toastService.showSuccess(
            next === 'published'
              ? 'Published to all CRM users.'
              : 'Moved back to draft.',
          );
          this.load();
        },
        error: (err) =>
          this.toastService.showError({
            error: apiErrorMessage(err, 'Failed to change status.'),
          }),
      });

    if (next === 'published' && !row.publishedAt) {
      this.confirmationService.confirm({
        header: 'Publish to CRM users?',
        message:
          "Everyone it targets will see it in What's New" +
          (row.showPopup ? ' and in the popup on their next visit.' : '.') +
          ' Publish only after the feature is deployed.',
        icon: 'pi pi-send',
        accept: run,
      });
    } else {
      run();
    }
  }

  confirmDelete(row: any): void {
    this.confirmationService.confirm({
      header: 'Delete release note?',
      message: `"${row.title}" and who has seen it will be deleted. This cannot be undone.`,
      icon: 'pi pi-exclamation-triangle',
      accept: () =>
        this.service.delete(row.id).subscribe({
          next: () => {
            this.toastService.showSuccess('Release note deleted.');
            this.load();
          },
          error: (err) =>
            this.toastService.showError({
              error: apiErrorMessage(err, 'Failed to delete.'),
            }),
        }),
    });
  }

  categoryLabel(c: string): string {
    return c === 'improved' ? 'Improved' : c === 'fixed' ? 'Fixed' : 'New';
  }
}
