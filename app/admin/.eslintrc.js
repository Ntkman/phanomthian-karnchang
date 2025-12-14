module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  parser: 'vue-eslint-parser', // ✅ parser สำหรับ .vue ไฟล์
  parserOptions: {
    parser: '@babel/eslint-parser', // ✅ ใช้ Babel สำหรับ <script> ใน .vue
    requireConfigFile: false,       // ✅ แก้ปัญหา No Babel config
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  extends: [
    'plugin:vue/vue3-essential',  // ✅ กฎพื้นฐานสำหรับ Vue 3
    'eslint:recommended'
  ],
  rules: {
    // สามารถเพิ่มกฎที่คุณต้องการได้ที่นี่ เช่น:
    // 'no-unused-vars': 'warn',
  }
};

