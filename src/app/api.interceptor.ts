import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { getMimeType } from './utils/mime-type.util';
import { OCP_APIM_SUBSCRIPTION_KEY } from './utils/constants';
import { from, switchMap } from 'rxjs';

export const DOWNLOAD_FORMAT = new HttpContextToken<string | null>(() => null);

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const format = req.context.get(DOWNLOAD_FORMAT);
  const headersConfig: Record<string, string> = {
    Accept: getMimeType(format),
  };
 
  const msalbody = (window as any)['@utility_msalbody'];
 
  return from<string>(msalbody.getActiveToken()).pipe(
    switchMap((token) => {
      if (!token) {
        console.warn('No hay sesión activa, redirigir al login');
        return next(req);
      }
 
      headersConfig['Ocp-Apim-Subscription-Key'] = OCP_APIM_SUBSCRIPTION_KEY;
      headersConfig['Authorization'] = 'Bearer ' + token;
 
      const cloned = req.clone({ setHeaders: headersConfig });
 
      return next(cloned);
    }),
  );
};
