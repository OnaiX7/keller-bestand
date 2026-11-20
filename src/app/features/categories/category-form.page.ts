import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  FALLBACK_CATEGORY_EMOJI,
  MAX_CATEGORY_NAME_LENGTH,
} from '../../core/constants/app.constants';
import { CategoryRepository } from '../../core/repositories/category.repository';
import { NavigationService } from '../../core/services/navigation.service';
import { notBlank } from '../../shared/forms/not-blank.validator';
import { EmojiPickerComponent } from '../../shared/ui/emoji-picker/emoji-picker.component';
import { NoticeComponent } from '../../shared/ui/notice/notice.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

/** Create or edit a category: a name plus an emoji chosen from the offline emoji picker. */
@Component({
  selector: 'app-category-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    NoticeComponent,
    EmojiPickerComponent,
  ],
  templateUrl: './category-form.page.html',
  styleUrl: './category-form.page.scss',
})
export class CategoryFormPage implements OnInit {
  /** Route parameter; absent when creating a new category. */
  readonly id = input<string>();

  private readonly categoryRepository = inject(CategoryRepository);
  private readonly navigation = inject(NavigationService);

  protected readonly maxNameLength = MAX_CATEGORY_NAME_LENGTH;

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(MAX_CATEGORY_NAME_LENGTH)],
    }),
    emoji: new FormControl(FALLBACK_CATEGORY_EMOJI, {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly loadStatus = signal<LoadStatus>('loading');
  protected readonly pickerOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly categoryId = computed(() => {
    const id = Number(this.id());
    return Number.isInteger(id) && id > 0 ? id : null;
  });
  protected readonly isEditMode = computed(() => this.id() !== undefined);

  async ngOnInit(): Promise<void> {
    if (!this.isEditMode()) {
      this.loadStatus.set('ready');
      return;
    }
    await this.loadCategory();
  }

  protected selectEmoji(emoji: string): void {
    this.form.controls.emoji.setValue(emoji);
    this.pickerOpen.set(false);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    try {
      const draft = this.form.getRawValue();
      const categoryId = this.categoryId();
      if (this.isEditMode() && categoryId !== null) {
        await this.categoryRepository.update(categoryId, draft);
      } else {
        await this.categoryRepository.add(draft);
      }
      this.navigation.goBack();
    } catch {
      this.errorMessage.set('Die Art konnte nicht gespeichert werden.');
      this.saving.set(false);
    }
  }

  protected cancel(): void {
    this.navigation.goBack();
  }

  private async loadCategory(): Promise<void> {
    const categoryId = this.categoryId();
    if (categoryId === null) {
      this.loadStatus.set('not-found');
      return;
    }
    try {
      const category = await this.categoryRepository.getById(categoryId);
      if (!category) {
        this.loadStatus.set('not-found');
        return;
      }
      this.form.patchValue(category);
      this.loadStatus.set('ready');
    } catch {
      this.loadStatus.set('error');
    }
  }
}
