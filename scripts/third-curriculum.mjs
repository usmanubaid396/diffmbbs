// Input group numbers refer to the original import only. Never match distractors.
import {readFileSync} from 'node:fs';
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const source=read('src/thirdTopics.json');
const {modules,outcomes,sourceLabels}=read('curriculum/year3.json');
const routes=new Map();
function route(code,...groups){for(const i of groups)routes.set(i,code)}
route('F2-Pa-004',3,4);route('F2-Pa-005',5);route('F2-Pa-002',6);route('F2-Pa-001',7,8,9);
route('F2-S-001',14);route('F2-S-002',15);route('F2-S-003',11);
route('GCPh-Ph-003',20,21);route('GCPh-Ph-002',22,23);route('GCPh-Ph-001',28,30);
route('F2-Ph-006',31);route('F2-Ph-008',32);route('F2-Ph-010',33);route('F2-Ph-009',34);
route('HIT-H-001',35,36,37,38,43,44,45);route('HIT-H-004',42);route('HIT-Pa-001',47,49,50);
route('HIT-Pa-003',48);route('HIT-H-003',51,53,54,55,56);route('HIT-H-002',52);route('HIT-Pa-002',57);
route('For1-Au-001',58);route('For-Th-002',59,60);route('For1-Th-001',61);route('For3-L-004',63);route('For1-PI-001',64);route('For3-L-008',65);
route('N-Pa-002',66);route('N-Pa-003',67);route('N-Pa-004',68);route('N-Pa-005',69);route('CV2-Pa-004',71);route('Re2-Pa-010',72);route('Re2-Pa-009',73);route('N-Ph-002',74);
route('ID-M-003',77);route('ID-Pa-001',79,80,81,82);route('ID-IC-001',84);route('Re2-Pa-012',88);
route('ID-Pa-003',91);route('ID-Pa-002',92,93,94);route('ID-Pa-004',95,96,97,98);
route('ID-Ph-002',99,101,102);route('ID-Ph-001',100);route('ID-Ph-007',103);route('ID-Ph-005',104);route('ID-Ph-003',105);route('ID-Ph-008',106);
route('MS2-Rh-003',108);route('MS2-Pa-001',110,111);route('MS2-Ph-002',114,116);route('MS2-Ph-001',115);
route('MS2-Orth-012',117);route('MS2-Orth-001',119);route('MS2-Orth-015',120);
route('For2-Tr-027',124);route('For2-Tr-007',125);route('For2-Tr-023',128);route('For2-Tr-035',129);route('For2-Tr-031',130);
route('CV2-M-008',131);route('CV2-M-007',132);route('CV2-Pa-002',141);route('MS2-Rh-004',142);route('CV2-M-003',143);route('CV2-M-001',144);
route('CV2-Ph-003',145);route('CV2-Ph-005',146);route('CV2-Ph-001',147,148);
route('Re2-M-006',152);route('Re2-M-007',154);route('Re2-Pa-011',155);route('Re2-Pa-005',156);route('Re2-Pa-006',158);
route('CMFH1-CM-004',160,162,163,174);route('ID-CM-005',161);route('CMFH1-CM-002',164,165,167);route('CMFH1-CM-001',168,171);route('CMFH1-CM-005',170);route('F2-CM-001',172,173);route('CMFH1-CM-003',182);
route('For3-Tox-006',191,194);route('For3-Tox-002',192);route('For3-Tox-005',193);route('For3-Tox-013',195);

