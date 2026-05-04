import { environment } from '../../environments/environment';

const BASE_URL = environment.BASE_URL;
export const OCP_APIM_SUBSCRIPTION_KEY: string = environment.OCP_APIM_SUBSCRIPTION_KEY;

export const USER: string = BASE_URL + 'administradorempresa/users/'
export const PROFILE: string = BASE_URL + 'administradorrolempresarial/profiles/'
export const FUNCTIONAL_ROLE: string = BASE_URL + 'administradorrolfuncional/functional-roles/'

// * LOCAL
// export const USER: string = BASE_URL + 'users/';
// export const PROFILE: string = 'https://subastas-api-dev-001.azure-api.net/administradorrolempresarial/profiles/';
// export const FUNCTIONAL_ROLE: string = 'https://subastas-api-dev-001.azure-api.net/administradorrolfuncional/functional-roles/';
