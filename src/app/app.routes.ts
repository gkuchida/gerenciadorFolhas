import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { EfetivosComponent } from './efetivos/efetivos.component';
import { CresComponent } from './cres/cres.component';
import { CmeivComponent } from './cmeiv/cmeiv.component';
import { PrprevComponent } from './prprev/prprev.component';
import { PaetjComponent } from './paetj/paetj.component';
import { decimoEfetivosComponent } from './decimo-efetivos/decimo-efetivos.component';
import { decimoCresComponent } from './decimo-efetivos/decimo-cres.component';
import { DecimoInativosComponent } from './decimo-inativos/decimo-inativos.component';
import { FeriasComponent } from './efetivos/ferias.component';
import { ComplefetivosComponent } from './complefetivos/complefetivos.component';
import { ComplprprevComponent } from './complprprev/complprprev.component';

export const routes: Routes = [
  { path: '', component: HomeComponent }, // rota principal
  { path: 'efetivos', component: EfetivosComponent },
  { path: 'cres', component: CresComponent },
  { path: 'cmeiv', component: CmeivComponent },
  { path: 'prprev', component: PrprevComponent },
  { path: 'paetj', component: PaetjComponent },
  { path: '13efetivos', component: decimoEfetivosComponent },
  { path: '13cres', component: decimoCresComponent },
  { path: '13prprev', component: DecimoInativosComponent },
  { path: 'ferias', component: FeriasComponent },
  { path: 'complativos', component: ComplefetivosComponent },
  { path: 'complprprev', component: ComplprprevComponent },
  
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