// Each group of related source labels has independent boundaries. The first
// matching rule takes precedence. Test stem first, then key and explanation.
const rules=[];
function split(groups,...lines){
 const checks=lines.map(line=>{
  const [code,label,pattern]=line.split('|',3);
  return [code,label,new RegExp(line.slice(code.length+label.length+2),'i')];
 });
 rules.push([new Set(groups),checks]);
}
split([3,4,5],'F2-Pa-003|Bacterial cell walls|cell wall|peptidoglycan|lipopolysaccharide','F2-Pa-005|Gram staining|gram stain');
split([6,7,8,9],'MS2-Orth-009|Marfan syndrome|marfan','MS2-Orth-006|Achondroplasia|achondropla','MS2-Orth-008|Osteogenesis imperfecta|osteogenesis imperfecta','F2-Pa-002|Chromosomal disorders|trisomy|turner syndrome|klinefelter|down.s syndrome');
split([10,11,12,13,14,15,16,118,119,120,121,122],
 'CV2-S-003|Varicose veins|varicose','CV2-S-004|Venous thrombosis|deep ve(in|nous) thromb|\\bdvt\\b',
 'MS2-Orth-014|Head injury|head injury|brain injury|skull fracture|glasgow coma|epidural h|subdural h|extradural h',
 'MS2-Orth-017|Thoracic injuries|chest trauma|flail chest|thoracic trauma',
 'MS2-Orth-018|Abdominal injuries|abdominal trauma|abdominal injury|blunt trauma|splenic rupture|injury to the abdomen',
 'MS2-Orth-015|Spinal trauma|spinal cord injury|spine injury|cervical spine|vertebral fracture',
 'MS2-Orth-002|Childhood fractures|greenstick|salter.harris|supracondylar',
 'MS2-Orth-003|Fragility fractures|osteoporo','MS2-Orth-004|Pathological fractures|pathologic.*fracture',
 'MS2-Orth-005|Sports injuries|menisc|cruciate|rotator cuff|tennis elbow',
 'MS2-Orth-019|Limb injuries|dislocation|pelvic fracture|compartment syndrome',
 'ID-S-001|Surgical site infection|wound infection|surgical site|infected wound|wound class',
 'F2-S-001|Wound repair|wound|keloid|healing|scar formation|granulation tissue',
 'F2-S-002|Burn management|burn|parkland',
 'F2-S-003|Shock and haemorrhage|shock|haemorrhag|hemorrhag|hypovolaem|hypovolem|blood loss',
 'MS2-Orth-013|Trauma assessment|trauma|resuscitation|primary survey');
split([17,18,19,24,25,26,27,29,30,31,32,33,34],
 'F2-Ph-004|Routes of administration|route of administration|sublingual|intramuscular injection',
 'F2-Ph-007|Bioavailability and first pass|bioavailability|first.pass|area under the curve|extraction ratio',
 'F2-Ph-008|Volume of distribution|volume of distribution|protein binding',
 'F2-Ph-011|Renal excretion|renal clearance|tubular secretion|urinary excretion|glomerular filtration',
 'F2-Ph-009|Drug metabolism|cytochrome|cyp[123]|enzyme induc|biotransformation|phase ii reaction|enzyme inhibit',
 'F2-Ph-010|Kinetics and half-life|half.life|steady.state|zero.order|first.order',
 'F2-Ph-012|Dosing|loading dose|maintenance dose',
 'GCPh-PS-002|Medication safety|medication error|prescribing error|pharmacovigilance|adverse drug reaction',
 'GCPh-Ph-001|Receptor pharmacology|agonis|dose.response|therapeutic index|tachyphylaxis|partial agonist|potency|efficacy',
 'HIT-Pa-002|Immunosuppression|immunosuppress|immunomodulat|cyclosporin|tacrolimus',
 'N-Ph-002|Anticancer agents|chemotherap|metastatic carcinoma|antineoplastic',
 'CV2-Ph-001|Antihypertensives|antihypertensive|hypertension|enalapril|losartan',
 'Re2-Ph-001|Asthma treatment|asthma|salbutamol');
