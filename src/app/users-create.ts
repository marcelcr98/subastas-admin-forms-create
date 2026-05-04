import { Component, inject, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule, FormControl } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { UsersCreateService } from './services/user-create.service';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { UserStep1Component } from './components/step1/step1.component';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { navigateToUrl } from 'single-spa';
import { NzNotificationComponent, NzNotificationService } from 'ng-zorro-antd/notification';
import { UserStep2Component } from './components/step2/step2.component';
import { NzFlexDirective } from 'ng-zorro-antd/flex';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-users-create',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzStepsModule,
    UserStep1Component,
    UserStep2Component,
    NzIconModule,
    NzFlexDirective,
  ],
  templateUrl: './users-create.html',
  styleUrls: ['./users-create.scss'],
  animations: [
    trigger('stepAnimation', [
      state(
        'hidden',
        style({
          opacity: 0,
          transform: 'translateX(-30px)',
          position: 'absolute',
        }),
      ),
      state(
        'visible',
        style({
          opacity: 1,
          transform: 'translateX(0)',
          position: 'relative',
        }),
      ),
      transition('hidden <=> visible', animate('300ms ease')),
    ]),
    trigger('progressAnimation', [
      state('0', style({ width: '{{step1Width}}%' }), {
        params: { step1Width: 50 },
      }),
      state('1', style({ width: '{{step2Width}}%' }), {
        params: { step2Width: 100 },
      }),
      transition('0 => 1', [animate('500ms ease-out')]),
      transition('1 => 0', [animate('500ms ease-in')]),
    ]),
  ],
})
export class UsersCreateComponent implements OnInit {
  imgUrl = environment.IMG_URL;

  currentStep = 0;
  form: FormGroup;
  idEmpresa: number = 0;

  private readonly userService: UsersCreateService = inject(UsersCreateService);
  private readonly notification: NzNotificationService = inject(NzNotificationService);

  @ViewChild('successNotification', { static: true })
  successNotification!: TemplateRef<{
    $implicit: NzNotificationComponent;
    data: any;
  }>;

  @ViewChild('warningNotification', { static: true })
  warningNotification!: TemplateRef<{
    $implicit: NzNotificationComponent;
    data: any;
  }>;

