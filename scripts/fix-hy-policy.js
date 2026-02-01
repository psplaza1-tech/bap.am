const fs = require('fs')

const path = 'dictionaries/hy.json'
const data = JSON.parse(fs.readFileSync(path, 'utf8'))

if (!data.cookie) data.cookie = {}
if (!data.policy) data.policy = {}

data.cookie.learn_more = 'Գաղտնիության քաղաքականություն'

data.policy.title = 'Գաղտնիության քաղաքականություն'
data.policy.updated = 'Վերջին թարմացում՝ 29 հունվար, 2026'
data.policy.intro = 'Այս քաղաքականությունը բացատրում է, թե ինչպես է StudentBiz-ը հավաքում, օգտագործում և պաշտպանում ձեր տվյալները։'
data.policy.sections = [
  {
    title: 'Ինչ ենք հավաքում',
    body: 'Մենք հավաքում ենք ձեր կողմից տրամադրված տվյալները և հիմնական վերլուծական տեղեկատվությունը՝ հարթակը բարելավելու համար։'
  },
  {
    title: 'Ինչպես ենք օգտագործում տվյալները',
    body: 'Տվյալներն օգտագործվում են կայքը սպասարկելու, դիմորդների հետ կապվելու և ծառայությունները բարելավելու համար։'
  },
  {
    title: 'Cookie-ներ',
    body: 'Cookie-ները օգնում են հիշել նախընտրությունները և գնահատել տրաֆիկը։ Կարող եք ընդունել կամ մերժել ոչ պարտադիր cookie-ները։'
  },
  {
    title: 'Ձեր իրավունքները',
    body: 'Կարող եք պահանջել ձեր տվյալների հասանելիություն կամ ջնջում՝ կապ հաստատելով մեր թիմի հետ։'
  }
]

fs.writeFileSync(path, JSON.stringify(data, null, 2))
console.log('hy.json policy labels fixed')
