const { chromium } = require('playwright');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../nishman-order-copy');
const script = path.join(root, 'assets/order-copy.js');
assert.ok(fs.existsSync(script), 'Order copy feature has not been implemented');
const server = http.createServer((req,res)=>{
  const file = req.url === '/' ? path.join(__dirname,'fixture.html') : path.join(root,req.url);
  if (!fs.existsSync(file)) { res.writeHead(404);res.end();return; }
  res.setHeader('Content-Type', file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');
  res.end(fs.readFileSync(file));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});
  try {
    const context = await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:1400,height:800}});
    const page = await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin);
    assert.equal(await page.locator('.nmoc-copy').count(),6,'Five address/contact buttons plus one order total button');
    assert.equal(await page.locator('[aria-label="Kopiraj: Mjesto"]').count(),0,'No city copy button');
    assert.equal(await page.locator('#woocommerce-order-items .nmoc-copy').count(),1,'Only Order Total has a copy button');
    assert.ok(await page.locator('.nmoc-total-copy').evaluate(b=>b.parentElement.classList.contains('label') && b===b.parentElement.firstElementChild),'Total button appears before Order Total label');
    const values=['Marko Čović','marko@example.test','+385991234567','Glavna 40A','40326','13,50'];
    for(let i=0;i<values.length;i++){
      const button=page.locator('.nmoc-copy').nth(i);
      assert.equal(await button.getAttribute('type'),'button');
      await button.click();
      await page.waitForFunction(()=>document.querySelector('.nmoc-status')?.textContent==='Kopirano.');
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),values[i]);
    }
    assert.equal(await page.evaluate(()=>window.submitted),false,'Copy never submits order');
    assert.equal(await page.locator('input[name=untouched]').inputValue(),'Original');
    assert.equal(await page.locator('a[href^="mailto:"]').count(),1,'Email link remains usable');
    assert.equal(await page.locator('a[href^="tel:"]').count(),2,'Phone links remain usable');
    await page.addScriptTag({path:script});
    assert.equal(await page.locator('.nmoc-copy').count(),6,'Repeated initialization adds no duplicate buttons');
    // Simulate WooCommerce/extension replacing visible shipping details.
    await page.evaluate(()=>{document.querySelectorAll('.order_data_column')[2].querySelector('.address p').innerHTML='Nova 2<br>Sveta Marija<br>40326';document.querySelector('#_shipping_address_1').value='Nova 2';});
    await page.waitForFunction(()=>document.querySelectorAll('.nmoc-copy').length===6);
    await page.locator('.nmoc-copy').nth(3).click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'Nova 2','Replacement copies current visible value');
    // Browser without Clipboard API uses the real execCommand fallback.
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined}));
    await page.locator('.nmoc-copy').nth(0).click();
    await page.waitForFunction(()=>document.querySelector('.nmoc-status').textContent==='Kopirano.');
    await page.evaluate(()=>delete navigator.clipboard);
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'Marko Čović','Legacy fallback writes actual clipboard');
    // Both mechanisms denied: never falsely report success.
    await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}});document.execCommand=()=>false;});
    await page.locator('.nmoc-copy').nth(4).click();
    await page.waitForFunction(()=>document.querySelector('.nmoc-status').textContent.includes('Nije moguće'));
    assert.equal(await page.locator('.nmoc-copy.is-error').count(),1);
    assert.equal(await page.locator('textarea.nmoc-fallback').count(),0,'Clipboard helper removed');
    // Missing values must not gain copy controls (nor copy labels or notes).
    await page.goto(origin);
    await page.evaluate(()=>{const cols=document.querySelectorAll('.order_data_column');cols[1].querySelector('.address').innerHTML='<p class="none_set">No billing address set.</p>';cols[2].querySelector('.address').innerHTML='<p class="none_set">No shipping address set.</p><p class="order_note">Sveta Marija</p>';});
    await page.waitForFunction(()=>document.querySelectorAll('#order_data .nmoc-copy').length===0);
    // Combined city/postcode remains one row; country and company excluded.
    await page.evaluate(()=>document.querySelectorAll('.order_data_column')[2].querySelector('.address').innerHTML='<p>Company d.o.o.<br>Glavna 40A<br>40326 Sveta Marija<br>Hrvatska</p>');
    await page.waitForFunction(()=>document.querySelectorAll('#order_data .nmoc-copy').length===2);
    await page.locator('.nmoc-copy').nth(1).click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'40326','Combined address copies postcode without city');
    // WooCommerce replaces totals via AJAX; the total button must reappear once.
    await page.evaluate(()=>{document.querySelector('#woocommerce-order-items .inside').innerHTML='<div class="wc-order-totals-items"><table class="wc-order-totals"><tr><td class="label">Ukupno narudžbe:</td><td></td><td class="total"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">€</span>&nbsp;1.234,50</bdi></span></td></tr></table></div>';});
    await page.waitForFunction(()=>document.querySelectorAll('.nmoc-total-copy').length===1);
    await page.locator('.nmoc-total-copy').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'1.234,50','Localized totals and leading currency preserve numeric format');
    await page.evaluate(()=>document.querySelector('#woocommerce-order-items bdi').innerHTML='0,00&nbsp;<span class="woocommerce-Price-currencySymbol">€</span>');
    await page.locator('.nmoc-total-copy').focus();await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'0,00','Keyboard copies current total including zero');
    assert.equal(await page.evaluate(()=>window.submitted),false);
    assert.deepEqual(errors,[]);
    await page.goto(origin);await page.screenshot({path:path.join(__dirname,'preview.png')});
    // Narrow viewport: controls stay adjacent and don't overflow their columns.
    await page.setViewportSize({width:390,height:844});
    await page.addStyleTag({content:'.order_data_column_container{display:block}.order_data_column{width:100%}#order_data{padding:12px}body{margin:8px}'});
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.nmoc-line')].every(row=>row.getBoundingClientRect().right<=row.closest('.order_data_column').getBoundingClientRect().right+1)));
    console.log('PASS: 5 contact/address fields and Order Total, Unicode/+phone, no submit, preserved links, idempotence, replaced address, actual fallback, failure feedback, missing fields, combined address, mobile layout, AJAX totals, numeric amount without currency, zero, keyboard; no browser errors.');
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