  usuarioCreado: string = '';
  passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,}$/;

  constructor(private readonly fb: FormBuilder) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.(com|pe|edu)$/;

    this.form = this.fb.group({
      step1: this.fb.group({
        nombres: [
          '',
          {
            validators: [Validators.required],
            // updateOn: 'blur', // * valida cuando el input pierde foco
          },
        ],
        apellidoPaterno: [
          '',
          {
            validators: [Validators.required],
          },
        ],
        apellidoMaterno: [
          '',
          {
            validators: [],
          },
        ],
        cargo: [''],
        tipoDocumento: [null, Validators.required],
        numeroDocumento: ['', [Validators.required, Validators.pattern(/^\d*$/), Validators.maxLength(11)]],
        usuarioPortal: ['', [Validators.required, Validators.pattern(emailRegex), Validators.maxLength(50)]],
        password: [
          '',
          {
            validators: [Validators.required, Validators.pattern(this.passwordRegex)],
          },
        ],
        correoAlternativo: ['', [Validators.email, Validators.pattern(emailRegex), Validators.maxLength(50)]],
        usuarioErp: [''],
        telefono: [''],
        anexo: [''],
        aCorreoPrincipal: [false],
        aCorreoAlternativo: [false],
        correoUsuario: [''],
        estado: [{ value: true, disabled: true }],
      }),
      step2: this.fb.group({
        idsPerfiles: [[], Validators.required],
        idsRolesFuncionales: [[], Validators.required],
      }),
    });
  }

  ngOnInit(): void {
    const utility = (window as any)['@utility'];
    const companyData = utility.getCompanyData();
    if (companyData?.id) {
      this.idEmpresa = companyData.id;
    }
    utility.updateContext({
      contextPath: 'Usuarios',
      contextPathTitle: 'Crear Usuario',
      contextTitle: 'Creación de Usuario',
      contextDescription:
        'Complete la información y haga clic en guardar para culminar el registro del usuario dentro de la empresa e-Business Interchange Zone S.A.C.',
      contextImage: this.imgUrl + 'usuario.svg',
    });

    this.handleTipoDocumentoChanges();
  }

  get step1(): FormGroup {
    return this.form.get('step1') as FormGroup;
  }

  get step2(): FormGroup {
    return this.form.get('step2') as FormGroup;
  }

  get canProceed(): boolean {
    return this.currentStep === 0 ? this.step1.valid : this.step2.valid;
  }

  private handleTipoDocumentoChanges() {
    const tipoDocumentoCtrl = this.step1.get('tipoDocumento');
    const codigoCtrl = this.step1.get('numeroDocumento');

    if (!tipoDocumentoCtrl || !codigoCtrl) return;

    tipoDocumentoCtrl.valueChanges.subscribe((tipo) => {
      const tipoValor = typeof tipo === 'string' ? tipo.toUpperCase() : '';

      codigoCtrl.reset();
      codigoCtrl.clearValidators();

      let maxLen = 0;
      if (tipoValor === 'RUC') {
        maxLen = 11;
        codigoCtrl.setValidators([Validators.required, Validators.pattern(/^\d*$/), Validators.minLength(11), Validators.maxLength(11)]);
      } else if (tipoValor === 'DNI') {
        maxLen = 8;
        codigoCtrl.setValidators([Validators.required, Validators.pattern(/^\d*$/), Validators.minLength(8), Validators.maxLength(8)]);
      } else {
        codigoCtrl.setValidators([Validators.required]);
      }

      codigoCtrl.updateValueAndValidity();

      const input = document.getElementById('numeroDocumento') as HTMLInputElement;
      if (input && maxLen > 0) {
        input.maxLength = maxLen;
      }
    });
  }

  next() {
    if (this.currentStep === 0) {
      return this.handleStep(this.step1, () => (this.currentStep = 1));
    } else if (this.currentStep === 1) {
      return this.handleStep(this.step2, () => this.submitUser());
    }
  }

  private handleStep(formGroup: FormGroup, onValid: () => void) {
    if (formGroup.valid) {
      onValid();
    } else {
      this.markFormGroupTouched(formGroup);
    }
  }

  private submitUser() {
    const msalbody = (window as any)['@utility_msalbody'];
    const correoUsuario = msalbody.getCorreo() ?? '-';

    const { step1, step2 } = this.form.getRawValue();

    const newUser = {
      ...step1,
      ...step2,
      aCorreoAlternativo: step1.aCorreoAlternativo ? 1 : 0,
      aCorreoPrincipal: step1.aCorreoPrincipal ? 1 : 0,
      correoUsuario,
      estado: step1.estado ? 1 : 0,
      idEmpresa: this.idEmpresa,
    };

    this.userService.createUser(newUser).subscribe({
      next: () => {
        this.usuarioCreado = newUser.nombres;
        this.showSuccessNotification();
        this.form.reset({}, { emitEvent: false });

        setTimeout(() => navigateToUrl('/admin/views/users'), 1500);
      },
      error: (error) => {
        this.showWarningNotification(error.error.message);
      },
    });
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      if (control instanceof FormControl) {
        control.markAsTouched();
        control.updateValueAndValidity({ onlySelf: true }); // * Solo para el control de la iteracion actual
      } else if (control instanceof FormGroup) {
        this.markFormGroupTouched(control); // * recursion para subgrupos
      }
    });
  }

  back() {
    if (this.currentStep === 0) {
      navigateToUrl('/admin/views/users');
    } else if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  showSuccessNotification(): void {
    this.notification.blank('', this.successNotification, {
      nzDuration: 5000,
      nzPlacement: 'top',
      nzStyle: {
        width: '700px',
        margin: '0 auto',
        background: '#2d5830',
        color: 'white',
        padding: '7px 24px',
      },
      nzData: {},
      nzClass: 'custom-notification',
    });
  }

  showWarningNotification(message: string): void {
    this.notification.blank('', this.warningNotification, {
      nzDuration: 5000,
      nzPlacement: 'top',
      nzStyle: {
        width: '700px',
        margin: '0 auto',
        background: '#928820',
        color: 'white',
        padding: '7px 24px',
      },
      nzData: {
        message,
      },
      nzClass: 'custom-notification',
    });
  }
}
