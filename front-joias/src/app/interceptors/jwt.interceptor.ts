import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpInterceptorFn,
  HttpHandlerFn
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Angular 15+ Functional Interceptor
export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  console.log('JWT Interceptor - URL:', req.url);
  console.log('JWT Interceptor - Token:', token ? 'Presente' : 'Ausente');

  // Clona a requisição para adicionar o novo header.
  // Adiciona o token de autorização se estiver disponível.
  if (token && req.url.startsWith('http://localhost:8080/api/') && !req.url.includes('/api/auth/')) {
    console.log('Adicionando token de autorização para:', req.url);
    
    const authReq = req.clone({
      setHeaders: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Headers da requisição:', authReq.headers.keys().map(key => `${key}: ${authReq.headers.get(key)}`));
    return next(authReq);
  }

  console.log('Requisição sem token ou fora do escopo da API:', req.url);
  return next(req);
};

// Se preferir usar interceptor baseado em classe (comentar o funcional acima se usar este)
/*
{{ ... }}
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();

    if (token && request.url.startsWith('http://localhost:8080/api/') && !request.url.includes('/api/auth/')) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    return next.handle(request);
  }
}
*/