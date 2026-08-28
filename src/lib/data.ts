import type { Product, Capability, Certification, Stat } from '@/types'

// ─── Company Info ──────────────────────────────────────────────────────────
export const COMPANY = {
  name:         'King Chemical Industries',
  shortName:    'KCI',
  established:  '2021',
  tagline:      'Specialised in Hydrogenation & Distillation',
  vision:       'To emerge as a Domestic and global partner of choice for leading consumers of Chemicals & Intermediates.',
  mission:      'To build clean and sustainable chemical manufacturing solutions that lower carbon footprints, increase productivity, and lower operating costs.',
  address:      'Plot No. 827/3, GIDC Estate, Jhagadia',
  city:         'Dist. Bharuch, Gujarat 393110',
  fullAddress:  'Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110, India',
  phone:        '+91 90990 56327',
  whatsapp:     '919099056327',
  email:        'info@kingchemicalindustries.com',
  emailAlt:     'kingchemicalindustries@gmail.com',
  website:      'https://www.kingchemicalindustries.com',
  gst:          '24AAWFK8955A1ZY',
  pan:          'AAWFK8955A',
  iec:          'AAWFK8955A',
  udyam:        'UDYAM-GJ-06-0014793',
  gpcbCca:      'AWH-146728',
  gpcbValidity: '31/08/2028',
  pcbId:        '87519',
} as const

