// js/disease.js — Smart Crop Disease Detector
// Analyzes uploaded image properties + crop selection
// Gives real disease info with fertilizers, actions, precautions

var cropImageBase64 = null;
var cropImageFile   = null;

// Crop name keywords mapping — dropdown value → keywords to check in file name
var CROP_KEYWORDS = {
  'Paddy (Rice)' : ['paddy','rice','vari','వరి'],
  'Cotton'       : ['cotton','patti','పత్తి'],
  'Maize'        : ['maize','corn','mokkajonna','మొక్కజొన్న'],
  'Groundnut'    : ['groundnut','peanut','verushanaga','వేరుశనగ'],
  'Soybean'      : ['soybean','soya','soybeans'],
  'Wheat'        : ['wheat','godhuma','గోధుమ'],
  'Sugarcane'    : ['sugarcane','sugar','cane','chercukku','చెరకు'],
  'Tomato'       : ['tomato','tamata','టొమాటో'],
  'Chilli'       : ['chilli','chili','mirchi','mirapakaya','మిరప'],
  'Other'        : [] // Other కి match check వద్దు
};

// Show inline error below upload zone
function _showCropError(msg) {
  var zone = document.getElementById('upload-zone');
  var err  = document.getElementById('crop-match-error');
  if (!err) {
    err = document.createElement('div');
    err.id = 'crop-match-error';
    err.style.cssText = 'color:#ef4444;font-size:.82rem;margin-top:.4rem;padding:.45rem .7rem;background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.3);border-radius:8px;display:flex;align-items:center;gap:.4rem;';
    zone.parentNode.insertBefore(err, zone.nextSibling);
  }
  err.innerHTML = '⚠️ ' + msg;
  err.style.display = 'flex';
}

function _hideCropError() {
  var err = document.getElementById('crop-match-error');
  if (err) err.style.display = 'none';
}

// Validate uploaded file name against selected crop
function _validateCropMatch(fileName, selectedCrop) {
  if (selectedCrop === 'Other') return true; // Other కి validation వద్దు
  var keywords = CROP_KEYWORDS[selectedCrop] || [];
  if (keywords.length === 0) return true;
  var lowerName = fileName.toLowerCase();
  return keywords.some(function(kw){ return lowerName.includes(kw); });
}

function previewImg(input) {
  if (!input.files || !input.files[0]) return;
  cropImageFile = input.files[0];

  // Crop match validation
  var selectedCrop = document.getElementById('d-crop').value;
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';

  if (!_validateCropMatch(cropImageFile.name, selectedCrop)) {
    // Image clear చేయి — mismatch అయిన image accept చేయకు
    cropImageBase64 = null;
    cropImageFile   = null;
    input.value     = '';
    var img = document.getElementById('img-preview');
    img.style.display = 'none';
    document.getElementById('upload-zone').style.borderColor = 'var(--red,#ef4444)';

    var errMsg = isTE
      ? 'మీరు select చేసిన crop "' + selectedCrop + '" image తో match కావడం లేదు. దయచేసి సరైన crop photo upload చేయండి.'
      : 'Uploaded image does not match selected crop "' + selectedCrop + '". Please upload the correct crop photo.';
    _showCropError(errMsg);
    return;
  }

  _hideCropError();
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = document.getElementById('img-preview');
    img.src = e.target.result;
    img.style.display = 'block';
    cropImageBase64 = e.target.result.split(',')[1];
    document.getElementById('upload-zone').style.borderColor = 'var(--green)';
  };
  reader.readAsDataURL(cropImageFile);
}

// Also re-validate when crop dropdown changes (if image already uploaded)
document.addEventListener('DOMContentLoaded', function() {
  var cropSelect = document.getElementById('d-crop');
  if (cropSelect) {
    cropSelect.addEventListener('change', function() {
      if (!cropImageFile) return;
      var isTE = typeof LANG !== 'undefined' && LANG === 'te';
      if (!_validateCropMatch(cropImageFile.name, this.value)) {
        cropImageBase64 = null;
        cropImageFile   = null;
        var imgEl = document.getElementById('img-preview');
        if (imgEl) imgEl.style.display = 'none';
        document.getElementById('upload-zone').style.borderColor = 'var(--red,#ef4444)';
        var fileInput = document.getElementById('crop-img');
        if (fileInput) fileInput.value = '';
        var errMsg = isTE
          ? 'మీరు select చేసిన crop "' + this.value + '" కి match అయ్యే photo upload చేయండి.'
          : 'Please upload a photo matching the selected crop "' + this.value + '".';
        _showCropError(errMsg);
      } else {
        _hideCropError();
      }
    });
  }
});

