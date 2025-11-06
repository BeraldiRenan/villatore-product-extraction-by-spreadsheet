// index.js
const { processProductsFromSheet } = require("./services/productSyncService");

(async function main() {
    console.log("======================================");
    console.log("INICIANDO BUSCA DE PRODUTOS A PARTIR DE PLANILHA");
    console.log("======================================");

    try {
        // --- CONFIGURAÇÃO ---
        // 1. Informe o caminho para a sua planilha com os 417 códigos
        const INPUT_FILE =
            "C:\\Users\\devos\\Downloads\\BaseUnificada-rodag-2k.xlsx";
        // const INPUT_FILE = "C:\\Users\\devop\\OneDrive\\Desktop\\15092025.xlsx"

        // 2. Informe o nome da coluna que contém os códigos
        const CODE_COLUMN = "CD_FAB";
        const OUTPUT_FILE =
            "Relatorio_Final_Villatore" +
            new Date().toLocaleDateString("pt-BR").replaceAll("/", "-") +
            ".xlsx";
        // Chama a função principal que faz todo o trabalho
        await processProductsFromSheet(INPUT_FILE, CODE_COLUMN, OUTPUT_FILE);
    } catch (error) {
        console.error(`\nERRO FATAL NO PROCESSO: ${error.message}`);
    }

    console.log("\n======================================");
    console.log("PROCESSO FINALIZADO");
    console.log("======================================");
})();
