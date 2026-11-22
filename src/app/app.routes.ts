import { Routes } from '@angular/router';

import { autenticadoGuard, invitadoGuard, rolGuard } from './core/guards/guards';

/** Las páginas se cargan bajo demanda (lazy loading) para que la app inicie rápido. */
export const routes: Routes = [
  { path: '', title: 'Foro · Comunidad en línea', loadComponent: () => import('./pages/inicio/inicio.component').then((m) => m.InicioComponent) },

  // Autenticación
  { path: 'login', title: 'Ingresar · Foro', canActivate: [invitadoGuard], loadComponent: () => import('./pages/auth/login/login.component').then((m) => m.LoginComponent) },
  { path: 'registro', title: 'Crear cuenta · Foro', canActivate: [invitadoGuard], loadComponent: () => import('./pages/auth/registro/registro.component').then((m) => m.RegistroComponent) },
  { path: 'recuperar', title: 'Recuperar contraseña · Foro', loadComponent: () => import('./pages/auth/recuperar/recuperar.component').then((m) => m.RecuperarComponent) },
  { path: 'perfil', title: 'Mi perfil · Foro', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/perfil/perfil.component').then((m) => m.PerfilComponent) },

  // Foro
  { path: 'categorias', title: 'Categorías · Foro', loadComponent: () => import('./pages/categorias/categorias.component').then((m) => m.CategoriasComponent) },
  { path: 'categorias/:id', title: 'Categoría · Foro', loadComponent: () => import('./pages/categoria-detalle/categoria-detalle.component').then((m) => m.CategoriaDetalleComponent) },
  { path: 'buscar', title: 'Buscar · Foro', loadComponent: () => import('./pages/buscar/buscar.component').then((m) => m.BuscarComponent) },
  { path: 'temas/nuevo', title: 'Publicar tema · Foro', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/tema-form/tema-form.component').then((m) => m.TemaFormComponent) },
  { path: 'temas/:id/editar', title: 'Editar tema · Foro', canActivate: [autenticadoGuard], loadComponent: () => import('./pages/tema-form/tema-form.component').then((m) => m.TemaFormComponent) },
  { path: 'temas/:id', title: 'Tema · Foro', loadComponent: () => import('./pages/tema-detalle/tema-detalle.component').then((m) => m.TemaDetalleComponent) },

  // Moderación (MODERADOR y ADMIN) y administración (ADMIN)
  { path: 'moderacion', title: 'Moderación · Foro', canActivate: [rolGuard], data: { roles: ['MODERADOR', 'ADMIN'] }, loadComponent: () => import('./pages/moderacion/moderacion.component').then((m) => m.ModeracionComponent) },
  { path: 'admin', title: 'Administración · Foro', canActivate: [rolGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent) },

  { path: '**', title: 'Página no encontrada · Foro', loadComponent: () => import('./pages/no-encontrado/no-encontrado.component').then((m) => m.NoEncontradoComponent) },
];