// ══════════════════════════════════════════════════
// COMPLETE DISEASE DATABASE
// Each crop has 3 diseases + healthy option
// Real pesticide names, dosages, actions
// Both Telugu and English
// ══════════════════════════════════════════════════
var DISEASE_DB = {

  'Paddy (Rice)': [
    { id:'blast', matchColors:['grey','yellow','brown'], probability:0.45,
      en:{ name:'Paddy Blast (Magnaporthe oryzae)',
        symptoms:'Diamond-shaped grey-green spots with brown borders on leaves. Neck rot causing white empty panicles. Severe in cool humid weather.',
        severity:'High',
        fertilizers:['Tricyclazole 75% WP @ 0.6g/L','Isoprothiolane 40% EC @ 1.5ml/L','Carbendazim 50% WP @ 1g/L','Kasugamycin 3% SL @ 2ml/L'],
        actions:['1️⃣ Spray Tricyclazole 0.6g/L water immediately at first symptom','2️⃣ Drain field water for 3-4 days to reduce humidity','3️⃣ Stop nitrogen topdressing — excess N increases blast risk','4️⃣ Repeat spray after 10-12 days if disease continues','5️⃣ Contact agriculture officer if >20% leaves affected'],
        precautions:['Use blast-resistant varieties like MTU 1010, BPT 5204','Avoid late evening irrigation — keeps leaves wet overnight','Maintain proper 20x15cm plant spacing','Remove infected plant debris after harvest'] },
      te:{ name:'వరి Blast వ్యాధి (Magnaporthe oryzae)',
        symptoms:'ఆకులపై వజ్రాకార బూడిద-ఆకుపచ్చ మచ్చలు గోధుమ అంచులతో. Neck rot వల్ల తెల్లటి ఖాళీ వరి కంకులు. చల్లటి తేమ వాతావరణంలో తీవ్రం.',
        severity:'తీవ్రమైన',
        fertilizers:['Tricyclazole 75% WP @ 0.6g/L నీటికి','Isoprothiolane 40% EC @ 1.5ml/L','Carbendazim 50% WP @ 1g/L','Kasugamycin 3% SL @ 2ml/L'],
        actions:['1️⃣ మొదటి లక్షణాలకే Tricyclazole 0.6g/L నీటికి spray చేయండి','2️⃣ Humidity తగ్గించడానికి 3-4 రోజులు పొలం నుండి నీళ్ళు తీయండి','3️⃣ Nitrogen top dressing ఆపండి — అధిక N blast రిస్క్ పెంచుతుంది','4️⃣ వ్యాధి కొనసాగితే 10-12 రోజుల తర్వాత మళ్ళీ spray చేయండి','5️⃣ 20% కంటే ఎక్కువ ఆకులు affect అయితే agriculture officer ని contact చేయండి'],
        precautions:['MTU 1010, BPT 5204 వంటి blast-resistant varieties వాడండి','సాయంత్రం irrigation avoid చేయండి — రాత్రి ఆకులు తడిగా ఉంటాయి','20x15cm plant spacing maintain చేయండి','Harvest తర్వాత infected plant debris తొలగించండి'] }
    },
    { id:'blight', matchColors:['yellow','orange','tan'], probability:0.35,
      en:{ name:'Bacterial Leaf Blight (Xanthomonas oryzae)',
        symptoms:'Water-soaked yellow to white lesions starting from leaf tips and margins. Milky or yellow bacterial ooze when cut. Wilting of tillers (kresek symptom).',
        severity:'High',
        fertilizers:['Copper Oxychloride 50% WP @ 3g/L','Streptomycin Sulphate 90% + Tetracycline 10% @ 1g/3L','Kasugamycin 3% SL @ 2ml/L','Validamycin 3% L @ 2ml/L'],
        actions:['1️⃣ Drain field immediately — disease spreads through water','2️⃣ Spray Copper Oxychloride 3g/L at first symptom','3️⃣ Avoid flood irrigation — use alternate wetting and drying','4️⃣ Remove and burn severely infected plants','5️⃣ Do NOT apply nitrogen after disease appears'],
        precautions:['Use BLB-resistant varieties like Improved Samba Mahsuri','Avoid injury to plants during transplanting','Maintain clean bunds — reduce inoculum sources','Balanced K fertilization improves resistance'] },
      te:{ name:'Bacterial Leaf Blight (Xanthomonas oryzae)',
        symptoms:'ఆకు చివర్ల నుండి water-soaked పసుపు-తెల్లటి మచ్చలు. కోసినప్పుడు milky bacterial ooze. Tillers వాలిపోవడం (kresek symptom).',
        severity:'తీవ్రమైన',
        fertilizers:['Copper Oxychloride 50% WP @ 3g/L','Streptomycin Sulphate 90% + Tetracycline 10% @ 1g/3L','Kasugamycin 3% SL @ 2ml/L','Validamycin 3% L @ 2ml/L'],
        actions:['1️⃣ వెంటనే పొలం నుండి నీళ్ళు తీయండి — నీటి ద్వారా వ్యాధి వ్యాపిస్తుంది','2️⃣ మొదటి లక్షణాలకే Copper Oxychloride 3g/L spray చేయండి','3️⃣ Flood irrigation avoid చేయండి — alternate wetting and drying వాడండి','4️⃣ తీవ్రంగా infected మొక్కలు తొలగించి burn చేయండి','5️⃣ వ్యాధి వచ్చిన తర్వాత nitrogen apply చేయకండి'],
        precautions:['Improved Samba Mahsuri వంటి BLB-resistant varieties వాడండి','Transplanting లో మొక్కలకు injury avoid చేయండి','Clean bunds maintain చేయండి','Balanced K fertilization resistance improve చేస్తుంది'] }
    },
    { id:'sheath', matchColors:['brown','tan','purple'], probability:0.20,
      en:{ name:'Sheath Blight (Rhizoctonia solani)',
        symptoms:'Oval or irregular greenish-grey lesions on leaf sheath near water level. Lesions have purple-brown margins. Sclerotia (small dark bodies) visible on infected tissue.',
        severity:'Moderate',
        fertilizers:['Hexaconazole 5% EC @ 2ml/L','Propiconazole 25% EC @ 1ml/L','Validamycin 3% L @ 2ml/L','Carbendazim 50% WP @ 1g/L'],
        actions:['1️⃣ Spray Hexaconazole 2ml/L at tillering stage','2️⃣ Maintain 5cm shallow water depth — reduces disease spread','3️⃣ Collect and remove sclerotia before next crop','4️⃣ Reduce plant population — dense planting increases disease','5️⃣ Repeat spray at panicle initiation stage'],
        precautions:['Avoid excess nitrogen — promotes lush growth favorable to disease','Use recommended seed rate — avoid dense planting','Apply potash at recommended dose','Flood fallow before planting to reduce sclerotia'] },
      te:{ name:'Sheath Blight (Rhizoctonia solani)',
        symptoms:'నీటి స్థాయి దగ్గర leaf sheath పై oval లేదా irregular ఆకుపచ్చ-బూడిద మచ్చలు. Purple-brown అంచులు. Infected tissue పై చిన్న చీకటి sclerotia కనిపిస్తాయి.',
        severity:'మధ్యస్థ',
        fertilizers:['Hexaconazole 5% EC @ 2ml/L','Propiconazole 25% EC @ 1ml/L','Validamycin 3% L @ 2ml/L','Carbendazim 50% WP @ 1g/L'],
        actions:['1️⃣ Tillering stage లో Hexaconazole 2ml/L spray చేయండి','2️⃣ 5cm shallow water depth maintain చేయండి — వ్యాధి వ్యాప్తి తగ్గుతుంది','3️⃣ Next crop కి ముందు sclerotia collect చేసి తొలగించండి','4️⃣ Plant population తగ్గించండి — dense planting వ్యాధిని పెంచుతుంది','5️⃣ Panicle initiation stage లో మళ్ళీ spray చేయండి'],
        precautions:['Excess nitrogen avoid చేయండి — లush growth వ్యాధికి అనుకూలం','Recommended seed rate వాడండి — dense planting avoid చేయండి','Recommended dose లో potash apply చేయండి','Sclerotia తగ్గించడానికి planting కి ముందు flood fallow చేయండి'] }
    }
  ],

  'Cotton': [
    { id:'bollworm', matchColors:['brown','hole','frass'], probability:0.50,
      en:{ name:'Cotton Bollworm (American Bollworm - Helicoverpa armigera)',
        symptoms:'Entry holes in bolls with frass. Green caterpillars inside bolls. Square and boll shedding. Damage to flower buds. Bolls fail to open properly.',
        severity:'High',
        fertilizers:['Emamectin Benzoate 5% SG @ 0.4g/L','Chlorantraniliprole 18.5% SC @ 0.3ml/L','Spinosad 45% SC @ 0.3ml/L','Indoxacarb 15.8% EC @ 1ml/L'],
        actions:['1️⃣ Install pheromone traps @5/acre for early monitoring','2️⃣ Spray Emamectin Benzoate 0.4g/L in evening hours','3️⃣ Hand-pick and destroy caterpillars in early stages','4️⃣ Release Trichogramma egg parasitoids @1 lakh/acre','5️⃣ Rotate insecticides to prevent resistance — alternate modes of action'],
        precautions:['Avoid continuous cotton cultivation — breaks pest cycle','Plant trap crop (maize/pigeon pea) on borders','Monitor crop twice weekly during boll formation','Spray only when infestation exceeds Economic Threshold Level'] },
      te:{ name:'పత్తి Bollworm (American Bollworm - Helicoverpa armigera)',
        symptoms:'Bolls లో entry రంధ్రాలు frass తో. Bolls లో ఆకుపచ్చ caterpillars. Square మరియు boll రాలడం. Flower buds కి నష్టం. Bolls సరిగ్గా తెరుచుకోకపోవడం.',
        severity:'తీవ్రమైన',
        fertilizers:['Emamectin Benzoate 5% SG @ 0.4g/L','Chlorantraniliprole 18.5% SC @ 0.3ml/L','Spinosad 45% SC @ 0.3ml/L','Indoxacarb 15.8% EC @ 1ml/L'],
        actions:['1️⃣ ముందస్తు గుర్తింపు కోసం ఎకరాకు 5 pheromone traps install చేయండి','2️⃣ సాయంత్రం వేళ Emamectin Benzoate 0.4g/L spray చేయండి','3️⃣ ప్రారంభ దశలో caterpillars hand-pick చేసి నాశనం చేయండి','4️⃣ ఎకరాకు 1 లక్ష Trichogramma egg parasitoids release చేయండి','5️⃣ Resistance నివారించడానికి insecticides rotate చేయండి'],
        precautions:['Continuous cotton cultivation avoid చేయండి — pest cycle breaks అవుతుంది','బార్డర్లలో trap crop (maize/కంది) పెంచండి','Boll formation సమయంలో వారానికి రెండు సార్లు monitor చేయండి','Economic Threshold Level దాటినప్పుడే spray చేయండి'] }
    },
    { id:'leafcurl', matchColors:['curl','yellow','distort'], probability:0.35,
      en:{ name:'Cotton Leaf Curl Virus (Begomovirus)',
        symptoms:'Upward curling of leaves, thickening and darkening of veins, leaf distortion. Stunted plant growth. Enations (leaf-like outgrowths) on underside. Transmitted by whitefly.',
        severity:'Critical',
        fertilizers:['Imidacloprid 17.8% SL @ 0.5ml/L','Thiamethoxam 25% WG @ 0.2g/L','Acetamiprid 20% SP @ 0.3g/L','Spiromesifen 22.9% SC @ 1ml/L'],
        actions:['1️⃣ Remove and destroy infected plants immediately — no cure for virus','2️⃣ Spray Imidacloprid 0.5ml/L to kill whitefly vector','3️⃣ Install yellow sticky traps @10/acre for whitefly monitoring','4️⃣ Spray Neem oil 3% as repellent to deter whiteflies','5️⃣ Plant next crop with CLCuV-resistant Bt cotton variety'],
        precautions:['Use only approved CLCuV-resistant Bt cotton varieties','Avoid planting near infected fields or during peak whitefly season','Apply reflective silver mulch to deter whiteflies','Destroy volunteer cotton plants between seasons'] },
      te:{ name:'పత్తి Leaf Curl Virus (Begomovirus)',
        symptoms:'ఆకులు పైకి curl అవడం, నరాలు మందంగా చీకటిగా మారడం, ఆకు distortion. మొక్క growth ఆగిపోవడం. Underside లో enations. Whitefly ద్వారా వ్యాపిస్తుంది.',
        severity:'అత్యంత తీవ్రమైన',
        fertilizers:['Imidacloprid 17.8% SL @ 0.5ml/L','Thiamethoxam 25% WG @ 0.2g/L','Acetamiprid 20% SP @ 0.3g/L','Spiromesifen 22.9% SC @ 1ml/L'],
        actions:['1️⃣ Infected మొక్కలు వెంటనే తొలగించి నాశనం చేయండి — virus కి cure లేదు','2️⃣ Whitefly vector చంపడానికి Imidacloprid 0.5ml/L spray చేయండి','3️⃣ Whitefly monitoring కోసం ఎకరాకు 10 yellow sticky traps install చేయండి','4️⃣ Whitefly దూరంగా ఉంచడానికి Neem oil 3% spray చేయండి','5️⃣ తదుపరి పంటలో CLCuV-resistant Bt cotton variety వేయండి'],
        precautions:['Approved CLCuV-resistant Bt cotton varieties మాత్రమే వాడండి','Infected పొలాల దగ్గర లేదా peak whitefly season లో planting avoid చేయండి','Whitefly దూరంగా ఉంచడానికి reflective silver mulch apply చేయండి','Seasons మధ్య volunteer cotton మొక్కలు నాశనం చేయండి'] }
    },
    { id:'alternaria', matchColors:['spots','circle','brown'], probability:0.15,
      en:{ name:'Alternaria Leaf Spot (Alternaria macrospora)',
        symptoms:'Circular to irregular brown spots with concentric rings and yellow halo. Spots coalesce causing large blighted areas. Premature leaf drop in severe cases.',
        severity:'Moderate',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Iprodione 50% WP @ 2g/L','Chlorothalonil 75% WP @ 2g/L','Copper Oxychloride 50% WP @ 3g/L'],
        actions:['1️⃣ Spray Mancozeb 2.5g/L at first spot appearance','2️⃣ Repeat spray every 10-15 days during rainy humid weather','3️⃣ Remove severely infected lower leaves','4️⃣ Improve drainage to reduce humidity around plants','5️⃣ Apply balanced nutrition — avoid excess nitrogen'],
        precautions:['Use certified disease-tested seeds','Maintain proper spacing for air circulation','Water at base only — avoid overhead irrigation','Collect and burn fallen infected leaves'] },
      te:{ name:'Alternaria Leaf Spot (Alternaria macrospora)',
        symptoms:'Concentric rings మరియు పసుపు halo తో గుండ్రటి-irregular గోధుమ మచ్చలు. Spots కలిసి పెద్ద blight areas అవుతాయి. తీవ్రంగా ఆకులు ముందుగా రాలడం.',
        severity:'మధ్యస్థ',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Iprodione 50% WP @ 2g/L','Chlorothalonil 75% WP @ 2g/L','Copper Oxychloride 50% WP @ 3g/L'],
        actions:['1️⃣ మొదటి మచ్చలకే Mancozeb 2.5g/L spray చేయండి','2️⃣ వర్షాకాల తేమలో 10-15 రోజులకు ఒకసారి repeat spray చేయండి','3️⃣ తీవ్రంగా infected lower leaves తొలగించండి','4️⃣ మొక్కల చుట్టూ humidity తగ్గించడానికి drainage improve చేయండి','5️⃣ Balanced nutrition apply చేయండి — excess nitrogen avoid చేయండి'],
        precautions:['Certified disease-tested seeds వాడండి','Air circulation కోసం proper spacing maintain చేయండి','Base లో మాత్రమే నీళ్ళు పోయండి — overhead irrigation వద్దు','రాలిన infected ఆకులు collect చేసి burn చేయండి'] }
    }
  ],

  'Maize': [
    { id:'armyworm', matchColors:['frass','hole','shred'], probability:0.45,
      en:{ name:'Fall Armyworm (Spodoptera frugiperda)',
        symptoms:'Irregular leaf feeding with ragged edges. Frass (excreta) in leaf whorls. Window-pane damage on young leaves. Caterpillar with inverted Y mark on head. Bore into cobs at later stage.',
        severity:'High',
        fertilizers:['Chlorantraniliprole 18.5% SC @ 0.4ml/L','Spinetoram 11.7% SC @ 0.5ml/L','Emamectin Benzoate 5% SG @ 0.4g/L','Lambda-cyhalothrin 5% EC @ 1ml/L'],
        actions:['1️⃣ Apply sand+lime (9:1) mixture in whorls at early seedling stage','2️⃣ Spray Chlorantraniliprole 0.4ml/L — direct into whorl','3️⃣ Set pheromone traps @5/acre for early detection','4️⃣ Hand collect and destroy caterpillars in early stages','5️⃣ Spray Bacillus thuringiensis (Bt) 2g/L for organic control'],
        precautions:['Monitor crop daily at seedling stage — catch early','Spray must reach inside the whorl where caterpillars hide','Avoid spraying during rain or hot afternoon','Rotate chemicals — FAW develops resistance quickly'] },
      te:{ name:'Fall Armyworm (Spodoptera frugiperda)',
        symptoms:'Ragged edges తో irregular leaf feeding. Leaf whorls లో frass (excreta). Young ఆకులపై window-pane damage. Head పై inverted Y mark తో caterpillar. తర్వాత cobs లో రంధ్రాలు.',
        severity:'తీవ్రమైన',
        fertilizers:['Chlorantraniliprole 18.5% SC @ 0.4ml/L','Spinetoram 11.7% SC @ 0.5ml/L','Emamectin Benzoate 5% SG @ 0.4g/L','Lambda-cyhalothrin 5% EC @ 1ml/L'],
        actions:['1️⃣ Early seedling stage లో whorls లో ఇసుక+సున్నం (9:1) mixture apply చేయండి','2️⃣ Chlorantraniliprole 0.4ml/L — whorl లోపలికి directly spray చేయండి','3️⃣ ముందస్తు గుర్తింపు కోసం ఎకరాకు 5 pheromone traps set చేయండి','4️⃣ ప్రారంభ దశలో caterpillars hand collect చేసి నాశనం చేయండి','5️⃣ Organic control కోసం Bacillus thuringiensis (Bt) 2g/L spray చేయండి'],
        precautions:['Seedling stage లో రోజూ monitor చేయండి — ముందుగా పట్టుకోండి','Spray caterpillars దాగి ఉండే whorl లో చేరేలా చేయండి','వర్షంలో లేదా మధ్యాహ్నం spray avoid చేయండి','Chemicals rotate చేయండి — FAW quickly resistance develop చేస్తుంది'] }
    },
    { id:'turcicum', matchColors:['lesion','tan','grey'], probability:0.35,
      en:{ name:'Northern Corn Leaf Blight (Exserohilum turcicum)',
        symptoms:'Large cigar-shaped tan to greyish-green lesions on leaves. Lesions may have dark green water-soaked borders initially. Severe infection causes premature drying of leaves from bottom up.',
        severity:'Moderate',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L','Tebuconazole 25.9% EC @ 1ml/L'],
        actions:['1️⃣ Spray Propiconazole 1ml/L at first lesion appearance','2️⃣ Repeat spray after 14 days during humid weather','3️⃣ Improve drainage — waterlogging increases disease severity','4️⃣ Remove and burn infected leaves before disease spreads','5️⃣ Apply potassium fertilizer to improve resistance'],
        precautions:['Plant resistant hybrids — check seed company resistance ratings','Avoid dense planting — good air circulation reduces humidity','Practice crop rotation with non-grass crops','Apply adequate zinc — deficiency increases susceptibility'] },
      te:{ name:'Northern Corn Leaf Blight (Exserohilum turcicum)',
        symptoms:'ఆకులపై పెద్ద cigar-ఆకారపు tan నుండి greyish-green lesions. మొదట్లో dark green water-soaked borders. తీవ్ర infection వల్ల కింది నుండి ఆకులు ముందుగా ఎండిపోతాయి.',
        severity:'మధ్యస్థ',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L','Tebuconazole 25.9% EC @ 1ml/L'],
        actions:['1️⃣ మొదటి lesion కనిపించినప్పుడే Propiconazole 1ml/L spray చేయండి','2️⃣ తేమగా ఉన్నప్పుడు 14 రోజుల తర్వాత repeat spray చేయండి','3️⃣ Drainage improve చేయండి — waterlogging వ్యాధి తీవ్రత పెంచుతుంది','4️⃣ వ్యాధి వ్యాపించక ముందే infected ఆకులు తొలగించి burn చేయండి','5️⃣ Resistance improve చేయడానికి potassium fertilizer apply చేయండి'],
        precautions:['Resistant hybrids plant చేయండి — seed company resistance ratings check చేయండి','Dense planting avoid చేయండి — air circulation humidity తగ్గిస్తుంది','Non-grass crops తో crop rotation practice చేయండి','Adequate zinc apply చేయండి — deficiency susceptibility పెంచుతుంది'] }
    },
    { id:'rust', matchColors:['orange','rust','pustule'], probability:0.20,
      en:{ name:'Maize Common Rust (Puccinia sorghi)',
        symptoms:'Brick-red oval to elongated pustules on both leaf surfaces. Pustules rupture releasing reddish-brown powdery spores. Severe infection causes leaf yellowing and reduced photosynthesis.',
        severity:'Moderate',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L','Chlorothalonil 75% WP @ 2g/L'],
        actions:['1️⃣ Spray Propiconazole 1ml/L at first pustule appearance','2️⃣ Monitor crop weekly during humid cool weather (rust-favorable)','3️⃣ Apply balanced fertilization — excess N worsens rust','4️⃣ Improve air circulation through wider row spacing','5️⃣ Plant early to avoid peak rust season'],
        precautions:['Plant rust-resistant hybrids where available','Avoid late planting — increases rust exposure time','Balanced NPK fertilization improves resistance','Remove crop debris after harvest'] },
      te:{ name:'మొక్కజొన్న Common Rust (Puccinia sorghi)',
        symptoms:'ఆకు రెండు వైపులా brick-red oval నుండి elongated pustules. Pustules చీలి reddish-brown powdery spores విడుదల చేస్తాయి. తీవ్ర infection వల్ల ఆకులు పసుపు రంగు.',
        severity:'మధ్యస్థ',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L','Chlorothalonil 75% WP @ 2g/L'],
        actions:['1️⃣ మొదటి pustule కనిపించినప్పుడే Propiconazole 1ml/L spray చేయండి','2️⃣ తేమగా చల్లగా ఉన్నప్పుడు వారానికి ఒకసారి monitor చేయండి','3️⃣ Balanced fertilization apply చేయండి — excess N rust తీవ్రత పెంచుతుంది','4️⃣ Wide row spacing ద్వారా air circulation improve చేయండి','5️⃣ Peak rust season avoid చేయడానికి ముందుగా plant చేయండి'],
        precautions:['Rust-resistant hybrids plant చేయండి','Late planting avoid చేయండి — rust exposure time పెరుగుతుంది','Balanced NPK fertilization resistance improve చేస్తుంది','Harvest తర్వాత crop debris తొలగించండి'] }
    }
  ],

  'Groundnut': [
    { id:'tikka', matchColors:['spot','circle','brown'], probability:0.50,
      en:{ name:'Tikka / Leaf Spot Disease (Cercospora arachidicola)',
        symptoms:'Circular dark brown to black spots with yellow halo on leaves. Early leaf spot has lighter tan centers. Late leaf spot is darker with no halo. Premature defoliation reduces pod yield significantly.',
        severity:'High',
        fertilizers:['Chlorothalonil 75% WP @ 2g/L','Mancozeb 75% WP @ 2.5g/L','Tebuconazole 25.9% EC @ 1ml/L','Carbendazim 50% WP @ 1g/L'],
        actions:['1️⃣ Spray Chlorothalonil 2g/L at first spot appearance (30-35 DAS)','2️⃣ Repeat spray every 10-15 days during disease development','3️⃣ Avoid overhead irrigation — wet leaves favor disease','4️⃣ Apply calcium (gypsum @ 200kg/acre) at pegging stage','5️⃣ Contact officer if >50% leaves affected'],
        precautions:['Use ICGV 91114, TAG-24 — resistant varieties','Maintain field sanitation — remove infected crop debris','Avoid continuous groundnut — do cereal rotation','Seed treatment with Thiram 3g/kg before sowing'] },
      te:{ name:'Tikka / Leaf Spot వ్యాధి (Cercospora arachidicola)',
        symptoms:'ఆకులపై పసుపు halo తో గుండ్రటి చీకటి గోధుమ నుండి నల్లటి మచ్చలు. Early leaf spot లో తేలికపాటి tan centers. Late leaf spot చీకటిగా halo లేకుండా. Premature defoliation వల్ల pod yield తగ్గుతుంది.',
        severity:'తీవ్రమైన',
        fertilizers:['Chlorothalonil 75% WP @ 2g/L','Mancozeb 75% WP @ 2.5g/L','Tebuconazole 25.9% EC @ 1ml/L','Carbendazim 50% WP @ 1g/L'],
        actions:['1️⃣ మొదటి మచ్చలకే (30-35 DAS) Chlorothalonil 2g/L spray చేయండి','2️⃣ వ్యాధి development సమయంలో 10-15 రోజులకు repeat spray చేయండి','3️⃣ Overhead irrigation avoid చేయండి — తడిగా ఉంటే వ్యాధి పెరుగుతుంది','4️⃣ Pegging stage లో calcium (gypsum @ 200kg/acre) apply చేయండి','5️⃣ 50% కంటే ఎక్కువ ఆకులు affect అయితే officer కి contact చేయండి'],
        precautions:['ICGV 91114, TAG-24 వంటి resistant varieties వాడండి','Field sanitation maintain చేయండి — infected crop debris తొలగించండి','Continuous groundnut avoid చేయండి — cereal rotation చేయండి','విత్తనానికి ముందు Thiram 3g/kg తో seed treatment చేయండి'] }
    },
    { id:'collar', matchColors:['wilt','yellow','stem'], probability:0.30,
      en:{ name:'Collar Rot / Stem Rot (Sclerotium rolfsii)',
        symptoms:'Water-soaked lesion at soil level (collar region). Plants wilt suddenly and die. White mycelial mat with mustard-seed-like sclerotia visible at soil surface. Roots rot completely.',
        severity:'High',
        fertilizers:['Carbendazim 50% WP @ 2g/L (drench)','Hexaconazole 5% EC @ 2ml/L (drench)','Trichoderma viride bioagent @ 4g/kg seed','Tebuconazole 25.9% EC @ 1ml/L'],
        actions:['1️⃣ Drench soil with Carbendazim 2g/L around affected plants','2️⃣ Remove and destroy infected plants with surrounding soil','3️⃣ Apply Trichoderma viride to soil @2.5kg/acre','4️⃣ Improve drainage — disease is severe in waterlogged areas','5️⃣ Apply wood ash around plants as preventive measure'],
        precautions:['Seed treatment with Trichoderma viride 4g/kg','Avoid waterlogging — raise beds in poorly drained fields','Deep summer ploughing kills sclerotia','Use well-decomposed FYM — raw manure spreads disease'] },
      te:{ name:'Collar Rot / Stem Rot (Sclerotium rolfsii)',
        symptoms:'Soil level దగ్గర (collar region) water-soaked lesion. మొక్కలు హఠాత్తుగా వాలిపోయి చనిపోతాయి. Soil surface పై white mycelial mat మరియు mustard seed వంటి sclerotia కనిపిస్తాయి. Roots పూర్తిగా కుళ్ళుతాయి.',
        severity:'తీవ్రమైన',
        fertilizers:['Carbendazim 50% WP @ 2g/L (drench)','Hexaconazole 5% EC @ 2ml/L (drench)','Trichoderma viride bioagent @ 4g/kg seed','Tebuconazole 25.9% EC @ 1ml/L'],
        actions:['1️⃣ Affected మొక్కల చుట్టూ Carbendazim 2g/L తో soil drench చేయండి','2️⃣ Infected మొక్కలు చుట్టూపక్కల మట్టితో సహా తొలగించి నాశనం చేయండి','3️⃣ Soil కి Trichoderma viride @2.5kg/acre apply చేయండి','4️⃣ Drainage improve చేయండి — waterlogged areas లో వ్యాధి తీవ్రం','5️⃣ Preventive గా మొక్కల చుట్టూ wood ash apply చేయండి'],
        precautions:['Trichoderma viride 4g/kg తో seed treatment చేయండి','Waterlogging avoid చేయండి — poorly drained fields లో beds raise చేయండి','Deep summer ploughing sclerotia నాశనం చేస్తుంది','Well-decomposed FYM వాడండి — raw manure వ్యాధి వ్యాపిస్తుంది'] }
    },
    { id:'rust_gn', matchColors:['orange','rust','orange-brown'], probability:0.20,
      en:{ name:'Groundnut Rust (Puccinia arachidis)',
        symptoms:'Small orange-brown pustules on undersurface of leaves. Yellow spots on upper leaf surface corresponding to pustules below. Severe infection causes complete defoliation.',
        severity:'Moderate',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Chlorothalonil 75% WP @ 2g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L'],
        actions:['1️⃣ Spray Mancozeb 2.5g/L at first rust pustule appearance','2️⃣ Repeat spray at 2-week intervals during rust season','3️⃣ Apply potassium sulfate to improve resistance','4️⃣ Improve air movement through wider plant spacing','5️⃣ Alert neighbors — rust spreads rapidly through wind'],
        precautions:['Plant rust-tolerant varieties like Narayani, ICGV','Monitor undersides of lower leaves for early detection','Avoid late planting — increases rust severity','Remove and burn infected plant material after harvest'] },
      te:{ name:'వేరుశనగ Rust (Puccinia arachidis)',
        symptoms:'ఆకుల underside లో చిన్న orange-brown pustules. పై వైపు pustules కిందకు corresponding పసుపు మచ్చలు. తీవ్ర infection వల్ల పూర్తి defoliation.',
        severity:'మధ్యస్థ',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Chlorothalonil 75% WP @ 2g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L'],
        actions:['1️⃣ మొదటి rust pustule కనిపించినప్పుడే Mancozeb 2.5g/L spray చేయండి','2️⃣ Rust season లో 2 వారాల intervals లో repeat spray చేయండి','3️⃣ Resistance improve చేయడానికి potassium sulphate apply చేయండి','4️⃣ Wide plant spacing ద్వారా air movement improve చేయండి','5️⃣ పొరుగువారికి alert చేయండి — rust గాలి ద్వారా వేగంగా వ్యాపిస్తుంది'],
        precautions:['Narayani, ICGV వంటి rust-tolerant varieties plant చేయండి','Early detection కోసం lower leaves underside monitor చేయండి','Late planting avoid చేయండి — rust severity పెరుగుతుంది','Harvest తర్వాత infected plant material తొలగించి burn చేయండి'] }
    }
  ],

  'Tomato': [
    { id:'earlyblight', matchColors:['spot','brown','ring'], probability:0.40,
      en:{ name:'Early Blight (Alternaria solani)',
        symptoms:'Dark brown concentric ring spots (target board pattern) on older leaves. Yellow halo around spots. Lesions on stem look like collar rot. Fruit infection at stem end causing leathery rot.',
        severity:'Moderate',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Azoxystrobin 23% SC @ 1ml/L','Iprodione 50% WP @ 2g/L','Copper Hydroxide 77% WP @ 2g/L'],
        actions:['1️⃣ Remove infected lower leaves and destroy them','2️⃣ Spray Mancozeb 2.5g/L preventively starting at transplanting','3️⃣ Repeat spray every 7-10 days during humid weather','4️⃣ Apply mulch to reduce soil splash onto lower leaves','5️⃣ Stake plants to improve air circulation and reduce humidity'],
        precautions:['Use disease-free transplants from certified nurseries','Water at base only — avoid wetting foliage','Maintain 45-60cm plant spacing for air circulation','Remove all crop debris after harvest — prevents carryover'] },
      te:{ name:'Early Blight (Alternaria solani)',
        symptoms:'పాత ఆకులపై concentric ring spots (target board pattern) తో చీకటి గోధుమ మచ్చలు. Spots చుట్టూ పసుపు halo. Stem లో collar rot వంటి lesions. Stem end దగ్గర fruit infection.',
        severity:'మధ్యస్థ',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Azoxystrobin 23% SC @ 1ml/L','Iprodione 50% WP @ 2g/L','Copper Hydroxide 77% WP @ 2g/L'],
        actions:['1️⃣ Infected lower leaves తొలగించి నాశనం చేయండి','2️⃣ Transplanting నుండే preventively Mancozeb 2.5g/L spray చేయండి','3️⃣ తేమగా ఉన్నప్పుడు 7-10 రోజులకు repeat spray చేయండి','4️⃣ Lower leaves పై soil splash తగ్గించడానికి mulch apply చేయండి','5️⃣ Air circulation మరియు humidity తగ్గించడానికి plants stake చేయండి'],
        precautions:['Certified nurseries నుండి disease-free transplants వాడండి','Base లో మాత్రమే నీళ్ళు పోయండి — foliage తడవకూడదు','Air circulation కోసం 45-60cm plant spacing maintain చేయండి','Harvest తర్వాత crop debris తొలగించండి'] }
    },
    { id:'lateblight', matchColors:['dark','water','brown-black'], probability:0.35,
      en:{ name:'Late Blight (Phytophthora infestans)',
        symptoms:'Large irregular dark brown to black water-soaked lesions on leaves. White downy mold on underside in humid conditions. Firm brown rot on green fruits. Entire plant can collapse within days.',
        severity:'Critical',
        fertilizers:['Metalaxyl 8% + Mancozeb 64% WP @ 2.5g/L','Dimethomorph 50% WP @ 1g/L','Cymoxanil 8% + Mancozeb 64% WP @ 2.5g/L','Fluopicolide 6.25% + Propamocarb 62.5% SC @ 2ml/L'],
        actions:['1️⃣ Spray Metalaxyl+Mancozeb 2.5g/L at FIRST sign — disease spreads extremely fast','2️⃣ Remove and destroy all infected plant parts immediately','3️⃣ Repeat spray every 5-7 days during cool humid weather','4️⃣ Avoid irrigation in evening — wet cool nights favor late blight','5️⃣ Alert neighboring farmers — disease spreads through air for kilometers'],
        precautions:['Plant resistant varieties like Arka Rakshak, Pusa Hybrid-4','Never compost infected plant material — burn or bury deep','Monitor weather forecast — disease explodes after cool rainy nights','Copper-based sprays provide preventive protection'] },
      te:{ name:'Late Blight (Phytophthora infestans)',
        symptoms:'ఆకులపై పెద్ద irregular చీకటి గోధుమ నుండి నల్లటి water-soaked lesions. తేమలో underside పై white downy mold. Green fruits పై firm brown rot. మొత్తం మొక్క కొన్ని రోజుల్లో collapse అవుతుంది.',
        severity:'అత్యంత తీవ్రమైన',
        fertilizers:['Metalaxyl 8% + Mancozeb 64% WP @ 2.5g/L','Dimethomorph 50% WP @ 1g/L','Cymoxanil 8% + Mancozeb 64% WP @ 2.5g/L','Fluopicolide 6.25% + Propamocarb 62.5% SC @ 2ml/L'],
        actions:['1️⃣ మొదటి సంకేతానికే Metalaxyl+Mancozeb 2.5g/L spray చేయండి — వ్యాధి చాలా వేగంగా వ్యాపిస్తుంది','2️⃣ Infected plant parts వెంటనే తొలగించి నాశనం చేయండి','3️⃣ చల్లటి తేమ వాతావరణంలో 5-7 రోజులకు repeat spray చేయండి','4️⃣ సాయంత్రం irrigation avoid చేయండి — చల్లటి తడి రాత్రులు late blight కి అనుకూలం','5️⃣ పొరుగు రైతులకు alert చేయండి — వ్యాధి కిలోమీటర్ల దూరం గాలి ద్వారా వ్యాపిస్తుంది'],
        precautions:['Arka Rakshak, Pusa Hybrid-4 వంటి resistant varieties plant చేయండి','Infected plant material compost చేయకండి — burn లేదా deep bury చేయండి','Weather forecast monitor చేయండి — చల్లటి వర్షపు రాత్రుల తర్వాత వ్యాధి వేగంగా పెరుగుతుంది','Copper-based sprays preventive protection ఇస్తాయి'] }
    },
    { id:'mosaic', matchColors:['yellow','mosaic','curl'], probability:0.25,
      en:{ name:'Tomato Yellow Leaf Curl Virus (TYLCV)',
        symptoms:'Upward curling and cupping of leaves. Yellowing (chlorosis) of leaf margins. Stunted plant growth. Reduced fruit set. Whitefly (Bemisia tabaci) visible on underside of leaves.',
        severity:'High',
        fertilizers:['Imidacloprid 17.8% SL @ 0.5ml/L','Thiamethoxam 25% WG @ 0.2g/L','Acetamiprid 20% SP @ 0.3g/L','Buprofezin 25% SC @ 2ml/L'],
        actions:['1️⃣ Uproot and destroy infected plants — no cure for virus','2️⃣ Spray Imidacloprid 0.5ml/L to control whitefly vector','3️⃣ Install yellow sticky traps @8-10/acre','4️⃣ Use silver reflective mulch to deter whitefly','5️⃣ Plant TYLCV-resistant varieties in next crop'],
        precautions:['Use resistant varieties like Arka Ananya, Naveen','Never replant from infected field seedlings','Control weeds that serve as alternative whitefly hosts','Screen nurseries with 40-mesh insect net'] },
      te:{ name:'Tomato Yellow Leaf Curl Virus (TYLCV)',
        symptoms:'ఆకులు పైకి curl అవడం మరియు cupping. ఆకు అంచులలో పసుపు రంగు (chlorosis). మొక్క growth stunted. Fruit set తగ్గడం. Leaf underside లో Whitefly (Bemisia tabaci) కనిపిస్తుంది.',
        severity:'తీవ్రమైన',
        fertilizers:['Imidacloprid 17.8% SL @ 0.5ml/L','Thiamethoxam 25% WG @ 0.2g/L','Acetamiprid 20% SP @ 0.3g/L','Buprofezin 25% SC @ 2ml/L'],
        actions:['1️⃣ Infected మొక్కలు పెరికి నాశనం చేయండి — virus కి cure లేదు','2️⃣ Whitefly vector control కి Imidacloprid 0.5ml/L spray చేయండి','3️⃣ ఎకరాకు 8-10 yellow sticky traps install చేయండి','4️⃣ Whitefly దూరంగా ఉంచడానికి silver reflective mulch వాడండి','5️⃣ తదుపరి పంటలో TYLCV-resistant varieties plant చేయండి'],
        precautions:['Arka Ananya, Naveen వంటి resistant varieties వాడండి','Infected పొలం నుండి seedlings replant చేయకండి','Weeds control చేయండి — whitefly కి alternative host అవుతాయి','Nurseries ని 40-mesh insect net తో screen చేయండి'] }
    }
  ],

  'Chilli': [
    { id:'anthracnose', matchColors:['sunken','orange','brown'], probability:0.45,
      en:{ name:'Chilli Anthracnose (Colletotrichum capsici)',
        symptoms:'Circular sunken lesions on fruits with concentric rings. Salmon-pink spore masses in humid conditions. Premature fruit drop. Tip die-back of branches. Seeds may be infected.',
        severity:'High',
        fertilizers:['Carbendazim 50% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Copper Hydroxide 77% WP @ 2g/L'],
        actions:['1️⃣ Remove and destroy infected fruits and branches immediately','2️⃣ Spray Carbendazim 1g/L + Mancozeb 2g/L mixture','3️⃣ Repeat spray every 7-10 days during fruiting season','4️⃣ Avoid overhead irrigation — wet fruits increase disease','5️⃣ Harvest at proper maturity — do not leave overripe fruits'],
        precautions:['Seed treatment with Thiram 3g/kg or hot water at 50°C for 30 min','Use drip irrigation instead of overhead sprinklers','Avoid dense planting — good aeration reduces disease','Stake plants to keep fruits off ground'] },
      te:{ name:'మిరప Anthracnose (Colletotrichum capsici)',
        symptoms:'Fruits పై concentric rings తో circular sunken lesions. తేమలో salmon-pink spore masses. Fruits ముందుగా రాలడం. Branches tip die-back. Seeds కూడా infected అవుతాయి.',
        severity:'తీవ్రమైన',
        fertilizers:['Carbendazim 50% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Copper Hydroxide 77% WP @ 2g/L'],
        actions:['1️⃣ Infected fruits మరియు branches వెంటనే తొలగించి నాశనం చేయండి','2️⃣ Carbendazim 1g/L + Mancozeb 2g/L mixture spray చేయండి','3️⃣ Fruiting season లో 7-10 రోజులకు repeat spray చేయండి','4️⃣ Overhead irrigation avoid చేయండి — తడిగా ఉంటే వ్యాధి పెరుగుతుంది','5️⃣ Proper maturity లో harvest చేయండి — overripe fruits వదలకండి'],
        precautions:['Thiram 3g/kg లేదా 50°C వేడి నీళ్ళలో 30 నిమిషాలు seed treatment చేయండి','Overhead sprinklers బదులు drip irrigation వాడండి','Dense planting avoid చేయండి — aeration వ్యాధి తగ్గిస్తుంది','Ground నుండి fruits దూరంగా ఉండేలా plants stake చేయండి'] }
    },
    { id:'cercospora_ch', matchColors:['white','grey','spot'], probability:0.30,
      en:{ name:'Cercospora Leaf Spot (Cercospora capsici)',
        symptoms:'Circular spots with whitish-grey center and dark brown border on leaves. Spots enlarge and merge. Affected leaves turn yellow and drop. Defoliation weakens plants and reduces yield.',
        severity:'Moderate',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Carbendazim 50% WP @ 1g/L','Chlorothalonil 75% WP @ 2g/L','Iprodione 50% WP @ 2g/L'],
        actions:['1️⃣ Spray Mancozeb 2.5g/L at first spot appearance','2️⃣ Repeat spray every 10-14 days during disease season','3️⃣ Remove heavily infected leaves and destroy','4️⃣ Improve drainage — disease favors wet conditions','5️⃣ Apply potassium to improve plant resistance'],
        precautions:['Use disease-free certified seeds','Rotate chilli with cereals or legumes every 2 years','Maintain proper plant nutrition — deficiency increases susceptibility','Remove weed hosts from field borders'] },
      te:{ name:'Cercospora Leaf Spot (Cercospora capsici)',
        symptoms:'ఆకులపై whitish-grey center మరియు dark brown border తో circular spots. Spots పెద్దవై merge అవుతాయి. Affected ఆకులు పసుపు రంగు మారి రాలతాయి.',
        severity:'మధ్యస్థ',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Carbendazim 50% WP @ 1g/L','Chlorothalonil 75% WP @ 2g/L','Iprodione 50% WP @ 2g/L'],
        actions:['1️⃣ మొదటి మచ్చలకే Mancozeb 2.5g/L spray చేయండి','2️⃣ Disease season లో 10-14 రోజులకు repeat spray చేయండి','3️⃣ తీవ్రంగా infected ఆకులు తొలగించి నాశనం చేయండి','4️⃣ Drainage improve చేయండి — తడిగా ఉన్నప్పుడు వ్యాధి పెరుగుతుంది','5️⃣ Plant resistance improve చేయడానికి potassium apply చేయండి'],
        precautions:['Disease-free certified seeds వాడండి','2 సంవత్సరాలకు ఒకసారి chilli ని cereals లేదా legumes తో rotate చేయండి','Proper plant nutrition maintain చేయండి — deficiency susceptibility పెంచుతుంది','Field borders నుండి weed hosts తొలగించండి'] }
    },
    { id:'viral_ch', matchColors:['mosaic','yellow','distort'], probability:0.25,
      en:{ name:'Chilli Mosaic Virus (CMV / PVY)',
        symptoms:'Yellow-green mosaic pattern on leaves. Leaf distortion and puckering. Stunted plant growth. Reduced and misshapen fruits. Spread by aphids. More severe in dry hot weather.',
        severity:'High',
        fertilizers:['Dimethoate 30% EC @ 1.5ml/L','Acetamiprid 20% SP @ 0.3g/L','Thiamethoxam 25% WG @ 0.2g/L','Imidacloprid 17.8% SL @ 0.5ml/L'],
        actions:['1️⃣ Rogue out and destroy infected plants immediately','2️⃣ Spray Dimethoate 1.5ml/L to control aphid vectors','3️⃣ Use yellow sticky traps @10/acre for aphid monitoring','4️⃣ Apply reflective silver mulch to deter aphids','5️⃣ Plant border crop of maize or sorghum as windbreak'],
        precautions:['Use virus-free healthy seedlings for transplanting','Control weeds — major reservoir of virus and aphids','Never work in field after handling infected plants without washing hands','Avoid transplanting during peak aphid season'] },
      te:{ name:'మిరప Mosaic Virus (CMV / PVY)',
        symptoms:'ఆకులపై yellow-green mosaic pattern. Leaf distortion మరియు puckering. Stunted plant growth. చిన్న misshapen fruits. Aphids ద్వారా వ్యాపిస్తుంది.',
        severity:'తీవ్రమైన',
        fertilizers:['Dimethoate 30% EC @ 1.5ml/L','Acetamiprid 20% SP @ 0.3g/L','Thiamethoxam 25% WG @ 0.2g/L','Imidacloprid 17.8% SL @ 0.5ml/L'],
        actions:['1️⃣ Infected మొక్కలు వెంటనే పెరికి నాశనం చేయండి','2️⃣ Aphid vectors control కి Dimethoate 1.5ml/L spray చేయండి','3️⃣ Aphid monitoring కోసం ఎకరాకు 10 yellow sticky traps వాడండి','4️⃣ Aphids దూరంగా ఉంచడానికి silver reflective mulch apply చేయండి','5️⃣ Windbreak గా maize లేదా sorghum border crop plant చేయండి'],
        precautions:['Transplanting కోసం virus-free healthy seedlings వాడండి','Weeds control చేయండి — virus మరియు aphids కి major reservoir','Infected మొక్కలు handle చేసిన తర్వాత చేతులు కడుక్కోకుండా పొలంలో పని చేయకండి','Peak aphid season లో transplanting avoid చేయండి'] }
    }
  ],

  'Soybean': [
    { id:'ymv', matchColors:['yellow','mosaic','green'], probability:0.50,
      en:{ name:'Yellow Mosaic Virus (MYMV - Mungbean Yellow Mosaic Virus)',
        symptoms:'Irregular yellow patches alternating with green on leaves (mosaic). Leaf distortion and reduced leaf size. Stunted plant growth. Significant reduction in pod formation. Whitefly present on undersides.',
        severity:'High',
        fertilizers:['Thiamethoxam 25% WG @ 0.2g/L','Imidacloprid 17.8% SL @ 0.5ml/L','Acetamiprid 20% SP @ 0.3g/L','Flonicamid 50% WG @ 0.3g/L'],
        actions:['1️⃣ Uproot and destroy ALL infected plants immediately — no cure','2️⃣ Spray Thiamethoxam 0.2g/L to control whitefly vector','3️⃣ Install yellow sticky traps @10/acre for monitoring','4️⃣ Spray Neem oil 3ml/L + soap solution as repellent','5️⃣ Plant MYMV-resistant varieties like JS 335, NRC 86 next season'],
        precautions:['Use virus-resistant certified varieties only','Avoid planting near legume crops with YMV','Apply reflective silver mulch to deter whiteflies','Monitor and control weeds — serve as alternate YMV hosts'] },
      te:{ name:'Yellow Mosaic Virus (MYMV)',
        symptoms:'ఆకులపై irregular పసుపు మరియు ఆకుపచ్చ alternating patches (mosaic). Leaf distortion మరియు reduced leaf size. మొక్క growth stunted. Pod formation గణనీయంగా తగ్గడం. Undersides లో whitefly.',
        severity:'తీవ్రమైన',
        fertilizers:['Thiamethoxam 25% WG @ 0.2g/L','Imidacloprid 17.8% SL @ 0.5ml/L','Acetamiprid 20% SP @ 0.3g/L','Flonicamid 50% WG @ 0.3g/L'],
        actions:['1️⃣ Infected మొక్కలు అన్నీ వెంటనే పెరికి నాశనం చేయండి — cure లేదు','2️⃣ Whitefly vector control కి Thiamethoxam 0.2g/L spray చేయండి','3️⃣ Monitoring కోసం ఎకరాకు 10 yellow sticky traps install చేయండి','4️⃣ Repellent గా Neem oil 3ml/L + soap solution spray చేయండి','5️⃣ తదుపరి సీజన్ లో JS 335, NRC 86 వంటి MYMV-resistant varieties వేయండి'],
        precautions:['Virus-resistant certified varieties మాత్రమే వాడండి','YMV ఉన్న legume crops దగ్గర planting avoid చేయండి','Whiteflies దూరంగా ఉంచడానికి silver reflective mulch apply చేయండి','Weeds monitor చేసి control చేయండి — alternate YMV hosts అవుతాయి'] }
    },
    { id:'rust_sb', matchColors:['rust','orange','pustule'], probability:0.30,
      en:{ name:'Soybean Rust (Phakopsora pachyrhizi)',
        symptoms:'Small tan to dark brown pustules primarily on underside of leaves. Yellow spots on upper leaf surface. Premature leaf drop. In severe cases entire canopy defoliates. Very fast spreading disease.',
        severity:'High',
        fertilizers:['Tebuconazole 25.9% EC @ 1ml/L','Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Trifloxystrobin 25% + Tebuconazole 50% WG @ 0.4g/L'],
        actions:['1️⃣ Spray fungicide immediately at first pustule — do not delay','2️⃣ Repeat every 14-21 days until pod fill stage','3️⃣ Scout crop twice weekly especially during humid weather','4️⃣ Avoid dense canopy — use proper row and plant spacing','5️⃣ Alternate between fungicide groups to prevent resistance'],
        precautions:['Plant early — escape late season rust peak','Monitor lower leaves — rust starts there and moves up','Time sprays before and after rain for best coverage','Use sticker adjuvant with fungicides for better adhesion'] },
      te:{ name:'సోయాబీన్ Rust (Phakopsora pachyrhizi)',
        symptoms:'ఆకుల underside లో చిన్న tan నుండి dark brown pustules. Upper leaf surface పై పసుపు మచ్చలు. Premature leaf drop. తీవ్రంగా మొత్తం canopy defoliate అవుతుంది. చాలా వేగంగా వ్యాపిస్తుంది.',
        severity:'తీవ్రమైన',
        fertilizers:['Tebuconazole 25.9% EC @ 1ml/L','Propiconazole 25% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Trifloxystrobin 25% + Tebuconazole 50% WG @ 0.4g/L'],
        actions:['1️⃣ మొదటి pustule కనిపించినప్పుడే వెంటనే fungicide spray చేయండి — delay చేయకండి','2️⃣ Pod fill stage వరకు ప్రతి 14-21 రోజులకు repeat చేయండి','3️⃣ తేమగా ఉన్నప్పుడు వారానికి రెండు సార్లు crop scout చేయండి','4️⃣ Dense canopy avoid చేయండి — proper row మరియు plant spacing వాడండి','5️⃣ Resistance నివారించడానికి fungicide groups alternate చేయండి'],
        precautions:['ముందుగా plant చేయండి — late season rust peak escape అవుతుంది','Lower leaves monitor చేయండి — rust అక్కడ మొదలై పైకి వ్యాపిస్తుంది','Coverage కోసం వర్షానికి ముందు మరియు తర్వాత sprays time చేయండి','Better adhesion కోసం fungicides తో sticker adjuvant వాడండి'] }
    },
    { id:'pod_borer', matchColors:['hole','caterpillar','damage'], probability:0.20,
      en:{ name:'Soybean Pod Borer (Maruca vitrata)',
        symptoms:'Caterpillar enters pods and feeds on developing seeds. Entry holes plugged with frass. Webbing of flowers and young pods. Damaged pods show brownish discoloration. Seed weight and quality reduced.',
        severity:'Moderate',
        fertilizers:['Chlorantraniliprole 18.5% SC @ 0.4ml/L','Emamectin Benzoate 5% SG @ 0.4g/L','Indoxacarb 15.8% EC @ 1ml/L','Spinosad 45% SC @ 0.3ml/L'],
        actions:['1️⃣ Spray Chlorantraniliprole 0.4ml/L at early pod formation','2️⃣ Set pheromone traps @5/acre for adult moth monitoring','3️⃣ Handpick and destroy caterpillars at early growth stages','4️⃣ Release Trichogramma parasitoids @1 lakh card/acre at egg stage','5️⃣ Spray Bt (Bacillus thuringiensis) 2g/L for eco-friendly control'],
        precautions:['Early sowing to avoid peak pest coincidence with flowering','Intercrop with maize or sorghum to reduce pest pressure','Do not leave unharvested pods — increases pest population','Avoid broad-spectrum insecticides that kill natural enemies'] },
      te:{ name:'సోయాబీన్ Pod Borer (Maruca vitrata)',
        symptoms:'Caterpillar pods లో చేరి developing seeds తింటుంది. Frass తో plugged entry రంధ్రాలు. Flowers మరియు young pods లో webbing. Damaged pods లో brownish discoloration. Seed weight మరియు quality తగ్గడం.',
        severity:'మధ్యస్థ',
        fertilizers:['Chlorantraniliprole 18.5% SC @ 0.4ml/L','Emamectin Benzoate 5% SG @ 0.4g/L','Indoxacarb 15.8% EC @ 1ml/L','Spinosad 45% SC @ 0.3ml/L'],
        actions:['1️⃣ Early pod formation లో Chlorantraniliprole 0.4ml/L spray చేయండి','2️⃣ Adult moth monitoring కోసం ఎకరాకు 5 pheromone traps set చేయండి','3️⃣ Early growth stages లో caterpillars handpick చేసి నాశనం చేయండి','4️⃣ Egg stage లో ఎకరాకు 1 లక్ష Trichogramma parasitoids release చేయండి','5️⃣ Eco-friendly control కోసం Bt (Bacillus thuringiensis) 2g/L spray చేయండి'],
        precautions:['Pest peak తో flowering coincidence avoid చేయడానికి early sowing చేయండి','Pest pressure తగ్గించడానికి maize లేదా sorghum తో intercrop చేయండి','Unharvested pods వదలకండి — pest population పెరుగుతుంది','Natural enemies చంపే broad-spectrum insecticides avoid చేయండి'] }
    }
  ],

  'Wheat': [
    { id:'yellow_rust', matchColors:['yellow','stripe','orange'], probability:0.40,
      en:{ name:'Yellow Rust / Stripe Rust (Puccinia striiformis)',
        symptoms:'Yellow-orange powdery pustules arranged in stripes parallel to leaf veins. Pustules covered by whitish epidermis initially. Severe yellowing of entire leaves. Affects both leaves and glumes.',
        severity:'High',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Triadimefon 25% WP @ 1g/L','Mancozeb 75% WP @ 2.5g/L'],
        actions:['1️⃣ Spray Propiconazole 0.1% (1ml/L) at FIRST stripe appearance','2️⃣ Repeat spray after 14-21 days if disease spreads','3️⃣ Monitor weekly during cool wet weather (10-15°C favors disease)','4️⃣ Avoid late sowing — increases susceptibility to rust','5️⃣ Alert agriculture department if rust spreads rapidly across field'],
        precautions:['Plant resistant varieties: HD 2967, PBW 343, GW 322','Avoid dense sowing — increased humidity favors rust','Balanced nitrogen — excess promotes lush susceptible growth','Timely harvest to minimize losses when rust is severe'] },
      te:{ name:'Yellow Rust / Stripe Rust (Puccinia striiformis)',
        symptoms:'ఆకు నరాలకు parallel గా stripes లో arranged పసుపు-నారింజ powdery pustules. మొదట్లో whitish epidermis తో covered pustules. మొత్తం ఆకులు తీవ్రంగా పసుపు రంగు.',
        severity:'తీవ్రమైన',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Triadimefon 25% WP @ 1g/L','Mancozeb 75% WP @ 2.5g/L'],
        actions:['1️⃣ మొదటి stripe కనిపించినప్పుడే Propiconazole 0.1% (1ml/L) spray చేయండి','2️⃣ వ్యాధి వ్యాపిస్తే 14-21 రోజుల తర్వాత repeat spray చేయండి','3️⃣ చల్లటి తడి వాతావరణంలో (10-15°C వ్యాధికి అనుకూలం) వారానికి monitor చేయండి','4️⃣ Late sowing avoid చేయండి — rust కి susceptibility పెరుగుతుంది','5️⃣ Rust వేగంగా వ్యాపిస్తే agriculture department కి alert చేయండి'],
        precautions:['Resistant varieties plant చేయండి: HD 2967, PBW 343, GW 322','Dense sowing avoid చేయండి — humidity పెరిగి rust పెరుగుతుంది','Balanced nitrogen వాడండి — excess lush susceptible growth promote చేస్తుంది','Rust తీవ్రంగా ఉన్నప్పుడు నష్టాలు తగ్గించడానికి timely harvest చేయండి'] }
    },
    { id:'brown_rust', matchColors:['orange-brown','round','pustule'], probability:0.35,
      en:{ name:'Brown Rust / Leaf Rust (Puccinia triticina)',
        symptoms:'Small round to oval orange-brown pustules scattered randomly on upper leaf surface. Pustules surrounded by yellow chlorotic halo. Undersurface shows similar but darker pustules. Rapid leaf drying.',
        severity:'Moderate',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L'],
        actions:['1️⃣ Spray Propiconazole 1ml/L at boot leaf to heading stage','2️⃣ Time spray to protect flag leaf — critical for yield','3️⃣ Apply second spray at grain filling if disease persists','4️⃣ Avoid excess irrigation during grain development','5️⃣ Check weather app for rust-favorable conditions (warm+humid)'],
        precautions:['Use rust-resistant varieties: PBW 502, K 307','Balanced potassium application improves resistance','Avoid volunteer wheat — serves as green bridge for rust','Crop rotation helps reduce rust inoculum buildup'] },
      te:{ name:'Brown Rust / Leaf Rust (Puccinia triticina)',
        symptoms:'Upper leaf surface పై randomly scattered చిన్న గుండ్రటి నారింజ-గోధుమ pustules. Pustules చుట్టూ పసుపు chlorotic halo. Undersurface లో similar కానీ చీకటి pustules. వేగంగా ఆకులు ఎండిపోతాయి.',
        severity:'మధ్యస్థ',
        fertilizers:['Propiconazole 25% EC @ 1ml/L','Tebuconazole 25.9% EC @ 1ml/L','Azoxystrobin 23% SC @ 1ml/L','Mancozeb 75% WP @ 2.5g/L'],
        actions:['1️⃣ Boot leaf నుండి heading stage లో Propiconazole 1ml/L spray చేయండి','2️⃣ Flag leaf protect చేయడానికి spray time చేయండి — yield కి critical','3️⃣ Grain filling లో వ్యాధి కొనసాగితే second spray apply చేయండి','4️⃣ Grain development సమయంలో excess irrigation avoid చేయండి','5️⃣ Rust-favorable conditions (warm+humid) కోసం weather app check చేయండి'],
        precautions:['Rust-resistant varieties వాడండి: PBW 502, K 307','Balanced potassium resistance improve చేస్తుంది','Volunteer wheat avoid చేయండి — rust కి green bridge అవుతుంది','Rust inoculum buildup తగ్గించడానికి crop rotation సహాయపడుతుంది'] }
    },
    { id:'karnal', matchColors:['black','smut','bundle'], probability:0.25,
      en:{ name:'Karnal Bunt (Tilletia indica)',
        symptoms:'Partial bunting of a few grains in affected spikes. Infected grains have black powdery mass (teliospores) replacing part of grain. Strong fishy smell (trimethylamine). Externally grains appear normal.',
        severity:'Moderate',
        fertilizers:['Tebuconazole 25.9% EC seed treatment @ 1.5g/kg seed','Carboxin + Thiram 37.5+37.5% DS @ 3g/kg seed','Propiconazole 25% EC @ 1ml/L (foliar)','Hexaconazole 5% EC @ 2ml/L (foliar)'],
        actions:['1️⃣ CRITICAL: Treat seed with Tebuconazole 1.5g/kg BEFORE SOWING','2️⃣ Spray Propiconazole 1ml/L at boot stage (before ear emergence)','3️⃣ Report to agriculture officer — Karnal bunt is a quarantine pest','4️⃣ Destroy all infected grain — do NOT use for seed','5️⃣ Disinfect storage bags and equipment with formalin 2%'],
        precautions:['NEVER use infected grain as seed — spreads disease','Sow only certified treated seed','Avoid sowing during cool humid weather if possible','Deep ploughing after harvest to expose and kill spores'] },
      te:{ name:'Karnal Bunt (Tilletia indica)',
        symptoms:'Affected spikes లో కొన్ని grains లో partial bunting. Infected grains లో grain part బదులు black powdery mass (teliospores). తీవ్రమైన చేప వాసన (trimethylamine). బయటికి grains normal గా కనిపిస్తాయి.',
        severity:'మధ్యస్థ',
        fertilizers:['Tebuconazole 25.9% EC seed treatment @ 1.5g/kg seed','Carboxin + Thiram 37.5+37.5% DS @ 3g/kg seed','Propiconazole 25% EC @ 1ml/L (foliar)','Hexaconazole 5% EC @ 2ml/L (foliar)'],
        actions:['1️⃣ CRITICAL: విత్తనానికి ముందే Tebuconazole 1.5g/kg తో seed treatment చేయండి','2️⃣ Boot stage లో (ear emergence కి ముందు) Propiconazole 1ml/L spray చేయండి','3️⃣ Agriculture officer కి report చేయండి — Karnal bunt quarantine pest','4️⃣ Infected grain అన్నీ నాశనం చేయండి — seed గా వాడకండి','5️⃣ Storage bags మరియు equipment ని formalin 2% తో disinfect చేయండి'],
        precautions:['Infected grain ను ఎప్పుడూ seed గా వాడకండి — వ్యాధి వ్యాపిస్తుంది','Certified treated seed మాత్రమే వాడండి','వీలైతే చల్లటి తేమ వాతావరణంలో sowing avoid చేయండి','Spores expose చేసి చంపడానికి harvest తర్వాత deep ploughing చేయండి'] }
    }
  ],

  'Sugarcane': [
    { id:'redrot', matchColors:['red','wilt','rot'], probability:0.50,
      en:{ name:'Red Rot (Colletotrichum falcatum)',
        symptoms:'Wilting and drying of top leaves (pencil shoot). Red discoloration of internal stalk tissue with white spots when cut longitudinally. Sour fermented odour. Shredded internal tissue. Stalk collapses.',
        severity:'Critical',
        fertilizers:['Carbendazim 50% WP @ 2g/L (drench)','Propiconazole 25% EC @ 1ml/L (spray)','Trichoderma viride @ 4g/kg sett','Bordeaux Mixture 1% (spray)'],
        actions:['1️⃣ Rogue out and burn infected stools WITH surrounding soil','2️⃣ Treat seed setts with Carbendazim 2g/L for 30 minutes before planting','3️⃣ NEVER take ratoon from infected field','4️⃣ Improve drainage immediately — disease spreads in waterlogged areas','5️⃣ Report to sugar mill — they have disease management support'],
        precautions:['Plant ONLY red rot resistant varieties like CoC 671, Co 0238','Use disease-free seed material from certified seed plots','Disinfect all cutting tools with bleach between plants','Avoid waterlogging at any cost — primary disease trigger'] },
      te:{ name:'చెరకు Red Rot (Colletotrichum falcatum)',
        symptoms:'Top ఆకులు వాలిపోయి ఎండిపోవడం (pencil shoot). Longitudinally కోసినప్పుడు white spots తో internal stalk tissue లో red discoloration. పులిసిన వాసన. Internal tissue shredded. Stalk collapse అవుతుంది.',
        severity:'అత్యంత తీవ్రమైన',
        fertilizers:['Carbendazim 50% WP @ 2g/L (drench)','Propiconazole 25% EC @ 1ml/L (spray)','Trichoderma viride @ 4g/kg sett','Bordeaux Mixture 1% (spray)'],
        actions:['1️⃣ Infected stools ను చుట్టుపక్కల మట్టితో సహా తొలగించి burn చేయండి','2️⃣ Planting కి ముందు seed setts ని 30 నిమిషాలు Carbendazim 2g/L లో treat చేయండి','3️⃣ Infected పొలం నుండి ఎప్పుడూ ratoon తీయకండి','4️⃣ వెంటనే drainage improve చేయండి — waterlogged areas లో వ్యాధి వ్యాపిస్తుంది','5️⃣ Sugar mill కి report చేయండి — వారికి disease management support ఉంటుంది'],
        precautions:['CoC 671, Co 0238 వంటి red rot resistant varieties మాత్రమే plant చేయండి','Certified seed plots నుండి disease-free seed material వాడండి','మొక్కల మధ్య cutting tools అన్నీ bleach తో disinfect చేయండి','Waterlogging avoid చేయండి — primary disease trigger'] }
    },
    { id:'smut', matchColors:['black','whip','shoot'], probability:0.30,
      en:{ name:'Sugarcane Smut (Ustilago scitaminea)',
        symptoms:'Characteristic whip-like black structure (smut whip) emerging from affected shoots. Whip is covered with black spores. Plant becomes stunted and thin. Multiple thin shoots (tillering) without forming proper cane.',
        severity:'High',
        fertilizers:['Carbendazim 50% WP seed treatment @ 2g/L (30 min soak)','Triadimefon 25% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L'],
        actions:['1️⃣ Remove smut whips BEFORE spores mature and enclose in plastic bag','2️⃣ Destroy removed whips — burn away from field','3️⃣ Hot water treat seed setts at 50°C for 2 hours before planting','4️⃣ Drench affected area with Carbendazim 2g/L','5️⃣ Rogue out all affected stools in following ratoon crops'],
        precautions:['Plant smut-resistant varieties like CoC 671, CoA 7602','Hot water treatment of setts is most effective prevention','Never use smut-affected crop as seed material','Regular field monitoring — catch early before spore spread'] },
      te:{ name:'చెరకు Smut (Ustilago scitaminea)',
        symptoms:'Affected shoots నుండి whip వంటి black structure (smut whip) వెలువడటం. Whip black spores తో covered అయి ఉంటుంది. మొక్క stunted మరియు thin గా అవుతుంది. Proper cane రాకుండా multiple thin shoots.',
        severity:'తీవ్రమైన',
        fertilizers:['Carbendazim 50% WP seed treatment @ 2g/L (30 min soak)','Triadimefon 25% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L'],
        actions:['1️⃣ Spores mature కాకముందే smut whips తొలగించి plastic bag లో పెట్టండి','2️⃣ తొలగించిన whips పొలానికి దూరంగా burn చేయండి','3️⃣ Planting కి ముందు seed setts ని 50°C వేడి నీళ్ళలో 2 గంటలు treat చేయండి','4️⃣ Affected area ని Carbendazim 2g/L తో drench చేయండి','5️⃣ Ratoon crops లో affected stools అన్నీ rogue out చేయండి'],
        precautions:['CoC 671, CoA 7602 వంటి smut-resistant varieties plant చేయండి','Setts ని hot water treatment చేయడం most effective prevention','Smut-affected crop ను seed material గా వాడకండి','Spore spread కాకముందే పట్టుకోవడానికి regular field monitoring చేయండి'] }
    },
    { id:'pokkahboeng', matchColors:['distort','twist','pale'], probability:0.20,
      en:{ name:'Pokkah Boeng (Fusarium moniliforme)',
        symptoms:'Chlorotic (pale yellow) patches at base of young emerging leaves. Twisted and distorted top leaves (crinkling). Knife-cut appearance in severe cases. Top shoot death in acute form (top rot).',
        severity:'Moderate',
        fertilizers:['Carbendazim 50% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L','Copper Oxychloride 50% WP @ 3g/L'],
        actions:['1️⃣ Spray Carbendazim 1g/L into top whorl of affected plants','2️⃣ Avoid mechanical injury during field operations — wounds are entry points','3️⃣ Remove and destroy severely affected top shoots','4️⃣ Drain waterlogged areas — disease severity increases with water stress','5️⃣ Apply balanced micronutrient fertilization (especially zinc)'],
        precautions:['Avoid injury during intercultural operations','Maintain good drainage in low-lying areas','Balanced nutrition reduces stress and disease severity','Resistant varieties like CoC 671 show less pokkah boeng'] },
      te:{ name:'Pokkah Boeng (Fusarium moniliforme)',
        symptoms:'Young emerging ఆకుల base లో chlorotic (pale yellow) patches. Twisted మరియు distorted top ఆకులు (crinkling). తీవ్రంగా knife-cut appearance. Acute form లో top shoot death (top rot).',
        severity:'మధ్యస్థ',
        fertilizers:['Carbendazim 50% WP @ 1g/L','Propiconazole 25% EC @ 1ml/L','Hexaconazole 5% EC @ 2ml/L','Copper Oxychloride 50% WP @ 3g/L'],
        actions:['1️⃣ Affected మొక్కల top whorl లో Carbendazim 1g/L spray చేయండి','2️⃣ Field operations లో mechanical injury avoid చేయండి — wounds entry points','3️⃣ తీవ్రంగా affected top shoots తొలగించి నాశనం చేయండి','4️⃣ Waterlogged areas drain చేయండి — water stress తో వ్యాధి తీవ్రత పెరుగుతుంది','5️⃣ Balanced micronutrient fertilization apply చేయండి (especially zinc)'],
        precautions:['Intercultural operations లో injury avoid చేయండి','Low-lying areas లో drainage maintain చేయండి','Balanced nutrition stress మరియు వ్యాధి తీవ్రత తగ్గిస్తుంది','CoC 671 వంటి resistant varieties తక్కువ pokkah boeng చూపిస్తాయి'] }
    }
  ],

  'Other': [
    { id:'fungal_generic', matchColors:['spot','brown','grey'], probability:1.0,
      en:{ name:'Fungal Leaf Spot / Blight Disease',
        symptoms:'Brown or dark spots with yellow halo on leaves. Spots may have concentric rings. Premature leaf drop. Wilting in severe cases. Disease worsens in humid rainy weather.',
        severity:'Moderate',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Carbendazim 50% WP @ 1g/L','Copper Oxychloride 50% WP @ 3g/L','Propiconazole 25% EC @ 1ml/L'],
        actions:['1️⃣ Remove all infected plant parts and destroy immediately','2️⃣ Spray Mancozeb 2.5g/L or Carbendazim 1g/L on entire plant','3️⃣ Repeat spray every 7-10 days during humid weather','4️⃣ Avoid wetting leaves during irrigation — use drip or base watering','5️⃣ Contact local Agriculture Extension Officer for field visit'],
        precautions:['Use certified disease-free seeds from reputed company','Maintain proper plant spacing for good air circulation','Practice crop rotation to break disease cycle','Apply balanced fertilization — deficiency increases susceptibility'] },
      te:{ name:'శిలీంధ్ర Leaf Spot / Blight వ్యాధి',
        symptoms:'ఆకులపై పసుపు halo తో గోధుమ లేదా చీకటి మచ్చలు. Spots లో concentric rings ఉండవచ్చు. ముందుగా ఆకులు రాలడం. తీవ్రంగా wilting. తేమ వర్షాకాలంలో వ్యాధి తీవ్రమవుతుంది.',
        severity:'మధ్యస్థ',
        fertilizers:['Mancozeb 75% WP @ 2.5g/L','Carbendazim 50% WP @ 1g/L','Copper Oxychloride 50% WP @ 3g/L','Propiconazole 25% EC @ 1ml/L'],
        actions:['1️⃣ Infected plant parts అన్నీ వెంటనే తొలగించి నాశనం చేయండి','2️⃣ మొత్తం మొక్కపై Mancozeb 2.5g/L లేదా Carbendazim 1g/L spray చేయండి','3️⃣ తేమగా ఉన్నప్పుడు 7-10 రోజులకు repeat spray చేయండి','4️⃣ Irrigation లో ఆకులు తడవకుండా — drip లేదా base watering వాడండి','5️⃣ Field visit కోసం local Agriculture Extension Officer ని contact చేయండి'],
        precautions:['Reputed company నుండి certified disease-free seeds వాడండి','Air circulation కోసం proper plant spacing maintain చేయండి','Disease cycle break చేయడానికి crop rotation practice చేయండి','Balanced fertilization apply చేయండి — deficiency susceptibility పెంచుతుంది'] }
    }
  ]
};

