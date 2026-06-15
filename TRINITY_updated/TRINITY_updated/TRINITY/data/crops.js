// data/crops.js — Crop data with Telugu names, mandi prices, weather
var CROPS = {
  "Black Cotton Soil": {
    "Kharif (June–Oct)": [{n:"Cotton",te:"పత్తి",s:95,p:6800,w:"Medium",wte:"మధ్యస్థం"},{n:"Soybean",te:"సోయాబీన్",s:88,p:4200,w:"Medium",wte:"మధ్యస్థం"},{n:"Pigeonpea (Tur)",te:"కంది పప్పు",s:82,p:7000,w:"Low",wte:"తక్కువ"}],
    "Rabi (Nov–Feb)":   [{n:"Wheat",te:"గోధుమ",s:90,p:2100,w:"High",wte:"ఎక్కువ"},{n:"Chickpea",te:"శనగ పప్పు",s:85,p:5400,w:"Low",wte:"తక్కువ"},{n:"Linseed",te:"అవిసె గింజ",s:72,p:5800,w:"Low",wte:"తక్కువ"}],
    "Zaid (Mar–May)":   [{n:"Watermelon",te:"పుచ్చకాయ",s:88,p:800,w:"Medium",wte:"మధ్యస్థం"},{n:"Cucumber",te:"దోసకాయ",s:80,p:1200,w:"Medium",wte:"మధ్యస్థం"},{n:"Moong Dal",te:"పెసర పప్పు",s:75,p:7500,w:"Low",wte:"తక్కువ"}]
  },
  "Red Soil": {
    "Kharif (June–Oct)": [{n:"Groundnut",te:"వేరుశనగ",s:92,p:5600,w:"Medium",wte:"మధ్యస్థం"},{n:"Finger Millet",te:"రాగులు",s:85,p:3400,w:"Low",wte:"తక్కువ"},{n:"Castor",te:"ఆముదం",s:80,p:5200,w:"Low",wte:"తక్కువ"}],
    "Rabi (Nov–Feb)":   [{n:"Sunflower",te:"పొద్దుతిరుగుడు",s:88,p:5700,w:"Medium",wte:"మధ్యస్థం"},{n:"Bengal Gram",te:"చనా (శనగలు)",s:83,p:5100,w:"Low",wte:"తక్కువ"},{n:"Safflower",te:"కుసుమ",s:70,p:5500,w:"Low",wte:"తక్కువ"}],
    "Zaid (Mar–May)":   [{n:"Groundnut",te:"వేరుశనగ",s:87,p:5600,w:"Medium",wte:"మధ్యస్థం"},{n:"Sesame",te:"నువ్వులు",s:78,p:9000,w:"Low",wte:"తక్కువ"},{n:"Moong",te:"పెసలు",s:74,p:7500,w:"Low",wte:"తక్కువ"}]
  },
  "Alluvial Soil": {
    "Kharif (June–Oct)": [{n:"Paddy (Rice)",te:"వరి (బియ్యం)",s:96,p:2200,w:"High",wte:"ఎక్కువ"},{n:"Maize",te:"మొక్కజొన్న",s:89,p:1800,w:"Medium",wte:"మధ్యస్థం"},{n:"Sugarcane",te:"చెరకు",s:85,p:3500,w:"High",wte:"ఎక్కువ"}],
    "Rabi (Nov–Feb)":   [{n:"Wheat",te:"గోధుమ",s:93,p:2100,w:"High",wte:"ఎక్కువ"},{n:"Mustard",te:"ఆవాలు",s:87,p:5400,w:"Low",wte:"తక్కువ"},{n:"Potato",te:"బంగాళాదుంప",s:82,p:1500,w:"Medium",wte:"మధ్యస్థం"}],
    "Zaid (Mar–May)":   [{n:"Maize",te:"మొక్కజొన్న",s:85,p:1800,w:"Medium",wte:"మధ్యస్థం"},{n:"Vegetables",te:"కూరగాయలు",s:80,p:2000,w:"Medium",wte:"మధ్యస్థం"},{n:"Watermelon",te:"పుచ్చకాయ",s:76,p:800,w:"Medium",wte:"మధ్యస్థం"}]
  },
  "Sandy Soil": {
    "Kharif (June–Oct)": [{n:"Pearl Millet",te:"సజ్జలు (బజ్రా)",s:90,p:2300,w:"Low",wte:"తక్కువ"},{n:"Groundnut",te:"వేరుశనగ",s:84,p:5600,w:"Medium",wte:"మధ్యస్థం"},{n:"Cowpea",te:"అలసంద",s:76,p:5000,w:"Low",wte:"తక్కువ"}],
    "Rabi (Nov–Feb)":   [{n:"Mustard",te:"ఆవాలు",s:86,p:5400,w:"Low",wte:"తక్కువ"},{n:"Barley",te:"యవలు (బార్లీ)",s:80,p:1700,w:"Low",wte:"తక్కువ"},{n:"Chickpea",te:"శనగ పప్పు",s:75,p:5400,w:"Low",wte:"తక్కువ"}],
    "Zaid (Mar–May)":   [{n:"Watermelon",te:"పుచ్చకాయ",s:90,p:800,w:"Medium",wte:"మధ్యస్థం"},{n:"Musk Melon",te:"ఖర్బూజా",s:82,p:1000,w:"Medium",wte:"మధ్యస్థం"},{n:"Moong",te:"పెసలు",s:72,p:7500,w:"Low",wte:"తక్కువ"}]
  }
};

