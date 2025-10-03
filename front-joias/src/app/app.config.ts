import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
// Importe withInterceptors e o seu interceptor
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { NgxEchartsModule } from 'ngx-echarts';

import { routes } from './app.routes';
import { jwtInterceptor } from './interceptors/jwt.interceptor'; // Certifique-se que o caminho está correto

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimations(),
    importProvidersFrom(NgxEchartsModule.forRoot({
      echarts: () => import('echarts') // Importação dinâmica da biblioteca ECharts
    })),
    // Configurar o HttpClient para usar o interceptor JWT
    provideHttpClient(
      withFetch(), // Mantém a API Fetch se você a estiver usando para outras coisas
      withInterceptors([jwtInterceptor]) // Registra o seu interceptor
    )
  ]
};