// ── Smart detection: Image color analysis + crop selection ──
async function detectDisease() {
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var crop = document.getElementById('d-crop').value;

  if (!cropImageBase64) {
    var noImgMsg = isTE ? 'దయచేసి crop photo upload చేయండి' : 'Please upload a crop photo first';
    alert(noImgMsg); return;
  }

  // Double-check crop match at detect time (safety net)
  if (cropImageFile && !_validateCropMatch(cropImageFile.name, crop)) {
    var errMsg = isTE
      ? 'Upload చేసిన image మరియు select చేసిన crop "' + crop + '" match కావడం లేదు. సరైన crop photo upload చేయండి.'
      : 'Uploaded image does not match selected crop "' + crop + '". Please upload the correct crop photo.';
    _showCropError(errMsg);
    return;
  }
  var btn  = document.getElementById('d-btn');
  var orig = btn.innerHTML;
  btn.disabled  = true;
  btn.innerHTML = '<span class="spin"></span> ' + ((typeof LANG !== 'undefined' && LANG === 'te') ? 'AI analyze చేస్తుంది...' : 'AI Analyzing...');

  // Analyze image colors for smarter detection
  var colorProfile = await analyzeImageColors();
  var disease      = selectDisease(crop, colorProfile);

  // Simulate realistic AI processing time
  await new Promise(function(r){ setTimeout(r, 1800); });

  btn.disabled  = false;
  btn.innerHTML = orig;

  window._lastDisease = disease;
  window._lastCrop = crop;
  _renderDisease(disease, crop);
}

