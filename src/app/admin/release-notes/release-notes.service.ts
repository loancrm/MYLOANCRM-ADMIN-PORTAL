import { Injectable } from '@angular/core';
import { ServiceMeta } from 'src/app/services/service-meta';

/**
 * Readable message from an HttpErrorResponse: the backend sends either a
 * plain string or JSON like { success: false, message: '…' }.
 */
export function apiErrorMessage(err: any, fallback: string): string {
  const body = err?.error;
  if (typeof body === 'string' && body.trim()) return body;
  if (body && typeof body.message === 'string' && body.message.trim())
    return body.message;
  return fallback;
}

export type ReleaseCategory = 'new' | 'improved' | 'fixed';
/** 'admins' = the Super Admin (userType 1) of every CRM account. */
export type ReleaseAudience = 'all' | 'admins';
export type ReleaseStatus = 'draft' | 'published';

export interface ReleaseNotePayload {
  title: string;
  summary: string;
  /** One highlight per entry (stored one per line). */
  highlights: string[];
  category: ReleaseCategory;
  module?: string | null;
  mediaUrl?: string | null;
  mediaType?: 'image' | 'video' | null;
  route?: string | null;
  navKey?: string | null;
  tourKey?: string | null;
  audience: ReleaseAudience;
  showPopup: boolean;
  /** Create only: 'published' publishes straight away. */
  status?: ReleaseStatus;
}

/**
 * Tours that exist in the CRM (loancrm-frontend/src/app/admin/whats-new/
 * tour-registry.ts). A tour key typed here that the CRM doesn't know is
 * ignored there: the card just has no "Show me how" button.
 */
export const KNOWN_TOURS = [
  { label: 'Team Messenger: media sharing', value: 'messenger-media-v1' },
];

/** navKey = where the NEW tag goes: a CRM menu route or a header key. */
export const KNOWN_NAV_KEYS = [
  { label: 'Header: Team Messenger', value: 'messenger' },
  { label: 'Menu: Dashboard', value: 'dashboard' },
  { label: 'Menu: Enquiries', value: 'enquiries' },
  { label: 'Menu: Callbacks', value: 'callbacks' },
  { label: 'Menu: Leads', value: 'leads' },
  { label: 'Menu: Files', value: 'files' },
];

/**
 * Admin-portal side of What's New. Backend: /admin-release-notes
 * (BACKEND/eloanspro-node/controllers/releaseNotesController.js) — role 1
 * writes, role 2 can read. CRM users read published notes from
 * /release-notes.
 */
@Injectable({ providedIn: 'root' })
export class ReleaseNotesService {
  private readonly api = 'admin-release-notes';

  constructor(private serviceMeta: ServiceMeta) {}

  list(
    filters: { status?: ReleaseStatus | null; search?: string | null } = {},
  ) {
    const params: any = {};
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    return this.serviceMeta.httpGet(
      this.api,
      null,
      Object.keys(params).length ? params : undefined,
    );
  }

  get(id: number) {
    return this.serviceMeta.httpGet(`${this.api}/${id}`);
  }

  create(payload: ReleaseNotePayload) {
    return this.serviceMeta.httpPost(this.api, payload);
  }

  update(id: number, payload: ReleaseNotePayload) {
    return this.serviceMeta.httpPut(`${this.api}/${id}`, payload);
  }

  setStatus(id: number, status: ReleaseStatus) {
    return this.serviceMeta.httpPut(`${this.api}/${id}/status`, { status });
  }

  delete(id: number) {
    return this.serviceMeta.httpDelete(`${this.api}/${id}`);
  }
}
