import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomePage } from './features/home/pages/home-page/home-page';
import { EquiposPage } from './features/equipos/pages/equipos-page/equipos-page';
import { JugadoresPage } from './features/jugadores/pages/jugadores-page/jugadores-page';
import { LoginPage } from './features/login/pages/login-page/login-page';
import { RegistroPage } from './features/registro/pages/registro-page/registro-page';
import { PanelPage } from './features/panel/pages/panel-page/panel-page';


const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'equipos', component: EquiposPage },
  { path: 'jugadores', component: JugadoresPage },
  { path: 'login', component: LoginPage },
  { path: 'registro', component: RegistroPage },
  {
    path: 'index_usuario',
    component: PanelPage,
    data: { titulo: 'Panel de usuario', tipo: 'normal' }
  },
  {
    path: 'index_administrador',
    component: PanelPage,
    data: { titulo: 'Panel de administrador', tipo: 'admin' }
  },
  {
    path: 'index_capitan',
    component: PanelPage,
    data: { titulo: 'Panel de capitán', tipo: 'capitan' }
  },
  {
    path: 'index_arbitro',
    component: PanelPage,
    data: { titulo: 'Panel de árbitro', tipo: 'arbitro' }
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
