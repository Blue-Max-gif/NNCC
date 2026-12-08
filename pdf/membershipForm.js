const PDFDocument = require('pdfkit');
const { colors, header, formatDate } = require('./theme');

module.exports = (res, member) => {
  const doc = new PDFDocument({ size: 'A4', margin: 30 });
  res.attachment(`${member.memberId}-membership-form.pdf`);
  doc.pipe(res);
  header(doc, 'Membership Form');
  const width = doc.page.width - 60;

  doc.rect(30, doc.y, width, 52).fill(colors.gold);
  const top = doc.y;
  doc.fillColor(colors.deep).font('Helvetica').fontSize(10).text('MEMBER ID', 44, top + 10);
  doc.font('Helvetica-Bold').fontSize(20).text(member.memberId, 44, top + 24);
  doc.y = top + 72;

  const rows = [
    ['Full name', member.fullName], ['Email', member.email], ['Phone', member.phone],
    ['Institution', member.institution], ['Course', member.course], ['Year of study', member.yearOfStudy],
    ['Home village or location', member.location], ['Date registered', formatDate(member.createdAt)]
  ];
  rows.forEach(([label, value], i) => {
    const y = doc.y;
    doc.font('Helvetica').fontSize(11);
    const height = doc.heightOfString(value, { width: width - 194 }) + 16;
    if (i % 2 === 0) doc.rect(30, y, width, height).fill(colors.pale);
    doc.fillColor(colors.teal).font('Helvetica-Bold').text(label, 44, y + 8, { width: 160 });
    doc.fillColor(colors.ink).font('Helvetica').text(value, 214, y + 8, { width: width - 194 });
    doc.y = y + height;
  });

  doc.moveDown(2);
  doc.fillColor(colors.teal).font('Helvetica-Bold').fontSize(12).text('Declaration', 30);
  doc.fillColor(colors.ink).font('Helvetica').fontSize(10.5)
    .text('I confirm that the details above are correct. I agree that NNCC may keep them and contact me about caucus activities.', { width });

  const line = doc.y + 55;
  ['Member signature and date', 'Caucus official, signature and date'].forEach((label, i) => {
    const x = 30 + i * 285;
    doc.moveTo(x, line).lineTo(x + 240, line).lineWidth(1).strokeColor(colors.teal).stroke();
    doc.fontSize(9).text(label, x, line + 6, { width: 240 });
  });
  doc.end();
};
