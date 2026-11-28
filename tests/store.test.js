import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCart,escapeHTML,safeSocialURL,safeImageURL,validateProduct,readLocal} from '../src/validation.js';
const products = [{id:'snack',available:true},{id:'sold-out',available:false}];
test('basket removes deleted/unavailable products and rejects corrupt quantities', () => {
  assert.deepEqual(normalizeCart([{productId:'missing',qty:2},{productId:'sold-out',qty:1},{productId:'snack',qty:-2},{productId:'snack',qty:'3'},{productId:'snack',qty:2}],products),[{productId:'snack',qty:2}]);
});
test('duplicate basket entries merge with a 99-pack ceiling', () => {
  assert.deepEqual(normalizeCart([{productId:'snack',qty:70},{productId:'snack',qty:50}],products),[{productId:'snack',qty:99}]);
});
test('saved cloud products can be restored after the catalogue loads', () => {
  const saved = normalizeCart([{productId:'cloud-snack', qty:2}]);
  assert.deepEqual(normalizeCart(saved, products), []);
  assert.deepEqual(normalizeCart(saved, [{id:'cloud-snack', available:true}]), [{productId:'cloud-snack', qty:2}]);
});
test('injected HTML and script URLs cannot reach generated markup', () => {
  assert.equal(escapeHTML('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(safeSocialURL('javascript:alert(1)'), '');
  assert.equal(safeImageURL('data:image/svg+xml,<svg onload=alert(1)>'), '');
  assert.equal(safeImageURL('https://evil.example/image.png'), '');
});
test('invalid prices and IDs are rejected', () => {
  const p={id:'snack',name:'Snack',category:'Danut',price:325,description:'Peanut snack',available:true,popular:false};
  assert.doesNotThrow(() => validateProduct(p));
  for (const price of [0,-1,Infinity,NaN]) assert.throws(() => validateProduct({...p,price}));
  assert.throws(() => validateProduct({...p,id:"x');alert(1)//"}));
});
test('broken or blocked browser storage does not prevent shopping', () => {
  assert.deepEqual(readLocal('basket',[]),[]);
});
