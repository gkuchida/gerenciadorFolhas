import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';

// Usando a importação modular para a biblioteca XLSX
import * as XLSX from 'xlsx';

interface ComparisonResult {
  campo: string;
  sistema: string;
  excel: string;
  divergencia: boolean;
}

@Component({
  selector: 'app-complprprev',
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './complprprev.component.html',
  styleUrls: ['./complprprev.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplprprevComponent {
   // Variáveis de Estado (Sinais)
   dataEnviadaPeloCliente = signal('');
   dataCreditoCliente = signal('');
   mes = signal('');
   //dataFinalManutencao = signal('');
   dataExecucaoCalculo = signal('');
   dataDeCredito = signal('');
   //dataReinicioManutencao = signal('');
   //dataDeCreditoDaConsignataria = signal('');
   
   excelData = signal<string[]>([]); // Dados da primeira linha de dados do Excel (datas)
   comparisonResults = signal<ComparisonResult[]>([]); // Resultados da comparação
   isComparing = signal(false);
   errorMessage = signal('');
 
   // Computed para contar as divergências
   totalDivergencias = computed(() => {
     return this.comparisonResults().filter(r => r.divergencia).length;
   });
 
   // Mapeamento de Colunas do Excel (base 0: K=10, L=11, M=12, N=13, O=14)
   private columnMap: { [key: string]: { systemField: string, excelIndex: number } } = {
     //'Data final manutenção': { systemField: 'dataFinalManutencao', excelIndex: 10 }, // K
     'Data execução cálculo': { systemField: 'dataExecucaoCalculo', excelIndex: 11 }, // L
     //'Data reinicio manutenção': { systemField: 'dataReinicioManutencao', excelIndex: 12 }, // M
     'Data de crédito': { systemField: 'dataDeCredito', excelIndex: 13 }, // N
     //'Data de crédito da Consignataria': { systemField: 'dataDeCreditoDaConsignataria', excelIndex: 14 } // O
   };
 
   /**
    * Função principal acionada na mudança do campo de data base.
    */
   processarData(event: any): void {
     this.errorMessage.set('');
     this.comparisonResults.set([]); // Limpa resultados anteriores
     const dataString = event.target.value; // Pega o valor da data (formato 'YYYY-MM-DD')
 
     if (!dataString) {
       this.limparCampos();
       return;
     }
 
     const partes = dataString.split('-');
     // new Date(ano, mês_base_zero, dia)
     const dataBase = new Date(parseInt(partes[0]), parseInt(partes[1]) - 1, parseInt(partes[2]));
 
     if (isNaN(dataBase.getTime())) {
       this.limparCampos();
       return;
     }
 
     // --- 1. Preenchimento Simples ---
 
     // Campo "Mês"
     this.mes.set(this.formatarMes(dataBase));
 
     // Campos com a data inserida
     //this.dataFinalManutencao.set(dataString);
     this.dataExecucaoCalculo.set(dataString);
 
     // --- 2. Cálculo do Último Dia Útil ---
 
     const ultimoDiaUtil = this.calcularUltimoDiaUtil(dataBase);
     const ultimoDiaUtilString = this.formatarData(ultimoDiaUtil); // Formato YYYY-MM-DD
 
     // Campos com o último dia útil
     this.dataDeCredito.set(ultimoDiaUtilString);
     //this.dataReinicioManutencao.set(ultimoDiaUtilString);
 //    this.dataDeCreditoDaConsignataria.set(ultimoDiaUtilString);
   }
   
   /**
    * Converte o valor numérico de data do Excel (baseado em 1900-01-01) para uma string YYYY-MM-DD.
    * CORRIGIDO: Adiciona um offset de 12 horas para corrigir o problema de fuso horário.
    */
   private excelDateToJSDate(excelSerial: number): string {
     if (typeof excelSerial !== 'number' || excelSerial <= 0) {
       return ''; // Retorna vazio se não for um número válido
     }
     
     // 25569 = Dias entre 1900-01-01 e 1970-01-01 (fator de conversão)
     const utcDays = excelSerial - 25569;
     const msPerDay = 24 * 60 * 60 * 1000;
     
     // Calcula o tempo em milissegundos
     const totalMs = utcDays * msPerDay;
 
     // Adiciona 12 horas em milissegundos para garantir que a data não retroceda no fuso horário local.
     const twelveHoursInMs = 12 * 60 * 60 * 1000;
 
     const dateWithOffset = new Date(totalMs + twelveHoursInMs);
     
     // Formata para 'YYYY-MM-DD'
     return this.formatarData(dateWithOffset);
   }
 
   /**
    * Lida com a mudança de arquivo, lê o Excel e armazena os dados da primeira linha.
    */
   onFileChange(event: any): void {
     this.errorMessage.set('');
     this.comparisonResults.set([]);
     this.excelData.set([]);
     
     if (!XLSX || typeof XLSX.read !== 'function') {
       this.errorMessage.set('Erro crítico: O módulo XLSX (Excel) não foi carregado corretamente pelo seu ambiente.');
       return;
     }
 
     const file = event.target.files[0];
     if (!file) return;
 
     const reader = new FileReader();
 
     reader.onload = (e: any) => {
       try {
         const data = new Uint8Array(e.target.result);
         const workbook = XLSX.read(data, { type: 'array' });
         
         const sheetName = workbook.SheetNames[0];
         const worksheet = workbook.Sheets[sheetName];
 
         const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
 
         // Esperamos pelo menos 3 linhas (para ter a Linha 3 de dados)
         if (jsonData.length < 3) {
           this.errorMessage.set('O arquivo Excel não possui a linha 3 de dados para comparação.');
           return;
         }
 
         // A linha de DADOS solicitada é a linha 3, que corresponde ao índice 2
         const dataRow = jsonData[2]; 
         
         const extractedDates: string[] = [];
         
         // Itera sobre o mapeamento, extraindo as datas e convertendo
         Object.values(this.columnMap).forEach(mapping => {
           // Garante que o valor da célula não seja nulo ou indefinido antes de tentar ler
           const excelSerialDate = dataRow[mapping.excelIndex];
           extractedDates.push(this.excelDateToJSDate(excelSerialDate));
         });
 
         this.excelData.set(extractedDates);
         
       } catch (error) {
         console.error('Erro ao ler o arquivo Excel:', error);
         this.errorMessage.set('Ocorreu um erro ao processar o arquivo Excel. Verifique se é um formato .xlsx válido e se as colunas K, L, M, N, O contêm datas.');
       }
     };
 
     reader.readAsArrayBuffer(file);
   }
 
   /**
    * Executa a comparação das datas do sistema com as datas extraídas do Excel.
    */
   compararDatas(): void {
     this.errorMessage.set('');
     this.comparisonResults.set([]);
     this.isComparing.set(true);
 
     if (!this.dataEnviadaPeloCliente() || !this.excelData().length) {
       this.errorMessage.set('Preencha a Data Base e anexe o Excel antes de comparar.');
       this.isComparing.set(false);
       return;
     }
     
     const results: ComparisonResult[] = [];
     let excelIndex = 0;
 
     // Itera sobre o mapeamento de colunas para fazer as 5 comparações
     for (const [campoNome, map] of Object.entries(this.columnMap)) {
       // Pega o valor do Signal
       const systemDate = (this as any)[map.systemField]().trim();
       const excelDate = this.excelData()[excelIndex] ? this.excelData()[excelIndex].trim() : '';
       
       // A comparação é feita nas strings YYYY-MM-DD
       const divergencia = systemDate !== excelDate;
 
       results.push({
         campo: campoNome,
         sistema: systemDate,
         excel: excelDate,
         divergencia: divergencia
       });
       excelIndex++;
     }
 
     this.comparisonResults.set(results);
     this.isComparing.set(false);
   }
 
   /**
    * Encontra o último dia útil (segunda a sexta) do mês da data fornecida.
    */
   private calcularUltimoDiaUtil(data: Date): Date {
     const ano = data.getFullYear();
     const mes = data.getMonth(); // Mês base zero
 
     // 1. Encontra o último dia do mês (dia 0 do mês seguinte)
     const ultimoDiaDoMes = new Date(ano, mes + 1, 0);
 
     let dia = ultimoDiaDoMes.getDate();
     let ultimoDiaUtil = new Date(ano, mes, dia);
 
     // 2. Verifica se é fim de semana (0 = Domingo, 6 = Sábado)
     while (ultimoDiaUtil.getDay() === 0 || ultimoDiaUtil.getDay() === 6) {
       dia--;
       ultimoDiaUtil.setDate(dia);
     }
 
     // 3. Retorna o último dia útil
     return ultimoDiaUtil;
   }
 
   /**
    * Formata o objeto Date para a string YYYY-MM-DD (formato de input type="date").
    */
   private formatarData(data: Date): string {
     const ano = data.getFullYear();
     const mes = String(data.getMonth() + 1).padStart(2, '0');
     const dia = String(data.getDate()).padStart(2, '0');
     return `${ano}-${mes}-${dia}`;
   }
   
   /**
    * Formata a string YYYY-MM-DD para o formato BR DD/MM/YYYY para exibição.
    */
   formatarDataDisplay(dataString: string): string {
     if (!dataString || dataString === 'NaN-NaN-NaN') return '-';
     // Espera 'YYYY-MM-DD'
     const partes = dataString.split('-');
     if (partes.length !== 3) return dataString; 
     return `${partes[2]}/${partes[1]}/${partes[0]}`;
   }
 
   /**
    * Retorna o nome do mês da data (ex: "Janeiro").
    */
   private formatarMes(data: Date): string {
     return data.toLocaleString('pt-BR', { month: 'long' });
   }
 
   /**
    * Limpa todas as variáveis.
    */
   private limparCampos(): void {
     this.dataEnviadaPeloCliente.set('');
     this.mes.set('');
     //this.dataFinalManutencao.set('');
     this.dataExecucaoCalculo.set('');
     //this.dataDeCredito.set('');
     //this.dataReinicioManutencao.set('');
     //this.dataDeCreditoDaConsignataria.set('');
     this.excelData.set([]);
     this.comparisonResults.set([]);
     this.errorMessage.set('');
   }
}
