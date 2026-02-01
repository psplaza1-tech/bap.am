const fs = require('fs')

const path = 'dictionaries/hy.json'
const data = JSON.parse(fs.readFileSync(path, 'utf8'))

if (!data.nav) data.nav = {}
if (!data.contact) data.contact = {}
if (!data.contact.labels) data.contact.labels = {}
if (!data.admin) data.admin = {}
if (!data.admin.sidebar) data.admin.sidebar = {}
if (!data.admin.dashboard) data.admin.dashboard = {}
if (!data.admin.dashboard.quick) data.admin.dashboard.quick = {}
if (!data.admin.contact) data.admin.contact = {}

data.nav.contact = 'Կապ'

data.contact.labels.phone = 'Հեռախոս'
data.contact.labels.email = 'Էլ․ հասցե'
data.contact.labels.address = 'Հասցե'
data.contact.labels.hours = 'Աշխատանքային ժամեր'
data.contact.labels.map = 'Գտնել մեզ'

data.admin.sidebar.contact = 'Կապ'
data.admin.dashboard.quick.contact = 'Կապ'
data.admin.dashboard.quick.contact_sub = 'Խմբագրել Կապ էջը'

data.admin.contact.title = 'Կապ'
data.admin.contact.subtitle = 'Կառավարեք Կապ էջի տվյալները'
data.admin.contact.open_en = 'Բացել EN էջը'
data.admin.contact.open_hy = 'Բացել HY էջը'
data.admin.contact.hero = 'Հերոս բաժին'
data.admin.contact.contact = 'Կոնտակտային տվյալներ'
data.admin.contact.address = 'Հասցե'
data.admin.contact.hours = 'Աշխատանքային ժամեր'
data.admin.contact.direct = 'Ուղիղ կապ'
data.admin.contact.map = 'Քարտեզ'
data.admin.contact.cta = 'Գործողություն կոչ'
data.admin.contact.en = 'Անգլերեն'
data.admin.contact.hy = 'Հայերեն'
data.admin.contact.save_draft = 'Պահպանել սևագիր'
data.admin.contact.publish = 'Հրապարակել'
data.admin.contact.preview = 'Նախադիտում'
data.admin.contact.phone_primary = 'Հիմնական հեռախոս'
data.admin.contact.phone_secondary = 'Լրացուցիչ հեռախոս'
data.admin.contact.email_primary = 'Հիմնական էլ․ հասցե'
data.admin.contact.email_secondary = 'Լրացուցիչ էլ․ հասցե'
data.admin.contact.map_placeholder = 'Տեղադրեք Google Maps embed հղումը'

fs.writeFileSync(path, JSON.stringify(data, null, 2))
console.log('hy.json contact labels fixed')
