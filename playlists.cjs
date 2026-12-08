const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function tagSize(bytes, offset) {
  return bytes[offset] * 2097152 + bytes[offset + 1] * 16384
    + bytes[offset + 2] * 128 + bytes[offset + 3];
}

function text(frame) {
  const data = frame.subarray(1);
  const encoding = ['latin1', 'utf-16le', 'utf-16be', 'utf-8'][frame[0]];
  if (!encoding) return '';
  const bigEndian = frame[0] === 1 && data[0] === 254 && data[1] === 255;
  return new TextDecoder(bigEndian ? 'utf-16be' : encoding)
    .decode(data).replace(/\0+$/g, '').replace(/\0/g, ', ').trim();
}

function cover(frame) {
  const mimeEnd = frame.indexOf(0, 1);
  if (mimeEnd < 1) return;
  const utf16 = frame[0] === 1 || frame[0] === 2;
  const step = utf16 ? 2 : 1;
  let start = mimeEnd + 2;
  while (start < frame.length && (frame[start] || (utf16 && frame[start + 1]))) start += step;
  const image = frame.subarray(start + step);
  let mime;
  if (image[0] === 255 && image[1] === 216) mime = 'image/jpeg';
  if (image.toString('ascii', 1, 4) === 'PNG') mime = 'image/png';
  if (image.toString('ascii', 8, 12) === 'WEBP') mime = 'image/webp';
  if (!mime) return;
  const hash = crypto.createHash('sha256').update(image).digest('hex').slice(0, 12);
  const extension = mime === 'image/jpeg' ? 'jpg' : mime.slice(6);
  const asset = 'assets/cover-' + hash + '.' + extension;
  fs.writeFileSync(path.join(__dirname, asset), image);
  return asset;
}

function metadata(filename) {
  const file = fs.openSync(filename, 'r');
  const tags = {};
  try {
    const header = Buffer.alloc(10);
    fs.readSync(file, header, 0, 10, 0);
    const version = header[3];
    if (header.toString('ascii', 0, 3) === 'ID3' && [3, 4].includes(version)) {
      const size = Math.min(tagSize(header, 6), 16 * 1024 * 1024);
      const data = Buffer.alloc(size);
      const length = fs.readSync(file, data, 0, size, 10);
      let pos = 0;
      if (length >= 4 && header[5] & 64) {
        pos = version === 4 ? tagSize(data, 0) : 4 + data.readUInt32BE(0);
      }
      while (pos + 10 <= length) {
        const id = data.toString('ascii', pos, pos + 4);
        const bytes = version === 4 ? tagSize(data, pos + 4) : data.readUInt32BE(pos + 4);
        pos += 10;
        if (!bytes || pos + bytes > length) break;
        const frame = data.subarray(pos, pos + bytes);
        if (id === 'TIT2') tags.title = text(frame);
        if (id === 'TPE1') tags.artist = text(frame);
        if (id === 'APIC' && !tags.cover) tags.cover = cover(frame);
        pos += bytes;
      }
    }
    const end = fs.fstatSync(file).size - 128;
    if (end >= 0 && (!tags.title || !tags.artist)) {
      const tail = Buffer.alloc(128);
      fs.readSync(file, tail, 0, 128, end);
      if (tail.toString('ascii', 0, 3) === 'TAG') {
        tags.title ||= tail.toString('latin1', 3, 33).split('\0')[0].trim();
        tags.artist ||= tail.toString('latin1', 33, 63).split('\0')[0].trim();
      }
    }
    return tags;
  } finally {
    fs.closeSync(file);
  }
}

function playlist(lang) {
  const folder = path.join(__dirname, 'audio', lang);
  if (!fs.existsSync(folder)) return [];
  const tracks = [];
  for (const entry of fs.readdirSync(folder, {withFileTypes: true})) {
    const match = /^(\d+)\.mp3$/i.exec(entry.name);
    if (!entry.isFile() || !match) continue;
    const number = Number(match[1]);
    if (!Number.isSafeInteger(number) || number < 1) continue;
    const filename = path.join(folder, entry.name);
    const info = metadata(filename);
    const hash = crypto.createHash('sha256').update(fs.readFileSync(filename)).digest('hex').slice(0, 12);
    const opus = 'audio/' + lang + '/' + match[1] + '.' + hash + '.opus';
    tracks.push({
      number,
      src: 'audio/' + lang + '/' + entry.name,
      opus: fs.existsSync(path.join(__dirname, opus)) ? opus : undefined,
      title: info.title || (lang === 'pt' ? 'Faixa ' : 'Track ') + number,
      artist: info.artist || 'MrRafa7x',
      cover: info.cover
    });
  }
  return tracks.sort((a, b) => a.number - b.number || a.src.localeCompare(b.src));
}

const tracks = {pt: playlist('pt'), en: playlist('en')};
const output = path.join(__dirname, 'playlists.js');
const temporary = output + '.' + process.pid + '.tmp';
fs.writeFileSync(temporary, 'const tracks = ' + JSON.stringify(tracks) + ';\n');
fs.renameSync(temporary, output);
console.log('Playlists atualizadas. PT ' + tracks.pt.length + ' | EN ' + tracks.en.length);