split([35,36,37,38,43,44,45,51,52,54,55,56],
 'HIT-H-001|Megaloblastic anaemia|megaloblast|folate|vitamin b.?12|pernicious an',
 'HIT-H-001|Iron deficiency|iron deficiency|ferritin|iron absorption',
 'HIT-H-001|Thalassaemia|thalass','HIT-H-001|Sickle cell disease|sickle',
 'HIT-H-001|Haemophilia|ha?emophilia','HIT-H-001|Von Willebrand disease|willebrand',
 'HIT-H-002|Non-Hodgkin lymphoma|non.hodgkin|burkitt|large b.cell',
 'HIT-H-002|Hodgkin lymphoma|hodgkin|reed.sternberg',
 'HIT-H-003|Acute leukaemia|acute .*leuk|\\baml\\b|\\ball blasts','HIT-H-003|Chronic leukaemia|chronic .*leuk|\\bc[ml]l\\b',
 'HIT-H-003|Antiplatelet drugs|platelet aggregation|clopidogrel|ticagrelor|antiplatelet|aspirin');
split([39,40,41,47,48,49,50,57,107,108,109,110,111,117,139,142],
 'MS2-Rh-001|Rheumatoid arthritis|rheumatoid|anti.ccp','MS2-Rh-006|Lupus|lupus|\\bsle\\b|anti.smith',
 'MS2-Rh-009|Sjögren syndrome|sj.gren|sicca','MS2-Rh-007|Systemic sclerosis|scleroderma|systemic sclerosis|crest syndrome',
 'MS2-Rh-008|Inflammatory myopathies|dermatomyositis|polymyositis','MS2-Rh-005|Ankylosing spondylitis|ankylosing',
 'MS2-Rh-002|Osteoarthritis|osteoarthritis','MS2-Rh-003|Crystal arthropathy|gout|urate crystal|pseudogout',
 'MS2-Rh-004|Vasculitis|vasculitis|arteritis|kawasaki|wegener|polyangiitis',
 'CV2-Pa-001|Aneurysms|aneurysm|aortic dissection',
 'MS2-Orth-010|Septic arthritis|septic arthritis','MS2-Orth-012|Osteomyelitis|osteomyelitis',
 'MS2-Pa-001|Bone tumours|sarcoma|bone tumo|osteoma|osteoclastoma',
 'HIT-Pa-004|Graft rejection|transplant|graft rejection|graft.versus',
 'HIT-Pa-001|Complement system|complement|c3 convertase','HIT-Pa-001|Immunoglobulins|immunoglobulin|\\big[agemd]\\b');
split([58,59,60,61,62,63,64,65],
 'For3-L-009|Negligence|negligence|malpractice','For3-L-006|Consent|consent','For3-L-002|Courts|court|magistrate',
 'For3-L-023|Dying declarations|dying declaration|dying deposition','For1-Au-010|Exhumation|exhumation',
 'For1-Th-004|Time since death|time since death|post.?mortem interval','For1-PI-008|Fingerprints|fingerprint|finger print',
 'For1-PI-009|DNA profiling|dna profiling|dna fingerprint','For1-PI-004|Dental identification|tooth|teeth|dental',
 'For1-PI-002|Age estimation|age estimation|age determination|ossification','For1-PI-003|Sex determination|sex determination|sex of',
 'For-Th-002|Rigor mortis|rigor mortis','For-Th-002|Livor mortis|lividity|livor mortis','For-Th-002|Algor mortis|algor mortis',
 'For1-Th-005|Sudden death|sudden death','For1-Th-006|Cause and manner of death|cause of death|manner of death');
split([46,66,67,68,69,70,71,72,73],
 'N-Pa-007|Paraneoplastic syndromes|paraneoplastic','Re2-Pa-009|Mesothelioma|mesothelioma','Re2-Pa-010|Lung cancer|lung cancer|bronchogenic|carcinoma of lung',
 'CV2-Pa-004|Cardiac tumours|atrial myxoma|cardiac tumo','N-Pa-006|Cancer genetics|tumou?r suppressor|oncogene|p53|ras gene|retinoblastoma|men type',
 'N-Pa-005|Tumour spread|metasta|invasion','N-Pa-005|Grading and staging|staging|grading|tnm');
