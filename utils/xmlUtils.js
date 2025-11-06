// utils/xmlUtils.js
const xml2js = require("xml2js");

/**
 * Limpa a string XML, corrigindo caracteres especiais malformados como o '&'.
 */
const cleanXML = (xmlString) => {
  if (typeof xmlString !== 'string') return '';
  // Esta expressão regular substitui o '&' apenas quando ele NÃO é seguido
  // por uma entidade XML já formatada (como amp, lt, gt, etc.).
  return xmlString.replace(/&(?!(amp|lt|gt|quot|apos);)/g, "&amp;");
};

/**
 * Converte o XML para JSON, limpando a string antes da conversão.
 */
const convertXMLtoJSON = async (xmlString) => {
  // 1. Limpa a string XML antes de qualquer outra coisa.
  const cleanXmlString = cleanXML(xmlString);
  
  const parser = new xml2js.Parser({ explicitArray: false, trim: true });

  return new Promise((resolve, reject) => {
    // 2. Usa a string limpa para a conversão.
    parser.parseString(cleanXmlString, (err, jsonResult) => {
      if (err) return reject(new Error("Error on converting the XML to JSON."));
      resolve(jsonResult);
    });
  });
};

module.exports = { convertXMLtoJSON };