import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Navbar } from './shared/components/navbar/navbar';
import { HomePage } from './features/home/pages/home-page/home-page';
import { Footer } from './shared/components/footer/footer';
import { EquiposPage } from './features/equipos/pages/equipos-page/equipos-page';
import { JugadoresPage } from './features/jugadores/pages/jugadores-page/jugadores-page';
import { LoginPage } from './features/login/pages/login-page/login-page';
import { RegistroPage } from './features/registro/pages/registro-page/registro-page';
import { PanelPage } from './features/panel/pages/panel-page/panel-page';
import { SesionUsuario } from './shared/components/sesion-usuario/sesion-usuario';

@NgModule({
  declarations: [
    App,
    Navbar,
    HomePage,
    Footer,
    EquiposPage,
    JugadoresPage,
    LoginPage,
    RegistroPage,
    PanelPage,
    SesionUsuario
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners()
  ],
  bootstrap: [App]
})
export class AppModule { }