split([75,76,77,78,83,85,86,87,88,89,90,112,153],
 'ID-M-002|Sepsis|sepsis|septica?emia|septic shock','ID-M-003|Meningitis|meningitis|meningeal',
 'ID-M-001|Unexplained fever|fever of unknown|pyrexia of unknown|prolonged fever',
 'ID-Pa-002|Malaria|malaria|plasmodium','ID-Pa-004|Dengue|dengue','ID-Pa-004|HIV|hiv|aids',
 'ID-Pa-004|Viral hepatitis|hepatitis [abcde]|hbv|hcv','ID-Pa-002|Helminths|ascaris|worm',
 'Re2-Pa-012|Tuberculosis|tuberculo|\\btb\\b','ID-M-004|Pneumonia|pneumonia|respiratory tract infection');
split([79,80,81,82,85,91,92,93,94,95,96,97,98],
 'Re2-Pa-012|Mycobacterium tuberculosis|tuberculo|\\bmtb\\b','Re2-Pa-013|COVID-19|covid|sars.cov.2',
 'Re2-Pa-015|Pertussis|pertussis|whooping cough','Re2-Pa-016|Pneumococcus|pneumococc|streptococcus pneumoniae',
 'Re2-Pa-017|Haemophilus influenzae|ha?emophilus influenza','Re2-Pa-018|Mycoplasma pneumoniae|mycoplasma pneumonia',
 'Re2-Pa-019|Legionella|legion','Re2-Pa-020|Chlamydia and Coxiella|psittacosis|coxiella|chlamydia pneumonia',
 'Re2-Pa-021|Anthrax|anthra[xc]','Re2-Pa-022|Plague|pestis|plague',
 'ID-Pa-007|Sexually transmitted infections|syphilis|gonorr|chancroid|chlamydia trachomatis|sexually transmitted',
 'ID-Pa-005|CNS infections|meningitis|encephalitis|meningococc','ID-Pa-006|Enteric infections|cholera|shigella|typhoid|salmonella|diarrh|dysentery|food poisoning',
 'ID-Pa-008|Zoonoses|rabies|brucell|leptospir|zoono','ID-Pa-001|Staphylococci|staphylococc|s[. ]+aureus',
 'ID-Pa-001|Streptococci|streptococc|pyogenes','ID-Pa-001|Clostridia|clostrid|botuli|tetanus',
 'ID-Pa-001|Leprosy|lepra|leprosy','ID-Pa-001|Diphtheria|diphther','ID-Pa-001|Enterobacterales|klebsiella|escherichia|e[. ]+coli|proteus',
 'ID-Pa-003|Candida|candida|thrush','ID-Pa-003|Aspergillus|aspergill','ID-Pa-003|Dermatophytes|tinea|dermatophy','ID-Pa-003|Cryptococcus|cryptococc',
 'ID-Pa-002|Malaria|malaria|plasmodium','ID-Pa-002|Amoebiasis|amoeb|amebias','ID-Pa-002|Leishmaniasis|leishman|kala.azar',
 'ID-Pa-002|Cestodes|taenia|cysticerc|echinococc|hydatid','ID-Pa-002|Nematodes|ascaris|hookworm|filaria|strongyloid|enterobius',
 'ID-Pa-004|HIV and retroviruses|\\bhiv|\\baids|retrovirus','ID-Pa-004|Hepatitis B|hepatitis b|hb[vse]','ID-Pa-004|Hepatitis C|hepatitis c|hcv',
 'ID-Pa-004|Herpesviruses|herpes|varicella|cytomegalovirus|epstein.barr','ID-Pa-004|Influenza|influenza virus|influenza a',
 'ID-Pa-004|Dengue|dengue','ID-Pa-004|Poliovirus|polio','ID-Pa-004|Measles, mumps and rubella|measles|mumps|rubella');
