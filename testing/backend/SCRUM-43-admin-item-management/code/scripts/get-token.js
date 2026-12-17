// Logs in and prints only the token. Usage: node scripts/get-token.js <email> <password>
const [email, password] = process.argv.slice(2);

fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
})
  .then((r) => r.json())
  .then((d) => {
    if (!d.success) { console.error(d.message); process.exit(1); }
    console.log(d.token);
  })
  .catch((e) => { console.error(e.message); process.exit(1); });