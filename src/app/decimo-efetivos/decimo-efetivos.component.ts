import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

// --- INTERFACES ---
interface Dadosdecimo {
  //credito: string;
  //manutencao: string;
  calculo: string;
}

interface DadosExcel {
  dataExcel: string;
  origem: string; 
}

interface DadosRelatorio {
  decimoEfetivos: Dadosdecimo; // Chave corrigida para consistência com o template
  dadosExcel: DadosExcel[];
  statusTxt: 'Pronto' | 'Processando' | 'Aguardando' | 'Erro';
  statusExcel: 'Pronto' | 'Processando' | 'Aguardando' | 'Erro';
  comparacao: {
    resultado: 'Aguardando' | 'Conforme' | 'Divergente';
    divergencias: string[];
  };
}

@Component({
  selector: 'app-decimo-efetivos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './decimo-efetivos.component.html',
  styleUrls: ['./decimo-efetivos.component.css']
})
export class decimoEfetivosComponent {
  
  private excelIndexMap: { [txtKey: string]: number } = {};

  private readonly COMPARISON_MAP: { [excelName: string]: string } = {
    //'DATA ACREDITACAO'                  : 'CRÉDITO', 
    //'DATA FINAL MANUTENCAO'             : 'MANUTENÇÃO',
    'DATA EXECUCAO CALCULO'             : 'CÁLCULO',    
  };

  dadosParaExibir: DadosRelatorio = {
    decimoEfetivos: { calculo: 'N/A' },    
    dadosExcel: [],
    statusTxt: 'Aguardando',
    statusExcel: 'Aguardando',
    
    comparacao: {
        resultado: 'Aguardando',
        divergencias: []
    }
  };

  // --- MÉTODOS DE UPLOAD ---

  handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.dadosParaExibir.statusTxt = 'Processando'; 

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const textoDoArquivo = reader.result as string;
        this.processarTodoOArquivo(textoDoArquivo);
      } catch (e) {
        this.dadosParaExibir.statusTxt = 'Erro';
        console.error('Erro ao processar o arquivo TXT:', e);
      }
    };

    reader.readAsText(file, 'UTF-8');
  }
  
  handleExcelInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.dadosParaExibir.statusExcel = 'Processando'; 

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const excelJson: any[] = XLSX.utils.sheet_to_json(worksheet, { 
            header: 1, 
            raw: true
        }); 
        
        this.extrairDadosExcel(excelJson); 
        this.compararDados();
        
      } catch (e) {
        this.dadosParaExibir.statusExcel = 'Erro';
        console.error('Erro ao processar o arquivo Excel:', e);
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // --- MÉTODOS DE PROCESSAMENTO DE DADOS ---

  private processarTodoOArquivo(texto: string) {
    // Remove espaços não quebráveis e substitui por espaço normal
    const textoLimpo = texto.replace(/\u00A0/g, ' '); 
    
    const decimo = this.extrairDadosdecimo(textoLimpo);
        
    let status: 'Pronto' | 'Erro' = 'Pronto';
    
    // O status é 'Erro' se alguma das datas *válidas* não foi encontrada.
    if (
        //decimo.credito === 'Não encontrado' || 
        //decimo.manutencao === 'Não encontrado' ||
        decimo.calculo === 'Não encontrado'
    ) {
        status = 'Erro';
        console.error("Erro na extração TXT: Uma ou mais datas não foram encontradas pelo RegEx.");
        console.log("Valores extraídos do TXT:", decimo);
    }

    this.dadosParaExibir.decimoEfetivos = decimo;    
    this.dadosParaExibir.statusTxt = status;
    
    this.compararDados();
  }
  
  /**
    * Função auxiliar para normalizar nomes de colunas (remove acentos, pontuação, espaços)
    */
  private normalizeExcelHeader(text: string): string {
    return String(text)
      .normalize('NFD') 
      .replace(/[\u0300-\u036f]/g, "") 
      .replace(/[^A-Z0-9\s]/gi, '') 
      .replace(/\s+/g, ' ') 
      .toUpperCase()
      .trim();
  }

  /**
    * Extrai dados do formato JSON do Excel (Abordagem Dinâmica e Horizontal).
    */
  private extrairDadosExcel(excelData: any[]) {
      
    // Lógica de mapeamento e extração de Excel (mantida)
    let headerRow: string[] | undefined;
    let dataRowIndex = -1;
    const expectedColumnsCount = Object.keys(this.COMPARISON_MAP).length;
    
    for (let i = 0; i < Math.min(excelData.length, 10); i++) {
        const currentRow = excelData[i];
        if (currentRow && currentRow.length > 0) {
            
            const tempMap: { [key: string]: number } = {};
            let matchCount = 0;
            
            currentRow.forEach((colName: string, index: number) => {
                if (colName) {
                    const normalizedName = this.normalizeExcelHeader(colName);
                    
                    if (this.COMPARISON_MAP[normalizedName]) {
                        tempMap[normalizedName] = index;
                        matchCount++;
                    }
                }
            });
            
            if (matchCount >= expectedColumnsCount) {
                headerRow = currentRow;
                this.excelIndexMap = tempMap;
                dataRowIndex = i + 1; 
                break;
            }
        }
    }

    if (!headerRow || dataRowIndex >= excelData.length || !excelData[dataRowIndex]) {
        console.error("ERRO CRÍTICO: Não foi possível identificar o cabeçalho ou a linha de dados no Excel.");
        this.dadosParaExibir.statusExcel = 'Erro';
        this.dadosParaExibir.dadosExcel = [];
        return;
    }
    
    const dadosRow = excelData[dataRowIndex];

    console.log('--- EXCEL MAPPING DEBUG ---');
    console.log('Índices de Coluna encontrados (Nome Normalizado => Índice):', this.excelIndexMap); 
    console.log('Primeira Linha de Dados Lida:', dadosRow);

    const dadosTemporarios: DadosExcel[] = [];
    let encontrouTodasAsColunas = true;

    for (const excelKey in this.COMPARISON_MAP) {
        const columnIndex = this.excelIndexMap[excelKey];
        
        if (columnIndex === undefined) {
            console.warn(`[ERRO MAPA] Coluna obrigatória "${excelKey}" NÃO foi encontrada no Excel.`); 
            encontrouTodasAsColunas = false;
            continue;
        }

        const valor = dadosRow[columnIndex]; 
        
        if (valor) {
            dadosTemporarios.push({
                origem: excelKey,
                dataExcel: this.formatarDataExcel(valor)
            });
        } else {
             dadosTemporarios.push({
                origem: excelKey,
                dataExcel: 'N/A' 
            });
        }
    }
    
    this.dadosParaExibir.dadosExcel = dadosTemporarios;

    const success = dadosTemporarios.length === expectedColumnsCount && encontrouTodasAsColunas;
    this.dadosParaExibir.statusExcel = success ? 'Pronto' : 'Erro'; 
    
    if (!success) {
        console.error(`Falha no Excel: Colunas obrigatórias encontradas: ${dadosTemporarios.length} de ${expectedColumnsCount}`);
    }
  }


  // --- MÉTODOS AUXILIARES TXT ---

  private extrairDadosdecimo(texto: string): Dadosdecimo {
    const dados: Dadosdecimo = { calculo: 'Não encontrado' };
    
    // RegEx para delimitar o bloco de busca
//    const regexBlocodecimo = /(FOLHAS: EFETIVOS, CARGOS EM COMISSÃO e CRES[\s\S]*?)(?=\n\s*ETAP|$)/i;
    //const matchBloco = texto.match(regexBlocodecimo);
    const blocoDeBusca = texto;

    // Helper ajustado com RegEx mais robusto:
    const extrairDataValida = (bloco: string, keyword: string): string => {
        // Novo RegEx robusto:
        // 1. \\s*${keyword}: Matcha a palavra-chave (ex: CRÉDITO).
        // 2. [^\\d]*?: Consome tudo o que não for dígito de forma não-gananciosa, pulando 'A DEFINIR', '*****', e tabs.
        // 3. (\\d{2}\\/\\d{2}\\/\\d{4}): Captura o padrão de data DD/MM/AAAA.
        // A flag 'im' (multiline, case-insensitive)
        // Isso garante que ele ignore a sujeira até a primeira data DD/MM/AAAA.
        const regex = new RegExp(`\\s*${keyword}[^\\d]*?(\\d{2}\\/\\d{2}\\/\\d{4})`, 'im');
        
        const match = bloco.match(regex);
        
        // Retorna a data capturada ou 'Não encontrado'.
        return match && match[1] ? match[1].trim() : 'Não encontrado';
    };

    // A extração agora retorna 'Não encontrado' se o valor não for uma data válida.
    //dados.credito = extrairDataValida(blocoDeBusca, 'CRÉDITO');
    //dados.manutencao = extrairDataValida(blocoDeBusca, 'MANUTENÇÃO');
    dados.calculo = extrairDataValida(blocoDeBusca, 'CÁLCULO');
    
    return dados;
  }
  
  /**
    * Função auxiliar para formatar datas lidas do Excel.
    */
  private formatarDataExcel(valor: any): string {
    if (valor === undefined || valor === null || valor === '') {
        return 'N/A';
    }
    
    if (typeof valor === 'number') {
        try {
            const dataObj = XLSX.SSF.parse_date_code(valor, { date1904: false });
            
            if (!dataObj || dataObj.y < 1900) {
                return 'N/A (Num Inválido)';
            }
            
            const data = new Date(dataObj.y, dataObj.m - 1, dataObj.d);
            
            return `${data.getDate().toString().padStart(2, '0')}/${(data.getMonth() + 1).toString().padStart(2, '0')}/${data.getFullYear()}`;
            
        } catch (e) {
            return 'N/A (Erro Num)';
        }
    }
    
    if (typeof valor === 'string') {
        let dataLimpa = valor.trim();
        
        dataLimpa = dataLimpa.replace(/[-\.]/g, '/');

        if (dataLimpa.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
            return dataLimpa;
        }
        
        if (dataLimpa.match(/^\d{4}\/\d{2}\/\d{2}$/)) {
            const parts = dataLimpa.split('/');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            }
        }
    }
    
    return 'N/A (Outro)';
  }


  private compararDados() {
    if (this.dadosParaExibir.statusTxt !== 'Pronto' || this.dadosParaExibir.statusExcel !== 'Pronto') {
        this.dadosParaExibir.comparacao.resultado = 'Aguardando';
        this.dadosParaExibir.comparacao.divergencias = [];
        return;
    }
    
    const divergencias: string[] = [];
    const { decimoEfetivos: txtdecimo, dadosExcel: excel } = this.dadosParaExibir;
    
    const datasTxt: { [key: string]: string } = {
        //'CRÉDITO': txtdecimo.credito,
        //'MANUTENÇÃO': txtdecimo.manutencao,
        'CÁLCULO': txtdecimo.calculo,        
    };
    
    let encontrouDivergencia = false;
    
    for (const itemExcel of excel) {
        const excelEtapaNome = itemExcel.origem; 
        const dataExcel = itemExcel.dataExcel;  
        
        const txtKey = this.COMPARISON_MAP[excelEtapaNome];
        
        if (!txtKey) {
            continue; 
        }
        
        const dataTxt = datasTxt[txtKey]; 
        
        if (dataTxt === 'Não encontrado') {
             divergencias.push(`Etapa TXT "${txtKey}" falhou na extração. Excel: ${dataExcel}`);
             encontrouDivergencia = true;
             continue;
        }
        
        if (dataExcel.startsWith('N/A')) {
             divergencias.push(`DIVERGÊNCIA na etapa "${txtKey}": TXT (${dataTxt}) ≠ Excel (Formato Inválido)`);
             encontrouDivergencia = true;
             continue;
        }

        if (dataTxt !== dataExcel) {
             divergencias.push(`DIVERGÊNCIA na etapa "${txtKey}": TXT (${dataTxt}) ≠ Excel (${dataExcel})`);
             encontrouDivergencia = true;
        }
    }
    
    this.dadosParaExibir.comparacao.divergencias = divergencias;
    this.dadosParaExibir.comparacao.resultado = encontrouDivergencia ? 'Divergente' : 'Conforme';
  }

  public buscarDataExcel(txtKey: string): string {
    const excelKey = Object.keys(this.COMPARISON_MAP).find(key => this.COMPARISON_MAP[key] === txtKey);

    if (!excelKey) {
        return 'N/A (Mapa)';
    }
    
    const itemExcel = this.dadosParaExibir.dadosExcel.find(item => item.origem === excelKey);
    
    return itemExcel ? itemExcel.dataExcel : 'N/A (Excel)';
  }
}
