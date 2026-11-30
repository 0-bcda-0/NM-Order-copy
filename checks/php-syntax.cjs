const Engine = require('php-parser');
const fs = require('node:fs');
const path = require('node:path');
new Engine({parser:{version:'7.4',suppressErrors:false}}).parseCode(fs.readFileSync(path.join(__dirname,'../nishman-order-copy/nishman-order-copy.php'),'utf8'));
console.log('PASS: PHP 7.4 syntax. WordPress runtime not exercised.');