split([99,100,101,102,103,104,105,106],
 'ID-Ph-004|Leprosy treatment|leprosy|lepra','ID-Ph-006|Anthelmintics|helmin|worm|albendazole|mebendazole|praziquantel|ivermectin|pyrantel|filariasis',
 'ID-Ph-001|Cephalosporins|cephalo|cef[a-z]','ID-Ph-001|Penicillins|cillin','ID-Ph-001|Carbapenems|penem',
 'ID-Ph-002|Aminoglycosides|aminoglycoside|gentamicin|amikacin','ID-Ph-002|Tetracyclines|cycline',
 'ID-Ph-002|Fluoroquinolones|quinolone|floxacin','ID-Ph-002|Macrolides|macrolide|thromycin',
 'ID-Ph-005|Antimalarials|malaria|quine|artemis','ID-Ph-008|Antiretrovirals|hiv|antiretroviral|zidovudine');
split([114,115,116],'MS2-Ph-001|Gout therapy|gout|colchicine|allopurinol','MS2-Ph-002|Opioids|opioid|opiate|morphine|tramadol|fentanyl|naloxone|codeine','MS2-Ph-002|NSAIDs|aspirin|nsaid|coxib|ibuprofen|diclofenac|indomethacin');
split([123,125,126,127,128,129,130],
 'For2-Se-005|Abortion|abort|miscarriage','For2-Se-007|Infanticide|infanticide|newborn|stillbirth','For2-Se-003|Pregnancy|pregnan',
 'For2-Se-006|Sexual offences|rape|sexual assault|sexual offence','For2-Se-002|Virginity|hymen|virgin',
 'For2-Tr-003|Abrasions|abrasion','For2-Tr-004|Bruises|bruise|contusion','For2-Tr-005|Lacerations|lacerat',
 'For2-Tr-008|Throttling|throttl','For2-Tr-007|Hanging|hanging','For2-Tr-007|Strangulation|strangul',
 'For2-Tr-024|Electrical injuries|electrocution|lightning','For2-Tr-026|Chemical burns|chemical burn','For2-Tr-019|Gunpowder|gunpowder|gun powder');
split([131,132,133,134,135,136,137,138,139,140,141,143,144],
 'CV2-M-012|Congenital lesions|congenital|fallot|patent ductus|coarctation|septal defect|eisenmenger|\\b(asd|vsd|pda)\\b',
 'CV2-M-003|Infective endocarditis|endocarditis','CV2-M-001|Rheumatic fever|rheumatic fever|jones criteria',
 'CV2-M-004|Pericarditis|pericarditis|pericardial','CV2-M-010|Cardiomyopathy|cardiomyopath',
 'CV2-M-009|Mitral valve disease|mitral','CV2-M-009|Aortic valve disease|aortic (stenosis|regurgitation|incompetence)',
 'CV2-M-009|Valvular lesions|valv|murmur','CV2-M-006|Heart failure|heart failure|cardiac failure|\\bchf\\b',
 'CV2-M-005|Coronary disease|angina|coronary|ischa?emic heart|atherosclero','CV2-Pa-002|Myocardial infarction|myocardial infarct',
 'CV2-M-008|Atrial fibrillation|atrial fibrillation','CV2-M-013|Electrocardiography|ecg|ekg|electrocardio',
 'CV2-M-007|Hypertension|hypertension|blood pressure');
split([147,148,149,150],'CV2-Ph-004|Heart failure therapy|heart failure|digoxin|digitalis|cardiac glycoside','CV2-Ph-002|Antianginal agents|angina|nitrate|nitroglycer|coronary','CV2-Ph-001|Antihypertensives|hypertension|antihypertensive|thiazide');
split([151,152,153,154,155,156,157,158,159],
 'Re2-S-001|Tension pneumothorax|tension pneumothorax','Re2-S-002|Open pneumothorax|open pneumothorax',
 'Re2-M-008|Sleep apnoea|sleep apn','Re2-M-009|COVID-19|covid','Re2-M-003|Bronchiectasis|bronchiectasis',
 'Re2-Ph-003|Antihistamines|antihistamine|histamine|cetirizine|loratadine',
 'Re2-Ph-001|Asthma therapy|salbutamol|montelukast|theophylline');
