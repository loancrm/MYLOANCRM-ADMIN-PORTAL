import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { SelectButtonModule } from 'primeng/selectbutton';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { ReleaseNotesComponent } from './release-notes.component';
import { ReleaseNoteFormComponent } from './release-note-form/release-note-form.component';

const routes: Routes = [
  { path: '', component: ReleaseNotesComponent },
  { path: 'create', component: ReleaseNoteFormComponent },
  { path: 'edit/:id', component: ReleaseNoteFormComponent },
];

@NgModule({
  declarations: [ReleaseNotesComponent, ReleaseNoteFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    InputTextareaModule,
    CheckboxModule,
    TooltipModule,
    SelectButtonModule,
    DropdownModule,
    TableModule,
    RouterModule.forChild(routes),
  ],
})
export class ReleaseNotesModule {}