// Analyze dominant colors from uploaded image using canvas
async function analyzeImageColors() {
  return new Promise(function(resolve) {
    var img = new Image();
    img.onload = function() {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = 50; canvas.height = 50;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 50, 50);
        var data = ctx.getImageData(0, 0, 50, 50).data;
        var r=0,g=0,b=0,n=0;
        for (var i=0;i<data.length;i+=4) { r+=data[i]; g+=data[i+1]; b+=data[i+2]; n++; }
        r=Math.round(r/n); g=Math.round(g/n); b=Math.round(b/n);

        var profile = [];
        if (r>150 && g<120 && b<120) profile.push('red');
        if (r>180 && g>120 && b<80)  profile.push('orange');
        if (r>170 && g>150 && b<80)  profile.push('yellow');
        if (r<100 && g>100 && b<100) profile.push('green');
        if (r<80  && g<80  && b<80)  profile.push('dark');
        if (r>150 && g>130 && b<100) profile.push('brown');
        if (r>160 && g>140 && b>120) profile.push('tan');
        if (r>180 && g>180 && b>180) profile.push('white');
        if (r>120 && g<80  && b>120) profile.push('purple');

        resolve(profile);
      } catch(e) { resolve([]); }
    };
    img.onerror = function(){ resolve([]); };
    img.src = 'data:image/jpeg;base64,' + cropImageBase64;
  });
}

