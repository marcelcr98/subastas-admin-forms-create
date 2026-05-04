import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { UsersCreateService } from '../../services/user-create.service';
import { Profile } from './model/profile';
import { FunctionalRoles } from './model/functional-role';
import { environment } from "../../../environments/environment";

@Component({
  selector: 'app-user-step2',
  imports: [CommonModule, ReactiveFormsModule, NzFormModule, NzInputModule, NzSelectModule, NzCheckboxModule],
  templateUrl: './step2.component.html',
  styleUrl: './step2.component.scss',
})
export class UserStep2Component implements OnInit {
  @Input() step2!: FormGroup;
  @Input() idEmpresa: number = 0;

  imgUrl = environment.IMG_URL;

  profiles = signal<Profile[]>([]);
  roles = signal<FunctionalRoles[]>([]);
  opciones: any[] = [];
  rolesPorPerfil = new Map<number, FunctionalRoles[]>();

  opcionesMap: Record<number, { id: number; nombre: string }[]> = {
    // * Administrador
    1: [
      { id: 4, nombre: 'ROLES EMPRESARIALES' },
      { id: 5, nombre: 'PERFILES' },
      { id: 1, nombre: 'EMPRESAS' },
      { id: 6, nombre: 'USUARIOS' },
      { id: 3, nombre: 'GRUPOS EMPRESARIALES' },
      { id: 7, nombre: 'ROLES FUNCIONALES' },
    ],
    // * Subastador
    2: [{ id: 8, nombre: 'CONSULTA SUBASTAS' }],
    // * Postor
    3: [
      { id: 9, nombre: 'CONSULTA SUBASTAS' },
      { id: 10, nombre: 'CONSULTA OFERTAS' },
    ],
    // * Auditor
    4: [
      { id: 11, nombre: 'REPORTE DE AUDITORIA' },
      { id: 12, nombre: 'REPORTE USUARIOS' },
      { id: 13, nombre: 'REPORTE SUBASTA' },
      { id: 14, nombre: 'DETALLE DE SUBASTAS' },
    ],
  };

  selected = new Set<string>();

  private readonly userService: UsersCreateService = inject(UsersCreateService);

  get perfiles(): FormControl {
    return this.step2.get('idsPerfiles') as FormControl;
  }

  get rolesControl(): FormControl {
    return this.step2.get('idsRolesFuncionales') as FormControl;
  }

  ngOnInit(): void {
    document.documentElement.style.setProperty(
      '--image-url', `url(${this.imgUrl}alert-rhombus.svg)`
    );

    this.inicializeDataPerfiles();
    this.perfiles.valueChanges.subscribe((selectedIds: number[]) => {
      this.deleteProfile(selectedIds);
      this.addProfile(selectedIds);

      if (selectedIds.length === 0) {
        this.rolesPorPerfil.clear();
        this.roles.set([]);
        this.rolesControl.setValue([], { emitEvent: false });
        this.selected.clear();
        this.opciones = [];
        return;
      }
      this.actualizarRoles(this.rolesPorPerfil, selectedIds);
    });

    this.rolesControl.valueChanges.subscribe((selectedRoles: number[]) => {
      if (!selectedRoles || selectedRoles.length === 0) {
        this.selected.clear();
        this.opciones = [];
        return;
      }
      const opcionesFinales: any[] = [];
      selectedRoles.forEach((roleId) => {
        for (const [perfilId, roles] of this.rolesPorPerfil.entries()) {
          const encontrado = roles.find((r) => r.idRolfuncional === roleId);

          if (encontrado) {
            opcionesFinales.push({
              perfilId,
              opciones: encontrado.opcionesSeleccionadas,
            });
            break;
          }
        }
      });

      this.onRolesSelectedMultiple(opcionesFinales);
    });
  }

