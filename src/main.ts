import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { singleSpaAngular } from 'single-spa-angular';
import {
  SINGLE_SPA_PROPS,
  SingleSpaExtraProps,
} from './app/utils/single-spa-props';
import { UsersCreateComponent } from './app/users-create';
import { environment } from './environments/environment';
import { enableProdMode } from '@angular/core';

if(!environment.debug) {
  console.log = () => {};
}

if(environment.production) {
  enableProdMode();
}

export const { mount, unmount } = singleSpaAngular<SingleSpaExtraProps>({
  bootstrapApplication,
  rootComponent: UsersCreateComponent,
  appConfig,
  propsInjectionToken: SINGLE_SPA_PROPS,
});

// * LOCAL
// bootstrapApplication(UsersCreateComponent, appConfig)
//   .catch((err) => console.error(err));