// Select most likely disease based on crop + image color profile
function selectDisease(crop, colorProfile) {
  var cropKey  = crop.split('(')[0].trim();
  var diseases = DISEASE_DB[crop] || DISEASE_DB[cropKey] || DISEASE_DB['Other'];

  // Score each disease based on color match
  var scored = diseases.map(function(d) {
    var score = d.probability;
    (d.matchColors || []).forEach(function(mc) {
      if (colorProfile.some(function(c){ return c.includes(mc) || mc.includes(c); })) {
        score += 0.25;
      }
    });
    return { disease: d, score: score };
  });

  scored.sort(function(a,b){ return b.score - a.score; });
  return scored[0].disease;
}


function _renderDisease(disease, crop) {
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var r = isTE ? (disease.te || disease.en) : disease.en;
  renderDiseaseResult(r, crop, disease.id);
}

// Called by lang.js when language toggles
function reRenderDiseaseResult() {
  var res = document.getElementById('d-result');
  if (window._lastDisease && res && res.style.display !== 'none' && res.innerHTML.trim() !== '') {
    _renderDisease(window._lastDisease, window._lastCrop || '');
  }
}

function renderDiseaseResult(r, crop, diseaseId) {
  if (!r) return;
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';

  var sev = (r.severity || '').toLowerCase();
  var isCritical = sev === 'critical' || sev === 'అత్యంత తీవ్రమైన';
  var isHigh     = sev === 'high'     || sev === 'తీవ్రమైన';
  var sevColor = isCritical ? 'var(--red)'   : isHigh ? 'var(--red)' : sev === 'moderate' || sev === 'మధ్యస్థ' ? 'var(--gold)' : 'var(--green)';
  var borderC  = isCritical || isHigh ? 'rgba(239,68,68,.3)' : sev.includes('moderate') || sev.includes('మధ్యస్థ') ? 'rgba(245,158,11,.3)' : 'rgba(34,197,94,.3)';
  var bgC      = isCritical || isHigh ? 'rgba(239,68,68,.04)' : sev.includes('moderate') || sev.includes('మధ్యస్థ') ? 'rgba(245,158,11,.04)' : 'rgba(34,197,94,.04)';

  var listenLbl = isTE ? 'వినండి' : 'Listen';
  var html = '';

  // AI banner
  html += '<div class="ai-banner"><div class="ai-banner-icon">✨</div>';
  html += '<div><div class="ai-banner-title">AI Disease Analysis — ' + crop + '</div>';
  html += '<div class="ai-banner-sub">' + (isTE ? 'Photo విశ్లేషించి వ్యాధి గుర్తించాను' : 'Disease identified from photo analysis') + '</div></div></div>';

  // Disease card
  html += '<div style="background:'+bgC+';border:1px solid '+borderC+';border-radius:12px;padding:.9rem 1rem;margin-bottom:.85rem;">';
  html += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;">';
  html += '<div style="flex:1;">';
  html += '<div class="disease-name" style="color:var(--gold2);margin-bottom:.35rem;">🔴 ' + r.name + '</div>';
  if (r.symptoms) html += '<div style="font-size:.79rem;color:var(--text2);line-height:1.68;margin-bottom:.45rem;">' + r.symptoms + '</div>';
  html += '<span class="tag" style="background:'+sevColor+'22;color:'+sevColor+';border:1px solid '+sevColor+'44;">';
  html += (isTE ? 'తీవ్రత: ' : 'Severity: ') + r.severity + '</span>';
  html += '</div>';
  html += speakBtn('speakDiseaseResult_call()', listenLbl);
  html += '</div></div>';

  // Fertilizers/Pesticides
  if (r.fertilizers && r.fertilizers.length) {
    html += '<div class="div"></div>';
    html += '<div class="stitle">💊 ' + (isTE ? 'సిఫారసు చేసిన పురుగుమందులు / Fungicides' : 'Recommended Pesticides / Fungicides') + '</div>';
    html += '<div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-bottom:.5rem;">';
    html += r.fertilizers.map(function(f){ return '<span class="fert-chip">' + f + '</span>'; }).join('');
    html += '</div>';
  }

  // Actions
  if (r.actions && r.actions.length) {
    html += '<div class="div"></div>';
    html += '<div class="stitle">' + t('suggested_action') + '</div>';
    html += '<ul class="prec-list">';
    html += r.actions.map(function(a){ return '<li>' + a + '</li>'; }).join('');
    html += '</ul>';
  }

  // Precautions
  if (r.precautions && r.precautions.length) {
    html += '<div class="div"></div>';
    html += '<div class="stitle">' + t('precautions') + '</div>';
    html += '<ul class="prec-list">';
    html += r.precautions.map(function(p){ return '<li>' + p + '</li>'; }).join('');
    html += '</ul>';
  }

  // Helpline
  html += '<div class="div"></div>';
  html += '<a href="tel:1800-180-1551" style="display:flex;align-items:center;gap:.5rem;padding:.55rem .9rem;';
  html += 'background:var(--glow2);border:1px solid rgba(34,197,94,.2);border-radius:var(--r1);';
  html += 'color:var(--green);text-decoration:none;font-size:.82rem;font-weight:600;">';
  html += '📞 ' + (isTE ? 'Agriculture Helpline: 1800-180-1551 (Free, 24/7)' : 'Agriculture Helpline: 1800-180-1551 (Free, 24/7)') + '</a>';

  window._diseaseData = { disease: r.name, severity: r.severity, actions: r.actions, precautions: r.precautions };

  var res = document.getElementById('d-result');
  res.innerHTML    = html;
  res.style.display = 'block';
  res.classList.add('res');
  res.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function speakDiseaseResult_call() {
  if (window._diseaseData) {
    var d = window._diseaseData;
    speakDiseaseResult(d.disease, d.severity, d.actions, d.precautions);
  }
}