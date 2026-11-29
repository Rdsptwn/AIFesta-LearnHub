// Model CV dan ekspor Word. Tanpa DOM, supaya bisa dites dengan node.
export const TITLES = {
  id: { contact: 'Kontak', summary: 'Ringkasan', pengalaman: 'Pengalaman Kerja', pendidikan: 'Pendidikan', organisasi: 'Organisasi & Proyek', keahlian: 'Keahlian', bahasa: 'Bahasa', sertifikasi: 'Sertifikasi' },
  en: { contact: 'Contact', summary: 'Summary', pengalaman: 'Work Experience', pendidikan: 'Education', organisasi: 'Organizations & Projects', keahlian: 'Skills', bahasa: 'Languages', sertifikasi: 'Certifications' }
};

const clean = v => String(v ?? '').trim();
const split = (v, re) => clean(v).split(re).map(s => s.trim()).filter(Boolean);

export function toModel(d) {
  const t = TITLES[d.lang] || TITLES.id;
  const entries = key => (d[key] || []).map(e => ({
    title: clean(e.a),
    sub: [e.b, e.c].map(clean).filter(Boolean).join(', '),
    date: [e.from, e.to].map(clean).filter(Boolean).join(' – '),
    bullets: split(e.desc, /\n/).map(s => s.replace(/^[-•*]\s*/, ''))
  })).filter(e => e.title || e.sub || e.date || e.bullets.length);
  const list = (key, re) => ({ key, title: t[key], values: split(d[key], re), inline: key !== 'sertifikasi' });
  return {
    titles: t,
    name: clean(d.nama),
    role: clean(d.posisi),
    contacts: [d.email, d.telp, d.kota, d.link].map(clean).filter(Boolean),
    summary: clean(d.ringkasan),
    // lulusan baru menonjolkan pendidikan dulu
    groups: (d.level === 'fresh' ? ['pendidikan', 'pengalaman', 'organisasi'] : ['pengalaman', 'pendidikan', 'organisasi']).map(k => ({ title: t[k], entries: entries(k) })).filter(g => g.entries.length),
    lists: [list('keahlian', /[,\n]/), list('bahasa', /[,\n]/), list('sertifikasi', /\n/)].filter(l => l.values.length)
  };
}

/* ---------- zip tanpa kompresi ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function crc32(bytes) { let c = ~0; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; }

export function zip(files) {
  const enc = new TextEncoder(), out = [], dir = [];
  let offset = 0, dirSize = 0;
  const record = (size, fields) => {
    const v = new DataView(new ArrayBuffer(size));
    for (const [at, val, len] of fields) len === 4 ? v.setUint32(at, val, true) : v.setUint16(at, val, true);
    return new Uint8Array(v.buffer);
  };
  for (const [path, content] of files) {
    const name = enc.encode(path), data = typeof content === 'string' ? enc.encode(content) : content, crc = crc32(data), n = data.length;
    const local = record(30, [[0, 0x04034b50, 4], [4, 20], [12, 0x21], [14, crc, 4], [18, n, 4], [22, n, 4], [26, name.length]]);
    const central = record(46, [[0, 0x02014b50, 4], [4, 20], [6, 20], [14, 0x21], [16, crc, 4], [20, n, 4], [24, n, 4], [28, name.length], [42, offset, 4]]);
    out.push(local, name, data);
    dir.push(central, name);
    offset += 30 + name.length + n;
    dirSize += 46 + name.length;
  }
  const end = record(22, [[0, 0x06054b50, 4], [8, files.length], [10, files.length], [12, dirSize, 4], [16, offset, 4]]);
  const parts = [...out, ...dir, end];
  const all = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  return all;
}

/* ---------- WordprocessingML ---------- */
const xml = s => String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const run = (text, { b, i, color, size } = {}) =>
  `<w:r><w:rPr>${b ? '<w:b/>' : ''}${i ? '<w:i/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size}"/>` : ''}</w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