split([151,157],'Re2-M-001|Asthma|asthma|bronchospasm','Re2-M-002|Emphysema|emphysema','Re2-M-002|Chronic bronchitis|chronic bronchitis','Re2-M-002|COPD|copd|chronic obstructive');
split([160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182],
 'ID-CM-001|Tuberculosis control|tuberculo|\\bdots\\b|bcg','ID-CM-002|Viral hepatitis|hepatitis','ID-CM-003|Polio prevention|polio|\\bopv\\b',
 'ID-CM-004|Measles, mumps and rubella|measles|rubella|mumps','ID-CM-006|Diphtheria|diphtheria','ID-CM-007|Tetanus|tetanus',
 'ID-CM-005|Vaccination|vaccin|immuni[sz]ation','CMFH1-CM-002|Screening tests|screening|specificity|sensitivity|predictive value',
 'CMFH1-CM-002|Cohort studies|cohort','CMFH1-CM-002|Case-control studies|case.control','CMFH1-CM-002|Incidence and prevalence|incidence|prevalence',
 'CMFH1-CM-002|Research methods|sampling|sample size|randomi[sz]ed|study design|clinical trial',
 'CMFH1-CM-003|Water quality|water|chlorinat','CMFH1-CM-003|Waste management|waste|sewage|refuse','CMFH1-CM-003|Air pollution|air pollution|smog',
 'CMFH1-CM-003|Noise and radiation|noise|radiation','CMFH1-CM-004|Malaria prevention|malaria|anopheles','CMFH1-CM-004|Dengue control|dengue',
 'CMFH1-CM-004|HIV prevention|hiv|aids','F2-CM-001|Mortality indicators|mortality rate|death rate');
split([191,192,193,194,195,196,197,198],
 'For3-Tox-010|Organic acids|oxalic|phenol|carbolic|cyanide','For3-Tox-009|Corrosives|acid poison|sulphuric|sulfuric|nitric acid|alkali|corrosive',
 'For3-Tox-011|Snakebite|snake|viper|cobra|krait','For3-Tox-012|Metallic irritants|arsenic|lead poison|plumbism|mercur|copper sulphate',
 'For3-Tox-013|Pesticides|organophos|carbamate|insecticide|pesticide|phosphide',
 'For3-Tox-014|Deliriants|cannabis|marijuana|d[ah]+tura|hashish','For3-Tox-015|Sedatives|barbiturate|benzodiazepine',
 'For3-Tox-016|Opioids and dependence|opioid|opium|heroin|morphine|opiate','For3-Tox-017|Alcohols|alcohol|methanol|ethanol',
 'For3-Tox-018|Asphyxiant gases|carbon monoxide|hydrogen sulphide','For3-Tox-019|Stimulants|cocaine|amphetamine|\\blsd\\b',
 'For3-Tox-020|Hydrocarbons|kerosene|glue sniff','For3-Tox-006|Treatment|antidote|gastric lavage|ha?emodialysis|activated charcoal');

