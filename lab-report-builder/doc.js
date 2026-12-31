// Lab Report Builder: turns the report into something to take away. One list of blocks (headings, paragraphs, the
// table, the pictures) makes the page's preview, the rich text that is copied into a Google Doc, the plain text, and a
// real Word file (.docx), which Google Drive and Google Classroom open as a Google Doc. No DOM, network or library:
// the Word file is written here as XML in an uncompressed zip. Everything a student typed is escaped.
(function () {
  "use strict";
  var model;
  // labels: {report, table, figure, sections: {id: heading}} in the page's language.
  function join(parts) {
    return parts.map(function (p) { return String(p).trim(); }).filter(Boolean).map(function (p) { return /[.!?:;\u2026)"\u201D]$/.test(p) ? p : p + "."; }).join(" ");
  }
  function paragraphs(text) { return String(text).split(/[\n\u000B\u2028\u2029]+/).map(function (p) { return p.trim(); }).filter(Boolean); }
  // The page numbers tables and pictures itself, so a title typed as "Table 1. Mass" does not get two numbers.
  function titled(name, title) { var rest = String(title).trim().replace(/^(?:table|tabla|figure|figura|fig)\.?\s*\d+\s*(?:[.:\-\u2013\u2014]\s*|$)/i, ""); return name + (rest ? " " + rest : ""); }
  function trimTable(table) {
    var filled = model.filled;
    var cols = table.head.map(function (h, c) { return c; }).filter(function (c) { return filled(table.head[c]) || table.rows.some(function (r) { return filled(r[c]); }); });
    var pick = function (r) { return cols.map(function (c) { return r[c].trim(); }); };
    return {head: pick(table.head), rows: table.rows.filter(function (r) { return r.some(filled); }).map(pick)};
  }
  function blocks(state, labels) {
    var t = state.text, out = [{type: "title", text: t.title.trim() || labels.report}];
    model.sections(state).forEach(function (id) {
      var found = [];
      if (id === "data") {
        if (model.tableFilled(state.table)) {
          var table = trimTable(state.table);
          found.push({type: "caption", text: titled(labels.table + " 1.", state.table.caption)});
          found.push({type: "table", head: table.head, rows: table.rows});
        }
        state.pics.forEach(function (p, i) {
          var name = labels.figure + " " + (i + 1) + ".";
          found.push({type: "picture", src: p.src, w: p.w, h: p.h, alt: p.alt.trim() || p.caption.trim() || name});
          found.push({type: "caption", text: titled(name, p.caption)});
        });
      } else {
        var texts = id === "evidence" ? state.evidence : id === "question" ? [t.question] : model.FIELDS[id].map(function (f) { return t[f]; });
        texts = texts.filter(model.filled);
        var pieces = texts.length > 1 && !texts.some(function (x) { return /\n/.test(x.trim()); }) ? [join(texts)] : texts;
        pieces.forEach(function (x) { paragraphs(x).forEach(function (p) { found.push({type: "text", text: p}); }); });
      }
      if (found.length) out = out.concat([{type: "heading", text: labels.sections[id]}], found);
    });
    return out;
  }

  // ---------- Rich text and plain text ----------
  // Control characters are not allowed in a Word file, wherever they were pasted from.
  function esc(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function rich(text) { return model.runs(text).map(function (r) { return r.kind ? "<" + r.kind + ">" + esc(r.text) + "</" + r.kind + ">" : esc(r.text); }).join(""); }
  function shown(w, h, maxW, maxH) { var k = Math.min(1, maxW / w, maxH / h); return {w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k))}; }
  function html(list, lang) {
    var cellStyle = "border:1px solid #666666;padding:5px 8px;vertical-align:top;";
    return '<meta charset="utf-8"><div lang="' + esc(lang) + '">' + list.map(function (b) {
      if (b.type === "title") return "<h1>" + rich(b.text) + "</h1>";
      if (b.type === "heading") return "<h2>" + rich(b.text) + "</h2>";
      if (b.type === "text") return "<p>" + rich(b.text) + "</p>";
      if (b.type === "caption") return "<p><i>" + rich(b.text) + "</i></p>";
      if (b.type === "picture") { var s = shown(b.w, b.h, 560, 620); return '<p><img src="' + esc(b.src) + '" alt="' + esc(b.alt) + '" width="' + s.w + '" height="' + s.h + '"></p>'; }
      // Google Docs reads the column widths (624 pixels is its 6.5 inch page) and keeps the rows tight without margins.
      var each = Math.floor(624 / b.head.length), inCell = function (c, bold) { return '<p style="margin:0;line-height:1.2">' + (bold ? "<b>" : "") + rich(c) + (bold ? "</b>" : "") + "</p>"; };
      return '<table style="border-collapse:collapse" width="' + each * b.head.length + '"><colgroup>' + b.head.map(function () { return '<col width="' + each + '">'; }).join("") + "</colgroup><thead><tr>" +
        b.head.map(function (c) { return '<th scope="col" style="' + cellStyle + 'text-align:left;background-color:#eef2f7">' + inCell(c, true) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        b.rows.map(function (r) { return "<tr>" + r.map(function (c) { return '<td style="' + cellStyle + '">' + inCell(c, false) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
    }).join("") + "</div>";
  }
  function text(list) {
    return list.map(function (b) {
      if (b.type === "heading") return "\n" + b.text;
      if (b.type === "table") return [b.head].concat(b.rows).map(function (r) { return r.join("\t"); }).join("\n");
      if (b.type === "picture") return "[" + b.alt + "]";
      return b.text;
    }).join("\n") + "\n";
  }

  // ---------- Word file ----------
  function utf8(s) { return new TextEncoder().encode(s); }
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }());
  function crc(bytes) { var c = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // A zip with every file stored as it is. The date is fixed (Jan 1, 1980), so a file never says when it was made.
  function zip(files) {
    var parts = [], central = [], at = 0;
    function head(sig, f, extra) {
      var name = utf8(f.name), b = new Uint8Array((sig === 0x04034b50 ? 30 : 46) + name.length), v = new DataView(b.buffer), o = 4;
      v.setUint32(0, sig, true);
      if (sig === 0x02014b50) { v.setUint16(o, 20, true); o += 2; }
      v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 33, true);
      v.setUint32(o + 10, f.crc, true); v.setUint32(o + 14, f.data.length, true); v.setUint32(o + 18, f.data.length, true); v.setUint16(o + 22, name.length, true);
      if (sig === 0x02014b50) v.setUint32(42, extra, true);
      b.set(name, b.length - name.length);
      return b;
    }
    files.forEach(function (f) {
      f.crc = crc(f.data);
      var local = head(0x04034b50, f);
      parts.push(local, f.data); central.push(head(0x02014b50, f, at)); at += local.length + f.data.length;
    });
    var size = central.reduce(function (n, c) { return n + c.length; }, 0), end = new Uint8Array(22), v = new DataView(end.buffer);
    v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true);
    var out = new Uint8Array(at + size + 22), pos = 0;
    parts.concat(central, [end]).forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }
  function fromBase64(s) { var raw = atob(s), out = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return out; }
  var XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = "http://schemas.openxmlformats.org/", W = 'xmlns:w="' + NS + 'wordprocessingml/2006/main"';
  function wordRuns(s, props) {
    return model.runs(s).map(function (r) {
      var p = (props || "") + (r.kind ? '<w:vertAlign w:val="' + (r.kind === "sub" ? "subscript" : "superscript") + '"/>' : "");
      return "<w:r>" + (p ? "<w:rPr>" + p + "</w:rPr>" : "") + '<w:t xml:space="preserve">' + esc(r.text) + "</w:t></w:r>";
    }).join("");
  }
  function para(style, inner, extra) { return "<w:p>" + (style || extra ? "<w:pPr>" + (style ? '<w:pStyle w:val="' + style + '"/>' : "") + (extra || "") + "</w:pPr>" : "") + inner + "</w:p>"; }
  function wordTable(b) {
    var wide = 9360, each = Math.floor(wide / b.head.length), sides = ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) { return "<w:" + s + ' w:val="single" w:sz="4" w:space="0" w:color="666666"/>'; }).join("");
    function row(cells, isHead) {
      return "<w:tr>" + (isHead ? "<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>" : "<w:trPr><w:cantSplit/></w:trPr>") + cells.map(function (c) {
        return '<w:tc><w:tcPr><w:tcW w:w="' + each + '" w:type="dxa"/>' + (isHead ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF2F7"/>' : "") + "</w:tcPr>" + para("", wordRuns(c, isHead ? "<w:b/>" : ""), '<w:spacing w:before="40" w:after="40"/>') + "</w:tc>";
      }).join("") + "</w:tr>";
    }
    return '<w:tbl><w:tblPr><w:tblW w:w="' + each * b.head.length + '" w:type="dxa"/><w:tblBorders>' + sides + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0020" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr><w:tblGrid>' +
      b.head.map(function () { return '<w:gridCol w:w="' + each + '"/>'; }).join("") + "</w:tblGrid>" + row(b.head, true) + b.rows.map(function (r) { return row(r, false); }).join("") + "</w:tbl>" + para("", "", '<w:spacing w:after="60"/>');
  }
  function docx(list, lang) {
    var media = [], title = list[0].text, code = lang === "es" ? "es-MX" : "en-US";
    var body = list.map(function (b, i) {
      if (b.type === "title") return para("Title", wordRuns(b.text));
      if (b.type === "heading") return para("Heading1", wordRuns(b.text));
      if (b.type === "text") return para("", wordRuns(b.text));
      if (b.type === "caption") return para("Caption", wordRuns(b.text), list[i + 1] && list[i + 1].type === "table" ? "<w:keepNext/>" : "");
      if (b.type === "table") return wordTable(b);
      var m = /^data:image\/(png|jpeg);base64,(.*)$/.exec(b.src), n = media.length + 1, s = shown(b.w, b.h, 560, 620), cx = s.w * 9525, cy = s.h * 9525;
      if (!m) return "";
      media.push({name: "image" + n + "." + m[1], data: fromBase64(m[2])});
      return para("", '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + n + '" name="Figure ' + n + '" descr="' + esc(b.alt) + '"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
        '<a:graphic><a:graphicData uri="' + NS + 'drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + n + '" name="Figure ' + n + '" descr="' + esc(b.alt) + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImage' + n + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>', "<w:keepNext/>");
    }).join("");
    function style(id, name, next, pPr, rPr) { return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/><w:basedOn w:val="Normal"/>' + (next ? '<w:next w:val="Normal"/>' : "") + "<w:qFormat/><w:pPr>" + pPr + "</w:pPr><w:rPr>" + rPr + "</w:rPr></w:style>"; }
    var files = [
      ["[Content_Types].xml", '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ["_rels/.rels", '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="' + NS + 'package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ["docProps/core.xml", '<cp:coreProperties xmlns:cp="' + NS + 'package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + esc(title) + "</dc:title><dc:language>" + code + "</dc:language></cp:coreProperties>"],
      ["word/_rels/document.xml.rels", '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rIdStyles" Type="' + NS + 'officeDocument/2006/relationships/styles" Target="styles.xml"/>' + media.map(function (m, i) { return '<Relationship Id="rIdImage' + (i + 1) + '" Type="' + NS + 'officeDocument/2006/relationships/image" Target="media/' + m.name + '"/>'; }).join("") + "</Relationships>"],
      ["word/styles.xml", "<w:styles " + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="' + code + '"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
        style("Title", "Title", true, '<w:spacing w:after="200"/>', '<w:b/><w:sz w:val="40"/><w:szCs w:val="40"/>') + style("Heading1", "heading 1", true, '<w:keepNext/><w:keepLines/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/>', '<w:b/><w:sz w:val="28"/><w:szCs w:val="28"/>') +
        style("Caption", "caption", true, '<w:spacing w:after="80"/>', '<w:i/><w:sz w:val="20"/><w:szCs w:val="20"/>') + "</w:styles>"],
      ["word/document.xml", "<w:document " + W + ' xmlns:r="' + NS + 'officeDocument/2006/relationships" xmlns:wp="' + NS + 'drawingml/2006/wordprocessingDrawing" xmlns:a="' + NS + 'drawingml/2006/main" xmlns:pic="' + NS + 'drawingml/2006/picture"><w:body>' + body + '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>']
    ].map(function (f) { return {name: f[0], data: utf8(XML + f[1])}; });
    return zip(files.concat(media.map(function (m) { return {name: "word/media/" + m.name, data: m.data}; })));
  }
  // A file name from the report's title: letters and numbers only, so every computer takes it.
  function fileName(title, fallback) {
    var s = String(title || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
    return s || fallback;
  }
  var api = {use: function (m) { model = m; return api; }, blocks: blocks, html: html, text: text, docx: docx, zip: zip, shown: shown, fileName: fileName, join: join};
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  var root = document.querySelector('[data-zsa-activity="lab-report-builder"]');
  if (root) root.addEventListener("zsa:request-doc", function (event) { event.detail.receive(api); }, {once: true});
}());