var ADVISORY = {
  en: {
    "Borewell":        "Check borewell before sowing. Use drip/sprinkler irrigation to save water.",
    "Canal / River":   "Monitor canal schedule. Plan sowing 2 weeks after canal opening.",
    "Rainfed":         "Wait for 2 rain days (>25mm). Use mulching to retain soil moisture.",
    "Drip Irrigation": "40% water savings possible. Use fertigation for best nutrient delivery."
  },
  te: {
    "Borewell":        "Sow చేయడానికి ముందు borewell check చేయండి. Drip/sprinkler వాడి water save చేయండి.",
    "Canal / River":   "Canal schedule monitor చేయండి. Canal open అయిన 2 weeks తర్వాత sowing plan చేయండి.",
    "Rainfed":         "2 rain days (>25mm) తర్వాత sow చేయండి. Mulching తో moisture maintain చేయండి.",
    "Drip Irrigation": "40% water savings possible. Roots కి directly nutrients కోసం fertigation వాడండి."
  }
};

var MANDI = [
  {c:"Paddy",    te:"వరి",           p:"2,183", ch:"+1.2%", up:true},
  {c:"Cotton",   te:"పత్తి",          p:"6,840", ch:"+0.8%", up:true},
  {c:"Maize",    te:"మొక్కజొన్న",    p:"1,820", ch:"-0.5%", up:false},
  {c:"Soybean",  te:"సోయాబీన్",      p:"4,210", ch:"+2.1%", up:true},
  {c:"Tur Dal",  te:"కంది పప్పు",    p:"7,050", ch:"-1.0%", up:false},
  {c:"Groundnut",te:"వేరుశనగ",        p:"5,640", ch:"+0.3%", up:true}
];

// Sowing calendar data: score per month (1=good,2=ok,3=bad,0=empty)
var SOWING_DATA = {
  "Cotton / పత్తి":    [0,0,3,3,1,1,1,2,3,3,3,3],
  "Paddy / వరి":       [3,3,3,3,3,1,1,1,2,3,3,3],
  "Maize / మొక్కజొన్న":[3,3,3,2,1,1,1,2,2,1,2,3],
  "Groundnut / వేరుశనగ":[3,3,3,1,1,1,2,2,1,2,3,3],
  "Soybean / సోయాబీన్":[3,3,3,3,2,1,1,2,3,3,3,3],
  "Wheat / గోధుమ":     [3,3,3,3,3,3,3,3,3,3,1,1],
  "Chickpea / శనగ":    [3,3,3,3,3,3,3,3,3,3,1,1]
};
var MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var MONTHS_TE = ["జన","ఫిబ్","మార్","ఏప్రి","మే","జూన్","జూలై","ఆగ","సెప్","అక్టో","నవ","డిసె"];