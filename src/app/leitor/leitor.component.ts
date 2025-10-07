import { Component } from '@angular/core';

interface Leitor {
  credito: string;
  manutencao: string;
  calculo: string;
}

@Component({
  selector: 'app-leitor',
  templateUrl: './leitor.component.html',
  styleUrls: ['./leitor.component.css']
})
export class LeitorComponent {

  // 1. Variável que armazenará os dados extraídos.
  // Ela será exibida no template.
  dadosParaExibir: Leitor = {
    credito: 'Aguardando processamento...',
    manutencao: 'Aguardando processamento...',
    calculo: 'Aguardando processamento...'
  };

  // --- Funções de Processamento ---

  // Simula a leitura do arquivo TXT e o início do processo
  simularLeituraDoArquivo() {
    // Conteúdo do seu arquivo TXT (como exemplo)
    const textoDoArquivo = `
      Relatório
      Efetivos
      Data Credito: 01/05/2025
      Data Manutenção: 05/05/2025
      Data Calculo: 10/05/2025
      Outro Tópico
    `;

    this.extrairDadosEfetivos(textoDoArquivo);
  }

  extrairDadosEfetivos(texto: string) {
    const dados: Leitor = {
      credito: 'Não encontrado',
      manutencao: 'Não encontrado',
      calculo: 'Não encontrado'
    };

    // Lógica de Regex para encontrar o bloco "Efetivos"
    const regexBloco = /Efetivos\s*([\s\S]*?)(?=\n\s*[A-Z]|$)/;
    const matchBloco = texto.match(regexBloco);

    if (matchBloco && matchBloco[1]) {
      const blocoEfetivos = matchBloco[1];

      // Extrai os valores específicos e atualiza o objeto 'dados'
      dados.credito = this.extrairValor(blocoEfetivos, /Data Credito:\s*(.*)/i);
      dados.manutencao = this.extrairValor(blocoEfetivos, /Data Manutenção:\s*(.*)/i);
      dados.calculo = this.extrairValor(blocoEfetivos, /Data Calculo:\s*(.*)/i);
    }

    // 2. A Mágica: Atualiza a propriedade do componente,
    // e o Angular automaticamente atualiza a tela (template)
    this.dadosParaExibir = dados;
  }

  // Função auxiliar (a mesma de antes)
  extrairValor(bloco: string, regex: RegExp): string {
    const match = bloco.match(regex);
    return match ? match[1].trim() : 'Não encontrado';
  }
}