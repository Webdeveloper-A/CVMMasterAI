const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

async function generatePDF(ctx, cvText) {
  const cv = ctx.session.cv;
  const fileName = `CV_${(cv.name || 'User').replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.pdf`;
  const filePath = path.join(__dirname, fileName);

  try {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 50, left: 50, right: 50 } });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const primaryColor = '#2563eb';
    const textColor = '#1f2937';

    doc.fillColor(primaryColor).fontSize(32).font('Helvetica-Bold')
       .text(cv.name || 'Ism Familiya', { align: 'center' });

    doc.fillColor(textColor).fontSize(16).font('Helvetica')
       .text(cv.profession || 'Lavozim', { align: 'center' });

    doc.moveDown(1);
    doc.lineWidth(4).strokeColor(primaryColor)
       .moveTo(80, doc.y).lineTo(515, doc.y).stroke();

    doc.moveDown(2);

    const lines = cvText.split('\n');
    lines.forEach(line => {
      if (line.startsWith('# ')) {
        doc.fontSize(18).font('Helvetica-Bold').text(line.replace('# ', ''));
      } else if (line.startsWith('## ')) {
        doc.moveDown(0.8);
        doc.fontSize(14).font('Helvetica-Bold').text(line.replace('## ', ''));
      } else {
        doc.fontSize(11).font('Helvetica').text(line);
      }
      doc.moveDown(0.5);
    });

    doc.end();

    await new Promise((resolve) => stream.on('finish', resolve));

    await ctx.replyWithDocument({ source: filePath, filename: fileName }, {
      caption: `✅ Sizning professional CV'ingiz tayyor!\n📄 ${fileName}`
    });

    setTimeout(() => {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }, 15000);

  } catch (err) {
    console.error('PDF xatosi:', err);
    ctx.reply('❌ PDF yaratishda xatolik yuz berdi.');
  }
}

module.exports = { generatePDF };