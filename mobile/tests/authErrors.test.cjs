const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const sourcePath = path.join(__dirname, '..', 'src', 'utils', 'authErrors.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const utilityModule = { exports: {} };
new Function('module', 'exports', compiled)(
  utilityModule,
  utilityModule.exports
);
const { getAuthErrorCode, getAuthErrorMessage } = utilityModule.exports;

test('maps Firebase auth errors without relying on instanceof', () => {
  assert.equal(
    getAuthErrorMessage({ code: 'auth/invalid-credential' }, 'signIn'),
    'Email hoặc mật khẩu chưa chính xác.'
  );
  assert.match(
    getAuthErrorMessage({ code: 'auth/unauthorized-domain' }, 'signIn'),
    /Authorized domains/
  );
});

test('provides operation-specific safe messages for unknown failures', () => {
  assert.equal(
    getAuthErrorMessage(new Error('private internal detail'), 'signUp'),
    'Không thể tạo tài khoản lúc này. Hãy thử lại sau.'
  );
  assert.match(
    getAuthErrorMessage({ code: 'auth/new-error' }, 'passwordReset'),
    /Mã lỗi: auth\/new-error/
  );
});

test('extracts an error code only from a string code property', () => {
  assert.equal(getAuthErrorCode({ code: 'auth/network-request-failed' }), 'auth/network-request-failed');
  assert.equal(getAuthErrorCode({ code: 123 }), null);
  assert.equal(getAuthErrorCode(null), null);
});
