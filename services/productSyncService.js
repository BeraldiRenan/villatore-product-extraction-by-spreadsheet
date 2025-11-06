// services/productSyncService.js
const path = require('path');
const ExcelJS = require("exceljs");
const pLimit = require('p-limit');

const { getProductsGroup } = require("./getProdutos");
const { productsGetterParams } = require("../configs/config");
const { readProductCodesFromExcel } = require("../utils/spreadsheetUtil");

/**
 * Função principal: Lê uma planilha de entrada, busca os dados de cada código
 * em paralelo e cria um relatório final.
 * @param {string} inputFilePath - Caminho da planilha com os códigos.
 * @param {string} codeColumnName - Nome da coluna com os códigos (ex: 'CD_FAB').
 * @param {string} outputFileName - Nome do arquivo de relatório a ser gerado.
 */
async function processProductsFromSheet(inputFilePath, codeColumnName, outputFileName) {
  // 1. LER OS CÓDIGOS DA PLANILHA DE ENTRADA
  const allProductCodes = await readProductCodesFromExcel(inputFilePath, codeColumnName);
  
  if (allProductCodes.length === 0) {
    console.log("Nenhum código encontrado na planilha. Encerrando.");
    return;
  }

  // 2. BUSCAR OS DADOS EM PARALELO
  const limit = pLimit.default(10); // Limite de 10 requisições simultâneas. Para 417 códigos, isso será bem rápido.
  let processedCount = 0;
  console.log(`Iniciando busca detalhada para ${allProductCodes.length} códigos com até ${limit.concurrency} requisições simultâneas...`);

  const promises = allProductCodes.map(code => {
    if (!code) return Promise.resolve(null);
    return limit(async () => {
      try {
        const params = { ...productsGetterParams, sCodProd: code };
        const productData = await getProductsGroup(params);
        processedCount++;
        process.stdout.write(`Progresso: ${processedCount} de ${allProductCodes.length} (${code})\r`);
        return productData;
      } catch (error) {
        process.stdout.write("\n");
        console.error(`Erro ao buscar detalhes do código ${code}: ${error.message}`);
        return null;
      }
    });
  });

  const allProductsData = await Promise.all(promises);
  process.stdout.write("\n");
  console.log("Busca em paralelo finalizada. Gerando o relatório final...");

  // 3. GERAR O RELATÓRIO FINAL
  const outputFilePath = path.join(__dirname, `../${outputFileName}`);
  const workbookWriter = new ExcelJS.stream.xlsx.WorkbookWriter({ filename: outputFilePath });
  const worksheet = workbookWriter.addWorksheet("Produtos_Encontrados");
  let isFirstProduct = true;

  for (const productData of allProductsData) {
    if (!productData) continue;
    const products = Array.isArray(productData) ? productData : [productData];
    for (const product of products) {
      if (!product) continue;
      if (isFirstProduct) {
        worksheet.columns = Object.keys(product).map(key => ({ header: key, key: key, width: 25 }));
        isFirstProduct = false;
      }
      worksheet.addRow(product).commit();
    }
  }

  await worksheet.commit();
  await workbookWriter.commit();
  console.log(`Relatório final "${outputFileName}" foi gerado com sucesso.`);
}

module.exports = {
  processProductsFromSheet
};