split([159],'Re2-Ph-001|Asthma treatment|asthma|bronchodilat|beta.?2|inhaled|inhaler|bronchospasm|cromolyn|tiotropium|ipratropium','Re2-Ph-003|Histamine and autacoids|histamin|fexofenadine|promethazine|h1 blocker|h1 receptor|allergic rhinitis');
split([27,29],'GCPh-PS-002|Adverse drug reactions|adverse effect|side effect|teratogen|unwanted|iatrogenic|adverse reaction|idiosyncra|drug induced|drug.induced|toxicity','F2-Ph-009|Drug interactions|enzyme|metaboli[sz]|inducer');
split([17,18,19,24,25,26,27,29,150],
 'MS2-Ph-002|Disease-modifying drugs|rheumatoid|leflunomide|tnf.alpha inhibitor|methotrexate',
 'GCPh-Ph-002|Neuromuscular blockers|neuromuscular block|succinylcholine|curare|rocuronium',
 'GCPh-Ph-003|Adrenergic blockers|propranolol|atenolol|beta.blocker|prazosin',
 'CV2-Ph-001|Antihypertensives|antihypertensive|labetalol|nifedipine|amlodipine|methyldopa|captopril',
 'CV2-Ph-002|Antianginal agents|ranolazine|ivabradine|nicorandil|glyceryl trinitrate',
 'CV2-Ph-004|Inotropic agents|dobutamine|milrinone');
split([75,78,85,87,90,112],'ID-Pa-008|Zoonoses|rabies|leptospirosis|brucellosis','ID-Pa-005|CNS infections|brain abscess|encephalitis','ID-Pa-006|Intestinal infections|typhoid|diarrh|cholera','ID-Pa-001|Bacterial infections|cellulitis|staphylococc|streptococc|tetanus','ID-Pa-004|Viral infections|measles|rubella|chickenpox|varicella|herpes');
split([16,118,120,121,122],'CV2-S-002|Gangrene|gangrene|fournier','MS2-Orth-013|Trauma assessment|motor vehicle|road traffic|car accident|polytrauma','MS2-Orth-019|Limb injuries|shoulder injury|hip injury|pelvic injury','ID-S-002|Antibiotic prophylaxis|prophylactic antibiotic|antibiotic prophylaxis','F2-S-003|Resuscitation|hypovolaem|crystalloid|fluid resuscitation');
split([166],'CMFH1-CM-002|Research methods|causation|confidence interval|standard deviation|bias|correlation|randomly|statistical|survey|hypothesis|probability|research');
split([151,153,157],'Re2-M-001|Asthma|reversible airflow|bronchodilator reversibility','Re2-M-003|Bronchiectasis|bronchiecta','Re2-M-007|Respiratory failure|respiratory failure','Re2-M-006|Pleural effusion|pleural effusion');
// High-specificity stem checks precede imported categories. Avoid assigning
// an unrelated item because an explanation mentions a secondary indication.
function focus(i,stem) {
 if(i===7 && /gene silencing|epigenetic|imprinting|methylation/i.test(stem))return ['F2-Pa-001','Mutations and gene regulation'];
 if(i===48 && /type (iv|4) hypersensitivity/i.test(stem))return ['Re2-Pa-008','Type IV hypersensitivity'];
 if(i===39 && /amyloid/i.test(stem))return [null,'Amyloidosis'];
 if(i===74 && /immunosuppress/i.test(stem))return ['HIT-Pa-002','Immunosuppressants'];
 if(i===114 && /status epilepticus|anticonvulsant|epilepsy/i.test(stem))return [null,'Antiepileptics'];
 if(i>=17 && i<=30 && /general ana?esthe|schizophrenia|antipsychotic|parkinson|antidepressant|bipolar|lithium toxicity/i.test(stem))
  return [null,/ana?esthe/i.test(stem)?'Anaesthetics':'CNS pharmacology'];
 if(i>=131 && i<=144){
  if(/tachycardia|atrial flutter|ventricular fibrillation|heart block|bradycardia|arrhythmia|wolff.parkinson/i.test(stem))return ['CV2-M-008','Cardiac rhythm disorders'];
  if(/echocardiography|ecg|electrocardiogra/i.test(stem) && /interval|wave|segment|axis/i.test(stem))return ['CV2-M-013','Electrocardiography'];
 }
 if([79,80,81,82,91,92,93,94,95,96,97,98].includes(i)){
  if(/kaposi/i.test(stem))return ['CV2-Pa-003','Kaposi sarcoma'];
  if(/tuberculosis|tuberculous/i.test(stem))return ['Re2-Pa-012','Mycobacterium tuberculosis'];
  if(/pneumocystis/i.test(stem))return ['ID-Pa-003','Pneumocystis'];
 }
 if([40,41,107,109].includes(i)&&/monoarthritis/i.test(stem)&&!/gout|septic/i.test(stem))return ['CMFH1-FM-004','Joint pain'];
 if(i===151 && /cystic fibrosis/i.test(stem))return [null,'Cystic fibrosis'];
 if([121,185,187].includes(i)&&/abdominal pain|pain in the abdomen|right lower (quadrant|abdom)|epigastric pain/i.test(stem)&&!/trauma|injury|operation|repair|surgical procedure/i.test(stem))return ['CMFH1-FM-003','Assessment of abdominal pain'];
 if(i===122 && /wound|healing|surgical site|gangrene/i.test(stem)===false && /hernia/i.test(stem))return [null,'Hernias'];
}

