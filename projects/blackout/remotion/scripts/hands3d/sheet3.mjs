import fs from 'fs'; import { V3 } from './v3.mjs';
const keys = ['phone', 'remote', 'mug']; const off = { phone: [20, 80], remote: [10, 190], mug: [-10, 160] };
let h = `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${420 * 3}" height="520">`;
keys.forEach((k, i) => { h += `<clipPath id="c${i}"><rect width="420" height="520"/></clipPath><g transform="translate(${i * 420},0)" clip-path="url(#c${i})"><rect width="420" height="520" fill="#efe7da"/><g transform="translate(${off[k]})">${V3[k]()}</g></g>`; });
fs.writeFileSync(process.argv[2], h + '</svg></body></html>');
