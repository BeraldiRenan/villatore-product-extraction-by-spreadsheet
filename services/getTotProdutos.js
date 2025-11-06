/**
 * COPYRIGHT 2025 - CompreSuaPeça
 * All rights reserved
 */

const {
  WSDL_URL,
  totalProductsParams,
  getTotProdutosMethod,
} = require("../configs/config");
const callSoapMethod = require("./soapCall");
const { cleanXML, convertXMLtoJSON } = require("../utils/xmlUtils");

/**
 * This function calls the SOAP API method getTotProdutos to get the total number of products
 *
 * @returns {Integer} The total number of products
 */
const getTotalNumberOfProducts = async () => {
  try {
    const xmlTotalNumberProducts = await callSoapMethod(
      WSDL_URL,
      getTotProdutosMethod,
      totalProductsParams
    );

    const jsonData = await convertXMLtoJSON(xmlTotalNumberProducts);

    const dataUnprocessed = jsonData.infTotProd?.totProd;

    if (!dataUnprocessed) {
      throw new Error("There is no total products quantity");
    }

    let totalProductsQuantity;

    if (typeof dataUnprocessed === "string") {
      totalProductsQuantity = parseInt(dataUnprocessed);
    }

    return totalProductsQuantity;
  } catch (error) {
    throw new Error("Error on calling the method getTotProdutos ", error);
  }
};

module.exports = { getTotalNumberOfProducts };