function place(q) {
 const i=q.topic;
 const specific=focus(i,q.question);
 if(specific)return specific;
 const tests=rules.filter(([ids])=>ids.has(i)).flatMap(([,checks])=>checks);
 for(const text of [q.question,q.options[q.answer.charCodeAt(0)-65],q.explanation.split(/[.!?] +/)[0].slice(0,155)]){
  const found=tests.find(([, ,pattern])=>pattern.test(text));
  if(found)return found;
 }
 const label=source[i].topic.replace(/\b(hiv|dna|rna|copd|ecg|ards|abg|arb|ace|nsaids|cns|men|gi)\b/gi,w=>w.toUpperCase());
 return [routes.get(i),label];
}

export function thirdBank(){
 if(source.length!==sourceLabels.length || source.some((t,i)=>t.topic!==sourceLabels[i]))
  throw Error('Third-year source categories changed. Review curriculum rules before rebuilding.');
 const groups=new Map(),ids=new Set();
 for(const block of [7,8,9]){
  for(const q of read('third-bank/block-'+block+'.json')){
   if(ids.has(q.id))throw Error('Duplicate question '+q.id);
   ids.add(q.id);
   const [code,topic]=place(q);
   const old=source[q.topic];
   if(!code)continue; // No syllabus assignment, no quiz bundle.
   if(!outcomes[code])throw Error('Unknown outcome '+code);
   const [module,page,parent]=outcomes[code];
   if(!Number.isInteger(module)||module<12||module>23||!modules[module]||!parent||!topic)
    throw Error('Incomplete Third Professional placement '+code);
   const subject=({'FM':'Family Medicine',Rh:'Medicine',Orth:'Surgery',S:'Surgery',M:'Medicine',CM:'Community Medicine',Ph:'Pharmacology',PS:'Patient Safety'})[code?.split('-')[1]] ??
     (code?.includes('-Pa-') && code!=='HIT-Pa-002'?'Pathology':old.subject);
   const meta={block:'Block '+(7+Math.floor((module-12)/4)),
    section:'Module '+module+': '+modules[module],subject,parent,
    discipline:old.discipline,topic,code,page,weight:null};
   const key=JSON.stringify([meta.block,meta.section,subject,parent,topic,code]);
   if(!groups.has(key))groups.set(key,{meta,rows:[]});
   groups.get(key).rows.push(q);
  }
 }
 const sorted=[...groups.values()].sort((a,b)=>{
  const value=t=>[t.section,t.subject,t.parent,t.topic].join('/');
  return value(a.meta).localeCompare(value(b.meta));
 });
 const topics=sorted.map(({meta,rows})=>({...meta,count:rows.length}));
 const rows=sorted.flatMap((g,topic)=>g.rows.map(q=>({...q,topic})));
 return {topics,rows};
}
