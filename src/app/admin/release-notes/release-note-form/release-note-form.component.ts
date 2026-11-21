import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastService } from 'src/app/services/toast.service';
import {
  KNOWN_NAV_KEYS,
  KNOWN_TOURS,
  ReleaseNotePayload,
  ReleaseNotesService,
  apiErrorMessage,
  ReleaseStatus,
} from '../release-notes.service';

@Component({
  selector: 'app-release-note-form',
  templateUrl: './release-note-form.component.html',
  styleUrl: './release-note-form.component.scss',
})
export class ReleaseNoteFormComponent {
  form: FormGroup;
  editingId: number | null = null;
  currentStatus: ReleaseStatus = 'draft';
  loading = false;
  saving = false;

  readonly categoryOptions = [
    { label: 'New', value: 'new' },
    { label: 'Improved', value: 'improved' },
    { label: 'Fixed', value: 'fixed' },
  ];
  readonly audienceOptions = [
    { label: 'All users', value: 'all' },
    { label: 'Super Admins only (every account)', value: 'admins' },
  ];
  readonly tourOptions = [{ label: 'No tour', value: null }, ...KNOWN_TOURS];
  readonly navKeyOptions = [
    { label: 'No NEW tag', value: null },
    ...KNOWN_NAV_KEYS,
  ];

  constructor(
    private fb: FormBuilder,
    private location: Location,
    private route: ActivatedRoute,
    private router: Router,
    private toastService: ToastService,
    private service: ReleaseNotesService,
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(150)]],
      summary: ['', [Validators.required, Validators.maxLength(500)]],
      highlightsText: [''],
      category: ['new'],
      module: ['', Validators.maxLength(60)],
      mediaUrl: ['', Validators.pattern(/^\s*$|^https?:\/\/\S+$/i)],
      route: [''],
      navKey: [null],
      tourKey: [null],
      audience: ['all'],
      showPopup: [true],
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.editingId = id;
      this.loadNote(id);
    }
  }

  get highlights(): string[] {
    return String(this.form.value.highlightsText || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[\s•\-*]+/, '').trim())
      .filter(Boolean);
  }

  get isVideo(): boolean {
    return /\.(mp4|webm|mov)(\?|$)/i.test(this.form.value.mediaUrl || '');
  }

  private loadNote(id: number): void {
    this.loading = true;
    this.service.get(id).subscribe({
      next: (n: any) => {
        this.currentStatus = n.status;
        this.form.patchValue({
          title: n.title,
          summary: n.summary,
          highlightsText: n.body || '',
          category: n.category || 'new',
          module: n.module || '',
          mediaUrl: n.mediaUrl || '',
          route: n.route || '',
          navKey: n.navKey || null,
          tourKey: n.tourKey || null,
          audience: n.audience || 'all',
          showPopup: !!n.showPopup,
        });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.toastService.showError({
          error: apiErrorMessage(err, 'Failed to load release note.'),
        });
        this.goBack();
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  private payload(status?: ReleaseStatus): ReleaseNotePayload {
    const v = this.form.value;
    const clean = (s: any) => (typeof s === 'string' ? s.trim() : s) || null;
    return {
      title: v.title.trim(),
      summary: v.summary.trim(),
      highlights: this.highlights,
      category: v.category,
      module: clean(v.module),
      mediaUrl: clean(v.mediaUrl),
      mediaType: v.mediaUrl ? (this.isVideo ? 'video' : 'image') : null,
      route: clean(v.route),
      navKey: clean(v.navKey),
      tourKey: clean(v.tourKey),
      audience: v.audience,
      showPopup: !!v.showPopup,
      status,
    };
  }

  /** publish=true on create publishes at once; on edit it only saves. */
  save(publish = false): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const req = this.editingId
      ? this.service.update(this.editingId, this.payload())
      : this.service.create(this.payload(publish ? 'published' : 'draft'));
    req.subscribe({
      next: () => {
        this.saving = false;
        this.toastService.showSuccess(
          this.editingId
            ? 'Release note saved.'
            : publish
              ? 'Published to CRM users.'
              : 'Saved as draft.',
        );
        this.router.navigate(['/admin/whats-new']);
      },
      error: (err) => {
        this.saving = false;
        this.toastService.showError({
          error: apiErrorMessage(err, 'Failed to save release note.'),
        });
      },
    });
  }
}
