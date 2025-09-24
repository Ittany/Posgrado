const bcrypt = require('bcrypt');

// Leer la contraseña desde la terminal
const readline = require('readline').createInterface({
  input: process.stdin,
  output: process.stdout
});

readline.question('Ingresa la contraseña que quieres hashear: ', (password) => {
  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      console.error('❌ Error al generar hash:', err);
    } else {
      console.log('✅ Hash generado:');
      console.log(hash);
    }
    readline.close();
  });
});
