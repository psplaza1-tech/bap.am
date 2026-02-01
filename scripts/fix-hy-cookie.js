const fs = require('fs')

const path = 'dictionaries/hy.json'
const data = JSON.parse(fs.readFileSync(path, 'utf8'))

if (!data.cookie) data.cookie = {}

data.cookie.title = 'Մենք օգտագործում ենք cookie-ներ'
data.cookie.description = 'Մենք օգտագործում ենք cookie-ներ՝ փորձը բարելավելու և տրաֆիկը վերլուծելու համար։ Կարող եք ընդունել կամ մերժել ոչ պարտադիր cookie-ները։'
data.cookie.accept = 'Ընդունել'
data.cookie.decline = 'Մերժել'

fs.writeFileSync(path, JSON.stringify(data, null, 2))
console.log('hy.json cookie labels fixed')
