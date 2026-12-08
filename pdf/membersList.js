const PDFDocument = require('pdfkit');
const { colors, header, formatDate } = require('./theme');

const HEADINGS = ['Member ID', 'Full name', 'Phone', 'Email', 'Institution', 'Course', 'Year', 'Location'];
const WIDTHS = [64, 112, 70, 140, 130, 123, 28, 114];

module.exports = (res, members) => {
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 30 });
  res.attachment('nncc-members.pdf');
  doc.pipe(res);
  header(doc, 'Registered Members');
  doc.font('Helvetica').fontSize(9).text(`Total: ${members.length}    Generated: ${formatDate(new Date())}`).moveDown();

  function row(cells, { heading, shaded } = {}) {
    doc.font(heading ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.5);
    const height = Math.max(...cells.map((c, i) => doc.heightOfString(c, { width: WIDTHS[i] - 8 }))) + 9;
    if (doc.y + height > doc.page.height - 30) {
      doc.addPage();
      if (!heading) row(HEADINGS, { heading: true });
      doc.font('Helvetica');
    }
    const top = doc.y;
    const total = WIDTHS.reduce((a, b) => a + b);
    if (heading || shaded) doc.rect(30, top, total, height).fill(heading ? colors.teal : colors.pale);
    doc.fillColor(heading ? colors.white : colors.ink);
    let x = 30;
    cells.forEach((c, i) => { doc.text(c, x + 4, top + 5, { width: WIDTHS[i] - 8 }); x += WIDTHS[i]; });
    doc.moveTo(30, top + height).lineTo(x, top + height).lineWidth(0.5).strokeColor(colors.line).stroke();
    doc.x = 30;
    doc.y = top + height;
  }

  row(HEADINGS, { heading: true });
  members.forEach((m, i) => row(
    [m.memberId, m.fullName, m.phone, m.email, m.institution, m.course, m.yearOfStudy, m.location],
    { shaded: i % 2 === 1 }
  ));
  doc.end();
};
