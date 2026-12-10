import {
  Component,
  Input,
  EventEmitter,
  Output,
  forwardRef,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AbstractControl } from '@angular/forms';

import { NgIf } from '@angular/common';

import { addIcons } from 'ionicons';
import {
  create,
  ellipsisHorizontal,
  ellipsisVertical,
  eye,
  eyeOff,
  eyeOffOutline,
  eyeOutline,
  helpCircle,
  mailOutline,
  personCircle,
  personOutline,
  search,
  star,
} from 'ionicons/icons';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
  standalone: true,
  imports: [ NgIf],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor {
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() icon?: string;
  @Input() color?: string = 'dark';
  @Input() clearInput?: boolean = false;
  @Input() readonly = false;
  @Input() control?: AbstractControl | null; // 👈 link to form control for errors
  @Output() iconClick = new EventEmitter<void>();
  value: any = '';

  // ControlValueAccessor callbacks
  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor() {
    /**
     * Any icons you want to use in your application
     * can be registered in app.component.ts and then
     * referenced by name anywhere in your application.
     */
    addIcons({
      create,
      ellipsisHorizontal,
      ellipsisVertical,
      helpCircle,
      personCircle,
      search,
      star,
      eyeOutline,
      eyeOffOutline,
      eye,
      eyeOff,
      mailOutline,
      personOutline,
    });
  }
  handleInput(event: any) {
    const val = event.detail.value;
    this.value = val;
    this.onChange(val);
    this.onTouched();
  }

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {}
  onIconClick(event: Event) {
    event.stopPropagation(); // prevent ion-item click if needed
    this.iconClick.emit();
  }
}