// ─── Navigation ────────────────────────────────────────────────────────────
export const NAV_LINKS = [
  { label: 'About',        href: '#about' },
  { label: 'Products',     href: '#products' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Contact',      href: '#contact' },
] as const

// ─── Hero Stats ────────────────────────────────────────────────────────────
export const HERO_STATS: Stat[] = [
  { value: '25+', label: 'Years Team Expertise' },
  { value: '42',  label: 'Licensed Products' },
  { value: '99%', label: 'Purity Standard' },
]

// ─── Featured Products (homepage grid — original 6) ──────────────────────
export const PRODUCTS: Product[] = [
  {
    id: 'fenbendazole', cas: '43210-67-9', name: 'Fenbendazole',
    grade: 'Veterinary / Technical', gradeType: 'vet', capacity: '30 MT/Month',
    description: 'Broad-spectrum anthelmintic agent used in veterinary medicine for parasitic infection control across livestock and companion animal species.',
    applications: ['Veterinary', 'Anthelmintic', 'Research'],
    specifications: [
      { label: 'Purity', value: '≥ 99.0%' }, { label: 'Appearance', value: 'White to Off-white Powder' },
      { label: 'Packaging', value: '25 kg HDPE Drums' }, { label: 'Storage', value: 'Cool, Dry Place' },
    ],
  },
  {
    id: 'meta-chloro-aniline', cas: '108-42-9', name: 'Meta Chloro Aniline',
    grade: 'Industrial Grade', gradeType: 'industrial', capacity: '300 MT/Month',
    description: 'Key aromatic amine intermediate in agrochemical, pharmaceutical, and dye synthesis. Available in bulk with consistent purity profile.',
    applications: ['Agrochemical', 'Dyes & Pigments', 'Pharma Intermediate'],
    specifications: [
      { label: 'Purity', value: '≥ 99.5%' }, { label: 'Appearance', value: 'Pale Yellow Liquid' },
      { label: 'Packaging', value: '200 kg MS Drums' }, { label: 'Flash Point', value: '97°C' },
    ],
  },
  {
    id: 'ortho-phenoxy-aniline', cas: '2688-84-8', name: 'Ortho Phenoxy Aniline',
    grade: 'Industrial Grade', gradeType: 'industrial', capacity: '300 MT/Month',
    description: 'Aromatic amine intermediate in dye manufacturing and fine chemical synthesis. Produced via our proprietary hydrogenation process.',
    applications: ['Dye Manufacture', 'Fine Chemicals', 'Synthesis'],
    specifications: [
      { label: 'Purity', value: '≥ 99.0%' }, { label: 'Appearance', value: 'Light Brown Liquid' },
      { label: 'Packaging', value: '200 kg MS Drums' }, { label: 'Storage', value: 'Ambient, away from oxidisers' },
    ],
  },
  {
    id: 'para-cumidine', cas: '99-88-7', name: 'Para Cumidine',
    grade: 'Industrial Grade', gradeType: 'industrial', capacity: '1000 MT/Month (Group A)',
    description: 'Intermediate in the synthesis of pharmaceuticals and agrochemicals. Manufactured under controlled hydrogenation conditions.',
    applications: ['Pharma Intermediate', 'Agrochemical', 'Dyes'],
    specifications: [
      { label: 'Purity', value: '≥ 99.0%' }, { label: 'Appearance', value: 'Colourless to Pale Yellow Liquid' },
      { label: 'Packaging', value: '200 kg MS Drums' },
    ],
  },
  {
    id: 'para-chloro-aniline', cas: '106-47-8', name: 'Para Chloro Aniline',
    grade: 'Industrial Grade', gradeType: 'industrial', capacity: '1000 MT/Month (Group A)',
    description: 'Widely-used aromatic amine intermediate in agrochemicals, pharmaceuticals, and the dye industry.',
    applications: ['Agrochemical', 'Pharma', 'Dyes & Pigments'],
    specifications: [
      { label: 'Purity', value: '≥ 99.5%' }, { label: 'Appearance', value: 'White to Off-white Solid' },
      { label: 'Packaging', value: '25 kg HDPE Bags / Drums' },
    ],
  },
  {
    id: 'custom-synthesis', cas: 'On Request', name: 'Custom Synthesis',
    grade: 'Bespoke', gradeType: 'bespoke', capacity: 'R&D — 0.1 MT/Month',
    description: 'Proprietary intermediates and scale-up batches developed to your exact specification via our in-house R&D unit with 2L autoclave capability.',
    applications: ['R&D Scale-up', 'Proprietary APIs', 'Pilot Batches'],
    specifications: [
      { label: 'MOQ', value: 'Gram to Kilogram scale' },
      { label: 'Process', value: 'Hydrogenation / Distillation' },
      { label: 'Documentation', value: 'CoA, MSDS on request' },
    ],
  },
]

// ─── All Products — all 42 (used for page generation + accordion links) ───
export const ALL_PRODUCTS: Product[] = [
  { id:'fenbendazole', cas:'43210-67-9', name:'Fenbendazole', grade:'Veterinary / Technical', gradeType:'vet', capacity:'30 MT/Month', description:'Broad-spectrum anthelmintic agent used in veterinary medicine for parasitic infection control across livestock and companion animal species.', applications:['Veterinary','Anthelmintic','Research'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Off-white Powder'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Storage',value:'Cool, Dry Place'}] },
  { id:'meta-chloro-aniline', cas:'108-42-9', name:'Meta Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'300 MT/Month', description:'Key aromatic amine intermediate in agrochemical, pharmaceutical, and dye synthesis. Available in bulk with consistent purity profile.', applications:['Agrochemical','Dyes & Pigments','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.5%'},{label:'Appearance',value:'Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'97°C'}] },
  { id:'ortho-phenoxy-aniline', cas:'2688-84-8', name:'Ortho Phenoxy Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'300 MT/Month', description:'Aromatic amine intermediate in dye manufacturing and fine chemical synthesis. Produced via our proprietary hydrogenation process.', applications:['Dye Manufacture','Fine Chemicals','Synthesis'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Light Brown Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Storage',value:'Ambient, away from oxidisers'}] },
  { id:'para-cumidine', cas:'99-88-7', name:'Para Cumidine', grade:'Industrial Grade', gradeType:'industrial', capacity:'1000 MT/Month (Group A)', description:'Intermediate in the synthesis of pharmaceuticals and agrochemicals. Manufactured under controlled hydrogenation conditions.', applications:['Pharma Intermediate','Agrochemical','Dyes'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'}] },
  { id:'ortho-toludine', cas:'95-53-4', name:'Ortho Toludine', grade:'Industrial Grade', gradeType:'industrial', capacity:'300 MT/Month', description:'Aromatic amine used as a chemical intermediate in dye, rubber, and pharmaceutical manufacturing. Produced through controlled hydrogenation of ortho-nitrotoluene.', applications:['Dyes & Pigments','Rubber Chemicals','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'85°C'}] },
  { id:'para-toludine', cas:'106-49-0', name:'Para Toludine', grade:'Industrial Grade', gradeType:'industrial', capacity:'300 MT/Month', description:'p-Methylaniline used as a key intermediate in the production of azo dyes, pharmaceuticals, and specialty chemicals.', applications:['Azo Dyes','Pharma Intermediate','Agrochemical'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Off-white Solid / Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Melting Point',value:'43-45°C'}] },
  { id:'ortho-chloro-aniline', cas:'95-51-2', name:'Ortho Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'300 MT/Month', description:'Chlorinated aromatic amine intermediate widely used in agrochemicals, pharmaceuticals, and dye manufacture.', applications:['Agrochemical','Dyes & Pigments','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'97°C'}] },
  { id:'para-chloro-aniline', cas:'106-47-8', name:'Para Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'1000 MT/Month (Group A)', description:'Widely-used aromatic amine intermediate in agrochemicals, pharmaceuticals, and the dye industry.', applications:['Agrochemical','Pharma','Dyes & Pigments'], specifications:[{label:'Purity',value:'≥ 99.5%'},{label:'Appearance',value:'White to Off-white Solid'},{label:'Packaging',value:'25 kg HDPE Bags / Drums'}] },
  { id:'amino-ethyl-carbazole', cas:'132-32-1', name:'Amino Ethyl Carbazole', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'3-Amino-9-ethylcarbazole used as a histochemical stain substrate and in the production of specialty dyes and pigments.', applications:['Histochemistry','Specialty Dyes','Research'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Orange to Brown Powder'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Storage',value:'Cool, dry, away from light'}] },
  { id:'meta-phenoxy-benzyl-alcohol', cas:'13826-35-2', name:'Meta Phenoxy Benzyl Alcohol', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'3-Phenoxybenzyl alcohol, a key pyrethroid intermediate used in the synthesis of cypermethrin, permethrin, and related insecticide active ingredients.', applications:['Pyrethroid Synthesis','Agrochemical','Insecticide Intermediate'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Storage',value:'Ambient, away from moisture'}] },
  { id:'para-cresidine', cas:'120-71-8', name:'Para Cresidine', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'4-Methoxy-2-methylaniline used as an intermediate in the manufacture of azo dyes, disperse dyes, and specialty pigments for textile applications.', applications:['Azo Dyes','Disperse Dyes','Textile Chemicals'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Off-white Solid / Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Melting Point',value:'50-53°C'}] },
  { id:'phenyl-ethyl-alcohol', cas:'60-12-8', name:'Phenyl Ethyl Alcohol', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'2-Phenylethanol with a characteristic rose-like fragrance. Used in perfumery, cosmetics, and as a flavour additive in food-grade applications.', applications:['Fragrance & Perfumery','Cosmetics','Food Flavouring'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Odour',value:'Rose-like'}] },
  { id:'n-isopropyl-para-chloro-aniline', cas:'On Request', name:'N-Isopropyl Para Chloro Aniline', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'N-alkylated chlorinated aniline intermediate used in the synthesis of specialty herbicides and agrochemical active ingredients.', applications:['Agrochemical','Herbicide Intermediate','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'aniline', cas:'62-53-3', name:'Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'500 MT/Month', description:'Primary aromatic amine and fundamental building block for the synthesis of dyes, pharmaceuticals, rubber chemicals, and polyurethanes.', applications:['Dye Manufacture','Rubber Chemicals','Pharmaceuticals','Polyurethane'], specifications:[{label:'Purity',value:'≥ 99.5%'},{label:'Appearance',value:'Colourless to Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'70°C'}] },
  { id:'24-di-chloro-aniline', cas:'554-00-7', name:'2,4 Di Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'200 MT/Month', description:'Dichlorinated aromatic amine used as a critical intermediate in agrochemicals, pharmaceuticals, and azo dye production.', applications:['Agrochemical','Azo Dyes','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Off-white Solid'},{label:'Packaging',value:'25 kg HDPE Bags / 200 kg MS Drums'},{label:'Melting Point',value:'62-64°C'}] },
  { id:'25-di-chloro-aniline', cas:'95-82-9', name:'2,5 Di Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'200 MT/Month', description:'2,5-Dichloroaniline intermediate for herbicides, insecticides, and specialty dye manufacture.', applications:['Herbicides','Insecticides','Dye Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Light Beige Solid'},{label:'Packaging',value:'25 kg HDPE Bags / 200 kg MS Drums'},{label:'Melting Point',value:'48-51°C'}] },
  { id:'34-di-chloro-aniline', cas:'95-76-1', name:'3,4 Di Chloro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'200 MT/Month', description:'3,4-Dichloroaniline is a critical intermediate in the synthesis of diuron and propanil herbicides, as well as azo dyes and pigments.', applications:['Herbicide Synthesis','Azo Dyes','Agrochemical'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'White to Off-white Solid'},{label:'Packaging',value:'25 kg HDPE Bags / 200 kg MS Drums'},{label:'Melting Point',value:'71-73°C'}] },
  { id:'44-methylene-bis-n-sec-butyl-aniline', cas:'5285-60-9', name:'4,4 Methlene Bis (N-Sec-Butyl Aniline)', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'Specialty methylene bisaniline derivative used as a curative agent in polyurethane elastomers and chain extender in cast elastomer systems.', applications:['Polyurethane Elastomers','Cast Elastomers','Specialty Polymers'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Amber to Brown Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'nn-di-isopropylidene-isophoronediamine', cas:'On Request', name:"N,N'-Di Isopropylidene Isophoronediamine", grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'Ketimine of isophoronediamine used as a moisture-activated hardener in one-component polyurethane coatings and sealants.', applications:['PU Coatings','Sealants','Moisture-cure Systems'], specifications:[{label:'Purity',value:'≥ 95.0%'},{label:'Appearance',value:'Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'para-anisic-alcohol', cas:'105-13-5', name:'Para Anisic Alcohol', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'4-Methoxybenzyl alcohol with characteristic anise-like fragrance. Used in perfumery, flavour compounds, and as a pharmaceutical intermediate.', applications:['Perfumery','Flavour Chemicals','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Odour',value:'Anise-like'}] },
  { id:'34-dimethyl-n-3-pentanyl-aniline', cas:'On Request', name:'3,4 Dimethyl-N-[3-Pentanyl] Aniline', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'Specialty N-alkylated xylidine derivative used as an intermediate in fine chemical and agrochemical synthesis.', applications:['Fine Chemicals','Agrochemical Intermediate','Specialty Synthesis'], specifications:[{label:'Purity',value:'≥ 96.0%'},{label:'Appearance',value:'Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'4-fluoro-n-isopropylaniline', cas:'On Request', name:'4-Fluoro-N-Isopropylaniline', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'N-alkylated fluoroaniline intermediate used in agrochemical and pharmaceutical synthesis via selective N-isopropylation.', applications:['Agrochemical','Pharma Intermediate','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'nn-disec-butyl-p-phenylene-amine', cas:'On Request', name:'N,N-Disec-Butyl PPhenylene Amine', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'N,N-di-sec-butyl p-phenylenediamine antiozonant and antioxidant used in rubber compounding and polymer stabilisation.', applications:['Rubber Chemicals','Antioxidants','Polymer Stabiliser'], specifications:[{label:'Purity',value:'≥ 95.0%'},{label:'Appearance',value:'Dark Brown Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'3-chloro-p-toluidine', cas:'7149-75-9', name:'3-Chloro-P-Toluidine', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'3-Chloro-4-methylaniline intermediate used in the synthesis of azo dyes, disperse dyes, and agrochemicals.', applications:['Azo Dyes','Disperse Dyes','Agrochemical'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Light Yellow to Amber Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'>100°C'}] },
  { id:'para-fluoro-aniline', cas:'371-40-4', name:'Para Fluoro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'4-Fluoroaniline intermediate for pharmaceuticals, agrochemicals, and specialty dyes with high reactivity for coupling reactions.', applications:['Pharma Intermediate','Agrochemical','Specialty Dyes'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Boiling Point',value:'187-188°C'}] },
  { id:'benzene-dodeylamino', cas:'On Request', name:'Benzene Dodeylamino', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'N-dodecyl aniline derivative used as a surfactant intermediate, corrosion inhibitor, and in specialty lubricant additive formulations.', applications:['Surfactant Intermediate','Corrosion Inhibitor','Lubricant Additives'], specifications:[{label:'Purity',value:'≥ 95.0%'},{label:'Appearance',value:'Pale Yellow to Amber Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'para-phenylene-di-amine', cas:'106-50-3', name:'Para Phenylene Di Amine', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'1,4-Phenylenediamine used in rubber antioxidants, hair dyes, aramid fibre production, and as a photographic developer chemical.', applications:['Rubber Antioxidants','Aramid Fibres','Hair Dye','Photography'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Dark Purple Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Melting Point',value:'140-142°C'}] },
  { id:'n-alkyl-amino-cycohexyl-methane', cas:'On Request', name:'N-Alkyl Amino Cycohexyl Methane', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'N-alkylated cyclohexylamino methane derivative used as a specialty intermediate in the production of surfactants and corrosion inhibitors.', applications:['Surfactant Intermediate','Corrosion Inhibitor','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 95.0%'},{label:'Appearance',value:'Colourless to Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'phenyl-ethyl-phenyl-acetate', cas:'102-20-5', name:'Phenyl Ethyl Phenyl Acetate', grade:'Industrial Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'2-Phenylethyl phenylacetate, a fragrance ester with sweet, honey-like, rosy aroma used in high-value perfumery and aroma chemical blends.', applications:['Perfumery','Aroma Chemicals','Fragrance Blending'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Odour',value:'Sweet, honey-rose'}] },
  { id:'14-di-amino-cyclohexane', cas:'3114-70-3', name:'1,4 Di Amino Cyclohexane', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'1,4-Diaminocyclohexane used as a curing agent for epoxy resins, a building block for pharmaceutical synthesis, and as a polyurethane chain extender.', applications:['Epoxy Curing Agent','Pharma Intermediate','Polyurethane'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'White to Off-white Solid / Liquid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Melting Point',value:'68-72°C'}] },
  { id:'phenyl-ethyl-acetate', cas:'103-45-7', name:'Phenyl Ethyl Acetate', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'2-Phenylethyl acetate with a characteristic rose, honey-like fragrance used in perfumery, personal care, and food flavour applications.', applications:['Perfumery','Food Flavouring','Personal Care'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Odour',value:'Rose, honey-like'}] },
  { id:'di-phenyl-oxide', cas:'101-84-8', name:'Di Phenyl Oxide', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'Diphenyl ether used as a heat transfer fluid component, fragrance fixative in soap, and intermediate in fine chemical and pharmaceutical synthesis.', applications:['Heat Transfer Fluid','Fragrance Fixative','Pharma Intermediate'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless Liquid / Solid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Melting Point',value:'26-28°C'}] },
  { id:'3-amino-4-methoxy-acetanilide', cas:'On Request', name:'3-Amino 4 Methoxy Acetanilide', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'Acetanilide intermediate bearing amino and methoxy functional groups used in the synthesis of azo dyes and specialty organic compounds.', applications:['Azo Dyes','Pharma Intermediate','Specialty Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Light Brown to Grey Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'24-di-amino-anisole', cas:'615-05-4', name:'2,4 Di Amino Anisole', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'2,4-Diaminoanisole used as a dye intermediate and in the production of hair colourant formulations.', applications:['Hair Dye Intermediate','Azo Dyes','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Brown to Dark Brown Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Melting Point',value:'68-72°C'}] },
  { id:'25-di-methoxy-aniline', cas:'102-56-7', name:'2,5 Di Methoxy Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'2,5-Dimethoxyaniline used in the synthesis of azo dyes, disperse dyes, and optical brighteners for textile and paper applications.', applications:['Azo Dyes','Optical Brighteners','Disperse Dyes'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Off-white to Light Beige Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Melting Point',value:'82-85°C'}] },
  { id:'4-chloro-2-amino-phenol', cas:'95-85-2', name:'4 Chloro 2 Amino Phenol', grade:'Technical Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'4-Chloro-2-aminophenol used as an intermediate in the synthesis of pharmaceuticals, hair dyes, and specialty chemicals.', applications:['Pharma Intermediate','Hair Dye','Specialty Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Brown to Dark Brown Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Melting Point',value:'140-144°C'}] },
  { id:'2-amino-4-methoxy-acetanilide', cas:'On Request', name:'2-Amino-4-Methoxy Acetanilide', grade:'Technical Grade', gradeType:'industrial', capacity:'30 MT/Month', description:'Bifunctional acetanilide derivative used in the production of specialty azo dyes and as an intermediate in pharmaceutical synthesis.', applications:['Azo Dyes','Pharma Intermediate','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 97.0%'},{label:'Appearance',value:'Off-white to Light Brown Solid'},{label:'Packaging',value:'25 kg HDPE Drums'},{label:'Documentation',value:'CoA, MSDS on request'}] },
  { id:'ortho-fluoro-aniline', cas:'348-54-9', name:'Ortho Fluoro Aniline', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'2-Fluoroaniline used as a pharmaceutical and agrochemical intermediate. The fluorine substituent enhances bioavailability in drug molecule design.', applications:['Pharma Intermediate','Agrochemical','Fine Chemicals'], specifications:[{label:'Purity',value:'≥ 99.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Boiling Point',value:'175-176°C'}] },
  { id:'ortho-chloro-para-toluidine', cas:'615-65-6', name:'Ortho Chloro Para Toluidine', grade:'Industrial Grade', gradeType:'industrial', capacity:'100 MT/Month', description:'2-Chloro-4-methylaniline intermediate used in the synthesis of azo dyes, disperse dyes, and agrochemical compounds.', applications:['Azo Dyes','Disperse Dyes','Agrochemical'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Light Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Flash Point',value:'>80°C'}] },
  { id:'4-phenyl-2-butanone', cas:'2550-26-7', name:'4-Phenyl-2-Butanone', grade:'Industrial Grade', gradeType:'industrial', capacity:'50 MT/Month', description:'Benzyl methyl ketone used in fragrance compositions for its sweet, raspberry-like aroma and as a pharmaceutical synthesis intermediate.', applications:['Perfumery','Pharma Intermediate','Fragrance Chemicals'], specifications:[{label:'Purity',value:'≥ 98.0%'},{label:'Appearance',value:'Colourless to Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums'},{label:'Odour',value:'Sweet, raspberry-like'}] },
  { id:'meta-chloro-aniline-gr-a', cas:'108-42-9', name:'Meta Chloro Aniline (Gr. A)', grade:'Industrial Grade — Group A', gradeType:'industrial', capacity:'1000 MT/Month (Group A)', description:'High-capacity Group A grade Meta Chloro Aniline for large-volume industrial requirements. GPCB-certified quality at increased production scale.', applications:['Bulk Agrochemical','Large-scale Dye Synthesis','Industrial Pharma'], specifications:[{label:'Purity',value:'≥ 99.5%'},{label:'Appearance',value:'Pale Yellow Liquid'},{label:'Packaging',value:'200 kg MS Drums (bulk available)'},{label:'Flash Point',value:'97°C'}] },
  { id:'custom-synthesis', cas:'On Request', name:'Custom Synthesis', grade:'Bespoke', gradeType:'bespoke', capacity:'R&D — 0.1 MT/Month', description:'Proprietary intermediates and scale-up batches developed to your exact specification via our in-house R&D unit with 2L autoclave capability.', applications:['R&D Scale-up','Proprietary APIs','Pilot Batches'], specifications:[{label:'MOQ',value:'Gram to Kilogram scale'},{label:'Process',value:'Hydrogenation / Distillation'},{label:'Documentation',value:'CoA, MSDS on request'}] },
]

// ─── Full GPCB Licensed Product List ──────────────────────────────────────
export const ALL_LICENSED_PRODUCTS = [
  'Fenbendazole', 'Meta Chloro Aniline', 'Ortho Phenoxy Aniline',
  'Para Cumidine', 'Ortho Toludine', 'Para Toludine', 'Ortho Chloro Aniline',
  'Para Chloro Aniline', 'Amino Ethyl Carbazole', 'Meta Phenoxy Benzyl Alcohol',
  'Para Cresidine', 'Phenyl Ethyl Alcohol', 'N-Isopropyl Para Chloro Aniline',
  'Aniline', '2,4 Di Chloro Aniline', '2,5 Di Chloro Aniline',
  '3,4 Di Chloro Aniline', '4,4 Methlene Bis (N-Sec-Butyl Aniline)',
  'N,N\'-Di Isopropylidene Isophoronediamine', 'Para Anisic Alcohol',
  '3,4 Dimethyl-N-[3-Pentanyl] Aniline', '4-Fluoro-N-Isopropylaniline',
  'N,N-Disec-Butyl PPhenylene Amine', '3-Chloro-P-Toluidine',
  'Para Fluoro Aniline', 'Benzene Dodeylamino', 'Para Phenylene Di Amine',
  'N-Alkyl Amino Cycohexyl Methane', 'Phenyl Ethyl Phenyl Acetate',
  '1,4 Di Amino Cyclohexane', 'Phenyl Ethyl Acetate', 'Di Phenyl Oxide',
  '3-Amino 4 Methoxy Acetanilide', '2,4 Di Amino Anisole', '2,5 Di Methoxy Aniline',
  '4 Chloro 2 Amino Phenol', '2-Amino-4-Methoxy Acetanilide', 'Ortho Fluoro Aniline',
  'Ortho Chloro Para Toluidine', '4-Phenyl-2-Butanone', 'Meta Chloro Aniline (Gr. A)',
]

// ─── Capabilities ──────────────────────────────────────────────────────────
export const CAPABILITIES: Capability[] = [
  {
    id:          'hydrogenation',
    number:      '01',
    title:       'Hydrogenation Plant',
    description: '3 Hydrogenators — 2×10 KL and 1×5.5 KL working volume. Specialised in Nitro-to-Amino, Aldehyde-to-Alcohol, Ring Hydrogenation, Condensation, and Aromatic Products.',
  },
  {
    id:          'distillation',
    number:      '02',
    title:       'Distillation & Purification',
    description: '3 Distillation Columns with full Re-Boiler, Box Condenser, Shell & Tube Condenser, Vacuum Trap, and 3-Stage Vacuum Ejector system for high-purity separation.',
  },
  {
    id:          'plc',
    number:      '03',
    title:       'PLC-Controlled Operations',
    description: 'Fully automated PLC system ensuring precise process control, reproducibility, and real-time monitoring across all production lines at our Jhagadia facility.',
  },
  {
    id:          'qc',
    number:      '04',
    title:       'Advanced Quality Control Lab',
    description: 'In-house QC lab equipped with Shimadzu GC, Karl Fischer (Veego), Oven (Hamco), and pH Meter (Pico) for comprehensive batch release testing and documentation.',
  },
  {
    id:          'rd',
    number:      '05',
    title:       'In-House R&D Unit',
    description: 'Dedicated R&D facility with 2L autoclave, stirrer, and vacuum pump for pilot-scale development and custom synthesis projects with experienced team support.',
  },
  {
    id:          'env',
    number:      '06',
    title:       'Environmental Compliance',
    description: 'GPCB CCA certified (AWH-146728, valid till 31/08/2028). ZLD conditions maintained. Full compliance with SEIAA/MoEF Environment Clearance SEIAA/GJ/IND3/458414.',
  },
]

// ─── Certifications ────────────────────────────────────────────────────────
export const CERTIFICATIONS: Certification[] = [
  { id: 'gpcb',  code: 'GPCB', label: 'CCA Certified',         detail: 'AWH-146728' },
  { id: 'gst',   code: 'GST',  label: 'GST Registered',        detail: '24AAWFK8955A1ZY' },
  { id: 'iec',   code: 'IEC',  label: 'Importer-Exporter Code', detail: 'AAWFK8955A' },
  { id: 'msme',  code: 'MSME', label: 'UDYAM Registered',      detail: 'UDYAM-GJ-06-0014793' },
  { id: 'env',   code: 'EC',   label: 'Env. Clearance',        detail: 'SEIAA/GJ/IND3/458414' },
]

// ─── Facility Equipment ────────────────────────────────────────────────────
export const FACILITY_SECTIONS = [
  {
    title: 'Hydrogenation Plant',
    items: [
      '3 Hydrogenators (2×10 KL + 1×5.5 KL)',
      'SS Reactors & Filter Systems',
      'Measuring & Conical Vessels',
      'H₂ Pressure Reduction Station',
      'Vacuum Ejector',
    ],
  },
  {
    title: 'Distillation Plant',
    items: [
      '3 Distillation Columns',
      'Re-Boiler System',
      'Box & Shell-Tube Condensers (Primary + Secondary)',
      'Vacuum Trap & Reflux Receiver',
      '3-Stage Vacuum Ejector',
    ],
  },
  {
    title: 'Utilities',
    items: [
      'Steam Boiler (5 TPH)',
      'Air Compressor',
      'N₂ Storage Tank',
      'Cooling Tower',
      'Underground Solvent Storage',
    ],
  },
  {
    title: 'Quality Control Lab',
    items: [
      'GC Machine — Shimadzu',
      'Karl Fischer — Veego',
      'Oven — Hamco',
      'pH Meter — Pico',
    ],
  },
]

// ─── Contact ───────────────────────────────────────────────────────────────
export const CONTACT_INFO = {
  address:  COMPANY.fullAddress,
  email:    COMPANY.email,
  emailAlt: COMPANY.emailAlt,
  phone:    COMPANY.phone,
  whatsapp: COMPANY.whatsapp,
}

export const PRODUCT_OPTIONS = [
  'Select a product',
  'Fenbendazole',
  'Meta Chloro Aniline',
  'Ortho Phenoxy Aniline',
  'Para Cumidine',
  'Para Chloro Aniline',
  'Ortho Chloro Aniline',
  'Para Fluoro Aniline',
  'Ortho Fluoro Aniline',
  'Custom Synthesis / R&D',
  'Other (please specify in message)',
] as const
