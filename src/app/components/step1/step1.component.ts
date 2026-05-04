import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { SanitizeInputDirective } from '../../directives/sanitize-input.directive';
import { environment } from "../../../environments/environment";

@Component({
  selector: 'app-user-step1',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzIconModule,
    NzCheckboxModule,
    NzSwitchModule,
    SanitizeInputDirective,
  ],
  templateUrl: './step1.component.html',
  styleUrl: './step1.component.scss',
})
export class UserStep1Component implements OnInit{
  imgUrl = environment.IMG_URL;

  @Input() step1!: FormGroup;
  tiposDoc = ['RUC', 'DNI'];

  ngOnInit(){
    document.documentElement.style.setProperty(
      '--image-url', `url(${this.imgUrl}alert-rhombus.svg)`
    );
  }
}
