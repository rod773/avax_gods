const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  const htmlFile = path.resolve('Hardhat_Setup_Summary.html');
  const pdfFile = path.resolve('Hardhat_Setup_Summary.pdf');

  const htmlContent = fs.readFileSync(htmlFile, 'utf8');

  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setContent(htmlContent, {
    waitUntil: 'networkidle0',
  });

  await page.pdf({
    path: pdfFile,
    format: 'A4',
    printBackground: true,
    margin: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' },
  });

  console.log(`PDF created: ${pdfFile}`);
  await browser.close();
})();
