// Colours and the page header shared by both PDF files.
const fs = require('fs');
const path = require('path');

const colors = { deep: '#07343d', teal: '#0b4f5c', gold: '#e8a317', pale: '#e9f2f3', line: '#c5d6d9', ink: '#1d2527', white: '#ffffff' };
const LOGO = path.join(__dirname, '..', 'public', 'nncc.jpg');

function header(doc, title) {
  const width = doc.page.width;
  doc.rect(0, 0, width, 92).fill(colors.deep);
  doc.rect(0, 92, width, 6).fill(colors.gold);
  let x = 30;
  if (fs.existsSync(LOGO)) {
    try {
      doc.rect(30, 14, 64, 64).fill(colors.white);
      doc.image(LOGO, 33, 17, { fit: [58, 58], align: 'center', valign: 'center' });
      x = 110;
    } catch (err) {
      console.warn('Could not read public/nncc.jpg:', err.message);
    }
  }
  doc.fillColor(colors.white).font('Helvetica-Bold').fontSize(18).text('North Nyakach Comrades Caucus', x, 27);
  doc.fillColor(colors.gold).fontSize(12).text(title, x, 53);
  doc.fillColor(colors.ink);
  doc.x = 30;
  doc.y = 116;
}

const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'Africa/Nairobi' });

module.exports = { colors, header, formatDate };
