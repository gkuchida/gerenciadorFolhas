import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule, RouterModule]
})
export class HomeComponent {
  folhas = [
    {tipo: 'Folha NORMAL', nome: 'Folha 04 - PAE/TJ', rota: 'paetj', cor: '#007bff'},
    {tipo: 'Folha NORMAL', nome: 'Folha 19 - CMEIV', rota: 'cmeiv', cor: '#28a745'},
    {tipo: 'Folha NORMAL', nome: 'Folha 24 - CRES', rota: 'cres', cor: '#17a2b8'},
    {tipo: 'Folha NORMAL', nome: 'Folha 25 - PRPREV', rota: 'prprev', cor: '#ffc107'},
    {tipo: 'Folha NORMAL', nome: 'Folha 27 - Efetivos', rota: 'efetivos', cor: '#dc3545'},
    {tipo: 'Folha NORMAL', nome: 'Folha 28 - Férias', rota: 'ferias', cor: '#6f42c1'},
    {tipo: 'Folha DÉCIMO', nome: 'Folha 23 - 13º salário CRES', rota: '13cres', cor: '#20c997'},
    {tipo: 'Folha DÉCIMO', nome: 'Folha 29 - 13º salário PRPREV', rota: '13prprev', cor: '#fd7e14'},
    {tipo: 'Folha DÉCIMO', nome: 'Folha 30 - 13º salário Efetivos', rota: '13efetivos', cor: '#e83e8c'},
    {tipo: 'Folha COMPLEMENTAR', nome: 'Complementar Ativos', rota: 'complativos', cor: '#343a40'},
    {tipo: 'Folha COMPLEMENTAR', nome: 'Complementar Inativos', rota: 'complprprev', cor: '#6610f2'}    
  ];

  tiposFolhas = ['Folha NORMAL', 'Folha DÉCIMO', 'Folha COMPLEMENTAR'];
}

