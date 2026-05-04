import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FUNCTIONAL_ROLE, PROFILE, USER } from '../utils/constants';

@Injectable({ providedIn: 'root' })
export class UsersCreateService {
  constructor(private readonly http: HttpClient) {}

  createUser(data: any) {
    return this.http.post<any>(USER, data);
  }

  getPerfilesEmpresa(idEmpresa: number) {
    return this.http.get<any>(PROFILE + 'company/' + idEmpresa);
  }

  getFunctionalRoles(idPerfil: number) {
    return this.http.get<any>(FUNCTIONAL_ROLE + 'profile/' + idPerfil);
  }
}