  deleteProfile(selectedIds: number[]){
    const rolesActuales = this.rolesControl.value ?? [];
    const perfilesEliminar = [...this.rolesPorPerfil.keys()].filter((id) => !selectedIds.includes(id));
  
    perfilesEliminar.forEach((perfilId) => {
      const rolesDelPerfil = this.rolesPorPerfil.get(perfilId) ?? [];
      const nuevosRoles = rolesActuales.filter((rid: number) => !rolesDelPerfil.some((r) => r.idRolfuncional === rid));
      this.rolesControl.setValue(nuevosRoles, { emitEvent: false });
      rolesDelPerfil.forEach((rol) => {
        rol.opcionesSeleccionadas.forEach((op) => {
          this.selected.delete(this.key(op.idOpcion, op.idAccion));
        });
      });
      this.rolesPorPerfil.delete(perfilId);
    });
  }

  addProfile(selectedIds: number[]){
    const nuevosPerfiles = selectedIds.filter((id) => !this.rolesPorPerfil.has(id));
    nuevosPerfiles.forEach((perfilId) => {
      this.userService.getFunctionalRoles(perfilId).subscribe({
        next: (res: any[]) => {
          const roles = res
            .filter((x) => x.estado == 1)
            .map((c) => ({
              idRolfuncional: c.idRolFuncional,
              nombreRol: c.nombre,
              opcionesSeleccionadas: c.opciones,
            }));

          this.rolesPorPerfil.set(perfilId, roles);
          this.actualizarRoles(this.rolesPorPerfil, selectedIds);
        },
      });
    });
  }

  onRolesSelectedMultiple(list: { perfilId: number; opciones: any[] }[]) {
    if (!list || list.length === 0) {
      this.selected.clear();
      this.opciones = [];
      return;
    }

    this.selected.clear();

    const perfilesIds = list.map((x) => x.perfilId);
    const perfilesSeleccionados = (this.profiles() as any[]).filter((x) => perfilesIds.includes(x.id));
    const opcionesFinales: any[] = [];

    perfilesSeleccionados.forEach((perfil) => {
      const opcionesDelRolEmpresarial = this.opcionesMap?.[perfil.idRolEmpresarial] || [];

      opcionesDelRolEmpresarial.forEach((op) => {
        if (!opcionesFinales.some((o) => o.id === op.id)) {
          opcionesFinales.push(op);
        }
      });
    });

    const accionesBase = ['Visualizar', 'Crear', 'Editar', 'Habilitar/Deshabilitar'];

    this.opciones = opcionesFinales.map((op) => ({
      titulo: op.nombre,
      id: op.id,
      acciones: accionesBase.map((nombre, i) => ({
        uid: `${op.id}-${i + 1}`,
        idOpcion: op.id,
        tipoAccion: i + 1,
        nombre,
      })),
    }));

    list.forEach((item) => {
      item.opciones.forEach((op) => {
        this.selected.add(this.key(op.idOpcion, op.idAccion));
      });
    });

    this.opciones = this.opciones.filter((grupo) =>
      (grupo.acciones as any[]).some((acc) => this.selected.has(this.key(acc.idOpcion, acc.tipoAccion))),
    );
  }

  private key(idOpcion: number, idAccion: number) {
    return `${idOpcion}_${idAccion}`;
  }

  isChecked({ idOpcion, idAccion }: { idOpcion: number; idAccion: number }) {
    return this.selected.has(this.key(idOpcion, idAccion));
  }

  private actualizarRoles(rolesPorPerfil: Map<number, FunctionalRoles[]>, selectedIds: number[]): void {
    const nuevosRoles = selectedIds
      .flatMap((id) => rolesPorPerfil.get(id) || [])
      .filter((role, index, self) => index === self.findIndex((r) => r.idRolfuncional === role.idRolfuncional));

    this.roles.set(nuevosRoles);
  }

  private inicializeDataPerfiles(): void {
    console.log('inicializeDataPerfiles');

    this.userService.getPerfilesEmpresa(this.idEmpresa).subscribe({
      next: (res) => {
        console.log('RESULTS getPerfilesEmpresa -> ', res);
        this.profiles.set(
          res.map((p: any) => ({
            id: p.id,
            nombre: p.nombre,
            idRolEmpresarial: p.idRolEmpresarial,
          })),
        );
      },
      error: (err) => {
        console.error('Error al cargar perfiles', err);
      },
    });
  }
}