// urutan elemen pPr mengikuti skema: pStyle, keepNext, numPr, pBdr, tabs, spacing, jc
const para = (runs, { style, keep, bullet, border, tab, before = 0, after, align } = {}) =>
  `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${keep ? '<w:keepNext/>' : ''}${bullet ? '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' : ''}${border ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${border}"/></w:pBdr>` : ''}${tab ? `<w:tabs><w:tab w:val="right" w:pos="${tab}"/></w:tabs>` : ''}${after === undefined ? '' : `<w:spacing w:before="${before}" w:after="${after}"/>`}${align ? `<w:jc w:val="${align}"/>` : ''}</w:pPr>${runs}</w:p>`;

const heading = (text, color) => para(run(text, { color }), { style: 'Heading1', border: color });

function mainBody(m, color, width) {
  let s = '';
  if (m.summary) s += heading(m.titles.summary, color) + m.summary.split(/\n+/).map(t => para(run(t))).join('');
  for (const g of m.groups) {
    s += heading(g.title, color);
    for (const [n, e] of g.entries.entries()) {
      s += para(run(e.title || e.sub, { b: true }) + (e.date ? '<w:r><w:tab/></w:r>' + run(e.date, { color: '444444' }) : ''), { tab: width, keep: true, before: n ? 100 : 0, after: 0 });
      if (e.title && e.sub) s += para(run(e.sub, { i: true }), { keep: e.bullets.length > 0, after: 20 });
      s += e.bullets.map(t => para(run(t), { bullet: true, after: 20 })).join('');
    }
  }
  return s;
}

const IMAGE = (size, align = 'center') => `<w:p><w:pPr><w:jc w:val="${align}"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent cx="${size}" cy="${size}"/><wp:docPr id="1" name="Foto"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="photo.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdPhoto"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${size}" cy="${size}"/></a:xfrm><a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;

function creativeBody(m, color, hasPhoto) {
  const white = 'FFFFFF';
  const side = (hasPhoto ? IMAGE(1371600) : '')
    + (m.contacts.length ? heading(m.titles.contact, white) + m.contacts.map(c => para(run(c, { color: white }))).join('') : '')
    + m.lists.map(l => heading(l.title, white) + l.values.map(v => para(run(v, { color: white }))).join('')).join('');
  const body = para(run(m.name, { b: true, color, size: 56 }), { after: 0 })
    + (m.role ? para(run(m.role, { b: true, size: 26 })) : '')
    + mainBody(m, color, 7500);
  const cell = (w, content, fill) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}<w:tcMar><w:top w:w="560" w:type="dxa"/><w:left w:w="340" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="340" w:type="dxa"/></w:tcMar></w:tcPr>${content || '<w:p/>'}</w:tc>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="11906" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="3700"/><w:gridCol w:w="8206"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="16200" w:hRule="atLeast"/></w:trPr>${cell(3700, side, color)}${cell(8206, body)}</w:tr></w:tbl><w:p><w:pPr><w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>`;
}

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WML = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const rels = list => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

export function buildDocx(m, { template = 'ats', color = '#17171c', photo = null } = {}) {
  const creative = template === 'kreatif';
  const acc = template === 'ats' ? '17171C' : color.replace('#', '').toUpperCase();
  const pro = template === 'ats', align = pro ? 'center' : undefined;
  const font = pro ? 'Times New Roman' : 'Arial';
  const body = creative ? creativeBody(m, acc, !!photo)
    : (photo ? IMAGE(1005840, pro ? 'center' : 'left') : '') + para(run(m.name), { style: 'Title', align })
      + (m.role ? para(run(m.role, { b: true, size: 24 }), { after: 20, align }) : '')
      + (m.contacts.length ? para(run(m.contacts.join('  |  ')), { align }) : '')
      + mainBody(m, acc, 9906)
      + m.lists.map(l => heading(l.title, acc) + (l.inline ? para(run(l.values.join(', '))) : l.values.map(v => para(run(v), { bullet: true, after: 20 })).join(''))).join('');
  const margin = creative ? [0, 0, 0, 0] : [1000, 1000, 1000, 1000];
  const document = `${HEAD}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${margin[0]}" w:right="${margin[1]}" w:bottom="${margin[2]}" w:left="${margin[3]}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const style = (id, name, ppr, rpr) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const styles = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/><w:sz w:val="${pro ? 21 : 20}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${style('Title', 'Title', '<w:spacing w:after="20"/>', `<w:b/>${pro ? '<w:caps/>' : ''}<w:color w:val="${acc}"/><w:sz w:val="40"/>`)}${style('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="220" w:after="100"/><w:outlineLvl w:val="0"/>', `<w:b/><w:caps/><w:sz w:val="${pro ? 22 : 21}"/>`)}</w:styles>`;
  const numbering = `${HEAD}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:pPr><w:ind w:left="360" w:hanging="240"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
  const withPhoto = !!photo;
  const override = (part, type) => `<Override PartName="/word/${part}.xml" ContentType="${WML}.${type}+xml"/>`;
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/>${override('document', 'document.main')}${override('styles', 'styles')}${override('numbering', 'numbering')}</Types>`],
    ['_rels/.rels', rels([['rId1', 'officeDocument', 'word/document.xml']])],
    ['word/document.xml', document],
    ['word/styles.xml', styles],
    ['word/numbering.xml', numbering],
    ['word/_rels/document.xml.rels', rels([['rId1', 'styles', 'styles.xml'], ['rId2', 'numbering', 'numbering.xml'], ...(withPhoto ? [['rIdPhoto', 'image', 'media/photo.jpeg']] : [])])],
    ...(withPhoto ? [['word/media/photo.jpeg', photo]] : [])
  ]);
}
