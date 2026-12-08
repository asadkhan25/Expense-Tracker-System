import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';

/**
 * Extract text from receipt image using OCR
 * @param {string} imagePath - Path to the receipt image
 * @returns {Promise<Object>} Extracted data from receipt
 */
export const extractReceiptData = async (imagePath) => {
  try {
    // Perform OCR
    const { data: { text } } = await Tesseract.recognize(imagePath, 'eng', {
      logger: (m) => {
        // Log progress if needed
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    // Parse extracted text to find common receipt fields
    const extractedData = {
      raw_text: text,
      merchant: extractMerchant(text),
      date: extractDate(text),
      total: extractTotal(text),
      items: extractItems(text),
      tax: extractTax(text),
    };

    return extractedData;
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Failed to process receipt image');
  }
};

// Helper functions to parse receipt text
function extractMerchant(text) {
  // Usually merchant name is at the top
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  if (lines.length > 0) {
    return lines[0].trim();
  }
  return null;
}

function extractDate(text) {
  // Look for date patterns: MM/DD/YYYY, DD/MM/YYYY, etc.
  const datePatterns = [
    /\d{1,2}\/\d{1,2}\/\d{4}/,
    /\d{4}-\d{2}-\d{2}/,
    /\d{1,2}-\d{1,2}-\d{4}/,
    /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4}/i,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  return null;
}

function extractTotal(text) {
  // Look for "TOTAL", "AMOUNT", "TOTAL DUE" followed by a number
  const totalPatterns = [
    /total[:\s]*\$?(\d+\.?\d*)/i,
    /amount[:\s]*\$?(\d+\.?\d*)/i,
    /total\s+due[:\s]*\$?(\d+\.?\d*)/i,
    /\$\s*(\d+\.\d{2})\s*$/m, // Last line with dollar amount
  ];

  for (const pattern of totalPatterns) {
    const match = text.match(pattern);
    if (match) {
      return parseFloat(match[1]);
    }
  }

  // Fallback: find the largest number that looks like a price
  const pricePattern = /\$?(\d+\.\d{2})/g;
  const prices = [];
  let match;
  while ((match = pricePattern.exec(text)) !== null) {
    prices.push(parseFloat(match[1]));
  }

  if (prices.length > 0) {
    return Math.max(...prices);
  }

  return null;
}

function extractTax(text) {
  // Look for "TAX", "SALES TAX", "VAT" followed by a number
  const taxPatterns = [
    /tax[:\s]*\$?(\d+\.?\d*)/i,
    /sales\s+tax[:\s]*\$?(\d+\.?\d*)/i,
    /vat[:\s]*\$?(\d+\.?\d*)/i,
  ];

  for (const pattern of taxPatterns) {
    const match = text.match(pattern);
    if (match) {
      return parseFloat(match[1]);
    }
  }

  return null;
}

function extractItems(text) {
  // Try to extract line items (item name and price)
  const lines = text.split('\n').filter(line => line.trim().length > 2);
  const items = [];

  // Look for lines with item names and prices
  const itemPricePattern = /(.+?)\s+\$?(\d+\.\d{2})/;

  for (const line of lines) {
    const match = line.match(itemPricePattern);
    if (match) {
      const itemName = match[1].trim();
      const price = parseFloat(match[2]);

      // Skip if it looks like a total or tax line
      if (!/total|tax|subtotal|discount/i.test(itemName)) {
        items.push({
          name: itemName,
          amount: price,
        });
      }
    }
  }

  return items;
}
