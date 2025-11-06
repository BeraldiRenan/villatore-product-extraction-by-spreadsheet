// utils/spreadsheetUtil.js
const ExcelJS = require("exceljs");

/**
 * Lê uma planilha Excel e extrai os valores de uma coluna específica.
 * @param {string} filePath - O caminho do arquivo a ser lido.
 * @param {string} columnName - O nome da coluna que contém os códigos.
 */
async function readProductCodesFromExcel(filePath, columnName) {
  console.log(`Lendo o arquivo de entrada: ${filePath}`);
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];
    const codes = [];
    let columnIndex = -1;
    worksheet.getRow(1).eachCell((cell, colNumber) => {
      if (cell.value === columnName) {
        columnIndex = colNumber;
      }
    });

    if (columnIndex === -1) {
      throw new Error(`A coluna '${columnName}' não foi encontrada na planilha. Verifique o cabeçalho.`);
    }

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        const cellValue = row.getCell(columnIndex).value;
        if (cellValue) {
          codes.push(cellValue.toString().trim());
        }
      }
    });
    console.log(`   -> ${codes.length} códigos encontrados na coluna '${columnName}'.`);
    return codes;
  } catch (error) {
    throw new Error(`Erro ao ler o arquivo Excel ${filePath}: ${error.message}`);
  }
}

module.exports = { readProductCodesFromExcel };