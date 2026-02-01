const fs = require('fs')

const path = 'dictionaries/hy.json'
const data = JSON.parse(fs.readFileSync(path, 'utf8'))

if (!data.nav) data.nav = {}
if (!data.admin) data.admin = {}
if (!data.admin.sidebar) data.admin.sidebar = {}
if (!data.admin.dashboard) data.admin.dashboard = {}
if (!data.admin.dashboard.quick) data.admin.dashboard.quick = {}
if (!data.admin.about) data.admin.about = {}

data.nav.about = 'Մեր մասին'
data.admin.sidebar.about = 'Մեր մասին'
data.admin.dashboard.quick.about = 'Մեր մասին'
data.admin.dashboard.quick.about_sub = 'Կառավարել About էջը'

data.admin.about.title = 'Մեր մասին'
data.admin.about.subtitle = 'Կառավարեք About էջի բովանդակությունը'
data.admin.about.open_en = 'Բացել EN էջը'
data.admin.about.open_hy = 'Բացել HY էջը'
data.admin.about.save = 'Պահպանել փոփոխությունները'
data.admin.about.hero = 'Հերոս բաժին'
data.admin.about.story = 'Պատմություն'
data.admin.about.mission = 'Առաքելություն'
data.admin.about.vision = 'Տեսլական'
data.admin.about.values = 'Արժեքներ'
data.admin.about.stats = 'Վիճակագրություն'
data.admin.about.cta = 'Գործողություն կոչ'
data.admin.about.en = 'Անգլերեն'
data.admin.about.hy = 'Հայերեն'
data.admin.about.save_draft = 'Պահպանել սևագիր'
data.admin.about.publish = 'Հրապարակել'
data.admin.about.preview = 'Նախադիտում'

fs.writeFileSync(path, JSON.stringify(data, null, 2))
console.log('hy.json about labels fixed')
