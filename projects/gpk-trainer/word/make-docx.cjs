// Документ Word о тренажёре: титульный лист со ссылкой + описание. node make-docx.cjs → gpp-trenazher.docx
const fs = require('fs'), path = require('path');
const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, HeadingLevel, AlignmentType, PageBreak, BorderStyle } = require('docx');
const P = path.join(__dirname, '..', 'prompts');
const LINK = fs.readFileSync(path.join(__dirname, 'link.txt'), 'utf8').trim();
const FONT = 'Times New Roman';
// абзацы «**Заголовок.** текст» из md-файла
const blocks = (file) => fs.readFileSync(path.join(P, file), 'utf8').split(/\n\s*\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('# '));
const para = (s) => {
  const m = s.match(/^\*\*(.+?)\*\*\s*(.*)$/s);
  const runs = m ? [new TextRun({ text: m[1] + ' ', bold: true }), new TextRun(m[2])] : [new TextRun(s)];
  return new Paragraph({ children: runs, alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 709 }, spacing: { after: 120, line: 360 } });
};
const center = (text, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 120 }, children: [new TextRun({ text, size: o.size || 28, bold: !!o.bold, color: o.color })] });
const idea = blocks('opisanie-idei.md').map((s) => s.replace('с учётом выходных и праздников', 'с учётом выходных'));
const all = blocks('opisanie-funkciy.md');
const at = (t) => all.findIndex((s) => s.startsWith('**' + t));
const funcs = all.slice(0, at('Шкала прокрутки')), anim = all.slice(at('Шкала прокрутки'), at('Маскот')), mascot = all.slice(at('Маскот'));
const H = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });

const title = [
  center('Учебный проект по гражданскому процессуальному праву', { after: 2400 }),
  center('ГПП · ТРЕНАЖЁР', { size: 44, bold: true, after: 200 }),
  center('Интерактивный HTML-тренажёр по ГПК Республики Казахстан', { size: 30, after: 200 }),
  center('«Гражданский процесс: от иска до решения»', { size: 28, after: 1200 }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: 'Ссылка на HTML-тренажёр:', bold: true, size: 26 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new ExternalHyperlink({ link: LINK, children: [new TextRun({ text: LINK, style: 'Hyperlink', size: 20 })] })] }),
  center('Открывается в любом браузере без входа в аккаунт и без регистрации.', { size: 22, after: 60 }),
  center('Сам файл index.html работает и без интернета.', { size: 22, after: 1800 }),
  ...['Выполнил(а): ______________________________', 'Группа: ______________________________', 'Преподаватель: ______________________________'].map((t) =>
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 160 }, children: [new TextRun({ text: t, size: 26 })] })),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1400 }, children: [new TextRun({ text: '2026', size: 26 })] }),
  new Paragraph({ children: [new PageBreak()] })
];
const doc = new Document({
  creator: 'ГПП · тренажёр', title: 'ГПП · тренажёр',
  styles: {
    default: { document: { run: { font: FONT, size: 28 } } },
    paragraphStyles: [{ id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
      run: { font: FONT, size: 32, bold: true }, paragraph: { spacing: { before: 360, after: 200 }, keepNext: true, outlineLevel: 0 } }]
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } },
    children: [
      ...title,
      H('1. Идея проекта'), ...idea.map(para),
      new Paragraph({ spacing: { after: 120 }, indent: { firstLine: 709 }, children: [new TextRun({ text: 'Ссылка: ', bold: true }), new ExternalHyperlink({ link: LINK, children: [new TextRun({ text: LINK, style: 'Hyperlink', size: 20 })] })] }),
      H('2. Функции тренажёра'), ...funcs.map(para),
      H('3. Маскот'), ...mascot.map(para),
      H('4. Анимации'), ...anim.map(para)
    ]
  }]
});
Packer.toBuffer(doc).then((b) => { const out = path.join(__dirname, 'gpp-trenazher.docx'); fs.writeFileSync(out, b); console.log(out, b.length); });
