-- ═══════════════════════════════════════════════════════════════════════════
--  King Chemical Industries — Supabase Schema
--  Run this entire file once in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── EXTENSIONS ─────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ═══════════════════════════════════════════════════════════════════════════
--  TABLE: products
--  Mirrors src/lib/data.ts PRODUCTS array.
--  Edit rows here instead of touching code.
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS products (
  id             TEXT        PRIMARY KEY,
  cas            TEXT        NOT NULL,
  name           TEXT        NOT NULL,
  grade          TEXT        NOT NULL,
  grade_type     TEXT        NOT NULL DEFAULT 'industrial',
  capacity       TEXT        NOT NULL,
  description    TEXT        NOT NULL,
  applications   JSONB       NOT NULL DEFAULT '[]'::jsonb,
  specifications JSONB       NOT NULL DEFAULT '[]'::jsonb,
  sort_order     INTEGER     NOT NULL DEFAULT 0,
  is_active      BOOLEAN     NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT products_grade_type_check
    CHECK (grade_type IN ('pharma', 'vet', 'industrial', 'bespoke'))
);

-- ═══════════════════════════════════════════════════════════════════════════
--  TABLE: enquiries
--  Every RFQ form submission is saved here in addition to email.
--  Status lifecycle: new → contacted → quoted → closed
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS enquiries (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  company     TEXT        NOT NULL,
  email       TEXT        NOT NULL,
  country     TEXT,
  product     TEXT        NOT NULL,
  quantity    TEXT,
  message     TEXT,
  status      TEXT        NOT NULL DEFAULT 'new',
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT enquiries_status_check
    CHECK (status IN ('new', 'contacted', 'quoted', 'closed'))
);

-- ═══════════════════════════════════════════════════════════════════════════
--  TABLE: purchase_orders
--  Created when an enquiry converts into an actual order.
--  Linked to an enquiry via enquiry_id (optional FK).
--  Status lifecycle: confirmed → processing → dispatched → invoiced → completed
-- ═══════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS purchase_orders (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id  UUID        REFERENCES enquiries(id) ON DELETE SET NULL,
  product     TEXT        NOT NULL,
  quantity    TEXT        NOT NULL,
  total_value TEXT,
  notes       TEXT,
  status      TEXT        NOT NULL DEFAULT 'confirmed',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT purchase_orders_status_check
    CHECK (status IN (
      'confirmed', 'processing', 'dispatched',
      'invoiced',  'completed',  'cancelled'
    ))
);

-- ═══════════════════════════════════════════════════════════════════════════
--  INDEXES
-- ═══════════════════════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_products_active_order
  ON products (is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_enquiries_status
  ON enquiries (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_email
  ON enquiries (email);

CREATE INDEX IF NOT EXISTS idx_orders_enquiry
  ON purchase_orders (enquiry_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
  ON purchase_orders (status, created_at DESC);

-- ═══════════════════════════════════════════════════════════════════════════
--  AUTO-UPDATE updated_at TRIGGER
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_updated_at        ON products;
DROP TRIGGER IF EXISTS enquiries_updated_at       ON enquiries;
DROP TRIGGER IF EXISTS purchase_orders_updated_at ON purchase_orders;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER enquiries_updated_at
  BEFORE UPDATE ON enquiries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER purchase_orders_updated_at
  BEFORE UPDATE ON purchase_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ═══════════════════════════════════════════════════════════════════════════
--  ROW LEVEL SECURITY (RLS)
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE products        ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries       ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- products: anyone can read active products; only authenticated admins can write
DROP POLICY IF EXISTS "Products are publicly readable"         ON products;
DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;

CREATE POLICY "Products are publicly readable"
  ON products FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage products"
  ON products FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- enquiries: visitors can INSERT; authenticated admins can read and update
DROP POLICY IF EXISTS "Anyone can create enquiries"           ON enquiries;
DROP POLICY IF EXISTS "Authenticated users can read enquiries" ON enquiries;
DROP POLICY IF EXISTS "Authenticated users can update enquiries" ON enquiries;

CREATE POLICY "Anyone can create enquiries"
  ON enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can read enquiries"
  ON enquiries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update enquiries"
  ON enquiries FOR UPDATE
  TO authenticated
  USING (true) WITH CHECK (true);

-- purchase_orders: authenticated admins only
DROP POLICY IF EXISTS "Authenticated users can manage orders" ON purchase_orders;

CREATE POLICY "Authenticated users can manage orders"
  ON purchase_orders FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

-- ═══════════════════════════════════════════════════════════════════════════
--  SEED DATA — initial products (mirrors src/lib/data.ts)
--  After first run, manage products via the Supabase table editor.
--  ON CONFLICT DO NOTHING — safe to re-run without duplicates.
-- ═══════════════════════════════════════════════════════════════════════════
INSERT INTO products
  (id, cas, name, grade, grade_type, capacity, description, applications, specifications, sort_order)
VALUES
(
  'fenbendazole',
  '43210-67-9',
  'Fenbendazole',
  'Veterinary / Technical',
  'vet',
  '30 MT/Month',
  'Broad-spectrum anthelmintic agent used in veterinary medicine for parasitic infection control across livestock and companion animal species.',
  '["Veterinary","Anthelmintic","Research"]',
  '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Powder"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Storage","value":"Cool, Dry Place"}]',
  1
),
(
  'meta-chloro-aniline',
  '108-42-9',
  'Meta Chloro Aniline',
  'Industrial Grade',
  'industrial',
  '300 MT/Month',
  'Key aromatic amine intermediate in agrochemical, pharmaceutical, and dye synthesis. Available in bulk with consistent purity profile.',
  '["Agrochemical","Dyes & Pigments","Pharma Intermediate"]',
  '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":"97°C"}]',
  2
),
(
  'ortho-phenoxy-aniline',
  '2688-84-8',
  'Ortho Phenoxy Aniline',
  'Industrial Grade',
  'industrial',
  '300 MT/Month',
  'Aromatic amine intermediate in dye manufacturing and fine chemical synthesis. Produced via our proprietary hydrogenation process.',
  '["Dye Manufacture","Fine Chemicals","Synthesis"]',
  '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Light Brown Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Storage","value":"Ambient, away from oxidisers"}]',
  3
),
(
  'para-cumidine',
  '99-88-7',
  'Para Cumidine',
  'Industrial Grade',
  'industrial',
  '1000 MT/Month (Group A)',
  'Intermediate in the synthesis of pharmaceuticals and agrochemicals. Manufactured under controlled hydrogenation conditions.',
  '["Pharma Intermediate","Agrochemical","Dyes"]',
  '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"}]',
  4
),
(
  'para-chloro-aniline',
  '106-47-8',
  'Para Chloro Aniline',
  'Industrial Grade',
  'industrial',
  '1000 MT/Month (Group A)',
  'Widely-used aromatic amine intermediate in agrochemicals, pharmaceuticals, and the dye industry.',
  '["Agrochemical","Pharma","Dyes & Pigments"]',
  '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"White to Off-white Solid"},{"label":"Packaging","value":"25 kg HDPE Bags / Drums"}]',
  5
),
(
  'custom-synthesis',
  'On Request',
  'Custom Synthesis',
  'Bespoke',
  'bespoke',
  'R&D — 0.1 MT/Month',
  'Proprietary intermediates and scale-up batches developed to your exact specification via our in-house R&D unit with 2L autoclave capability.',
  '["R&D Scale-up","Proprietary APIs","Pilot Batches"]',
  '[{"label":"MOQ","value":"Gram to Kilogram scale"},{"label":"Process","value":"Hydrogenation / Distillation"},{"label":"Documentation","value":"CoA, MSDS on request"}]',
  6
)
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
--  DONE. Verify with:
--    SELECT * FROM products ORDER BY sort_order;
--    SELECT * FROM enquiries ORDER BY created_at DESC;
--    SELECT * FROM purchase_orders ORDER BY created_at DESC;
-- ═══════════════════════════════════════════════════════════════════════════-- ═══════════════════════════════════════════════════════════════════════════
--  SEED DATA — all 42 products (41 GPCB licensed + Custom Synthesis)
--  ON CONFLICT DO UPDATE — safe to re-run, updates existing rows.
-- ═══════════════════════════════════════════════════════════════════════════
INSERT INTO products
  (id, cas, name, grade, grade_type, capacity, description, applications, specifications, sort_order)
VALUES
('fenbendazole', '43210-67-9', 'Fenbendazole', 'Veterinary / Technical', 'vet', '30 MT/Month', 'Broad-spectrum anthelmintic agent used in veterinary medicine for parasitic infection control across livestock and companion animal species.', '["Veterinary","Anthelmintic","Research"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Powder"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Storage","value":"Cool, Dry Place"}]'::jsonb, 1),
('meta-chloro-aniline', '108-42-9', 'Meta Chloro Aniline', 'Industrial Grade', 'industrial', '300 MT/Month', 'Key aromatic amine intermediate in agrochemical, pharmaceutical, and dye synthesis. Available in bulk with consistent purity profile.', '["Agrochemical","Dyes & Pigments","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":"97°C"}]'::jsonb, 2),
('ortho-phenoxy-aniline', '2688-84-8', 'Ortho Phenoxy Aniline', 'Industrial Grade', 'industrial', '300 MT/Month', 'Aromatic amine intermediate in dye manufacturing and fine chemical synthesis. Produced via our proprietary hydrogenation process.', '["Dye Manufacture","Fine Chemicals","Synthesis"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Light Brown Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Storage","value":"Ambient, away from oxidisers"}]'::jsonb, 3),
('para-cumidine', '99-88-7', 'Para Cumidine', 'Industrial Grade', 'industrial', '1000 MT/Month (Group A)', 'Intermediate in the synthesis of pharmaceuticals and agrochemicals. Manufactured under controlled hydrogenation conditions.', '["Pharma Intermediate","Agrochemical","Dyes"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"}]'::jsonb, 4),
('ortho-toludine', '95-53-4', 'Ortho Toludine', 'Industrial Grade', 'industrial', '300 MT/Month', 'Aromatic amine used as a chemical intermediate in dye, rubber, and pharmaceutical manufacturing. Produced through controlled hydrogenation of ortho-nitrotoluene.', '["Dyes & Pigments","Rubber Chemicals","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":"85°C"}]'::jsonb, 5),
('para-toludine', '106-49-0', 'Para Toludine', 'Industrial Grade', 'industrial', '300 MT/Month', 'p-Methylaniline used as a key intermediate in the production of azo dyes, pharmaceuticals, and specialty chemicals.', '["Azo Dyes","Pharma Intermediate","Agrochemical"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Solid / Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Melting Point","value":"43-45°C"}]'::jsonb, 6),
('ortho-chloro-aniline', '95-51-2', 'Ortho Chloro Aniline', 'Industrial Grade', 'industrial', '300 MT/Month', 'Chlorinated aromatic amine intermediate widely used in agrochemicals, pharmaceuticals, and dye manufacture.', '["Agrochemical","Dyes & Pigments","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":"97°C"}]'::jsonb, 7),
('para-chloro-aniline', '106-47-8', 'Para Chloro Aniline', 'Industrial Grade', 'industrial', '1000 MT/Month (Group A)', 'Widely-used aromatic amine intermediate in agrochemicals, pharmaceuticals, and the dye industry.', '["Agrochemical","Pharma","Dyes & Pigments"]'::jsonb, '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"White to Off-white Solid"},{"label":"Packaging","value":"25 kg HDPE Bags / Drums"}]'::jsonb, 8),
('amino-ethyl-carbazole', '132-32-1', 'Amino Ethyl Carbazole', 'Technical Grade', 'industrial', '30 MT/Month', '3-Amino-9-ethylcarbazole used as a histochemical stain substrate and in the production of specialty dyes and pigments.', '["Histochemistry","Specialty Dyes","Research"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Orange to Brown Powder"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Storage","value":"Cool, dry, away from light"}]'::jsonb, 9),
('meta-phenoxy-benzyl-alcohol', '13826-35-2', 'Meta Phenoxy Benzyl Alcohol', 'Technical Grade', 'industrial', '50 MT/Month', '3-Phenoxybenzyl alcohol, a key pyrethroid intermediate used in the synthesis of cypermethrin, permethrin, and related insecticide active ingredients.', '["Pyrethroid Synthesis","Agrochemical","Insecticide Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Storage","value":"Ambient, away from moisture"}]'::jsonb, 10),
('para-cresidine', '120-71-8', 'Para Cresidine', 'Industrial Grade', 'industrial', '100 MT/Month', '4-Methoxy-2-methylaniline used as an intermediate in the manufacture of azo dyes, disperse dyes, and specialty pigments for textile applications.', '["Azo Dyes","Disperse Dyes","Textile Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Solid / Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Melting Point","value":"50-53°C"}]'::jsonb, 11),
('phenyl-ethyl-alcohol', '60-12-8', 'Phenyl Ethyl Alcohol', 'Industrial Grade', 'industrial', '100 MT/Month', '2-Phenylethanol with a characteristic rose-like fragrance. Used in perfumery, cosmetics, and as a flavour additive in food-grade applications.', '["Fragrance & Perfumery","Cosmetics","Food Flavouring"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Odour","value":"Rose-like"}]'::jsonb, 12),
('n-isopropyl-para-chloro-aniline', 'On Request', 'N-Isopropyl Para Chloro Aniline', 'Technical Grade', 'industrial', '50 MT/Month', 'N-alkylated chlorinated aniline intermediate used in the synthesis of specialty herbicides and agrochemical active ingredients.', '["Agrochemical","Herbicide Intermediate","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 13),
('aniline', '62-53-3', 'Aniline', 'Industrial Grade', 'industrial', '500 MT/Month', 'Primary aromatic amine and fundamental building block for the synthesis of dyes, pharmaceuticals, rubber chemicals, and polyurethanes.', '["Dye Manufacture","Rubber Chemicals","Pharmaceuticals","Polyurethane"]'::jsonb, '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"Colourless to Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":"70°C"}]'::jsonb, 14),
('24-di-chloro-aniline', '554-00-7', '2,4 Di Chloro Aniline', 'Industrial Grade', 'industrial', '200 MT/Month', 'Dichlorinated aromatic amine used as a critical intermediate in agrochemicals, pharmaceuticals, and azo dye production.', '["Agrochemical","Azo Dyes","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Solid"},{"label":"Packaging","value":"25 kg HDPE Bags / 200 kg MS Drums"},{"label":"Melting Point","value":"62-64°C"}]'::jsonb, 15),
('25-di-chloro-aniline', '95-82-9', '2,5 Di Chloro Aniline', 'Industrial Grade', 'industrial', '200 MT/Month', '2,5-Dichloroaniline intermediate for herbicides, insecticides, and specialty dye manufacture.', '["Herbicides","Insecticides","Dye Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Light Beige Solid"},{"label":"Packaging","value":"25 kg HDPE Bags / 200 kg MS Drums"},{"label":"Melting Point","value":"48-51°C"}]'::jsonb, 16),
('34-di-chloro-aniline', '95-76-1', '3,4 Di Chloro Aniline', 'Industrial Grade', 'industrial', '200 MT/Month', '3,4-Dichloroaniline is a critical intermediate in the synthesis of diuron and propanil herbicides, as well as azo dyes and pigments.', '["Herbicide Synthesis","Azo Dyes","Agrochemical"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"White to Off-white Solid"},{"label":"Packaging","value":"25 kg HDPE Bags / 200 kg MS Drums"},{"label":"Melting Point","value":"71-73°C"}]'::jsonb, 17),
('44-methylene-bis-n-sec-butyl-aniline', '5285-60-9', '4,4 Methlene Bis (N-Sec-Butyl Aniline)', 'Technical Grade', 'industrial', '50 MT/Month', 'Specialty methylene bisaniline derivative used as a curative agent in polyurethane elastomers and as a chain extender in cast elastomer systems.', '["Polyurethane Elastomers","Cast Elastomers","Specialty Polymers"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Amber to Brown Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 18),
('nn-di-isopropylidene-isophoronediamine', 'On Request', 'N,N''''-Di Isopropylidene Isophoronediamine', 'Technical Grade', 'industrial', '30 MT/Month', 'Ketimine of isophoronediamine used as a moisture-activated hardener in one-component polyurethane coatings and sealants.', '["PU Coatings","Sealants","Moisture-cure Systems"]'::jsonb, '[{"label":"Purity","value":"≥ 95.0%"},{"label":"Appearance","value":"Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 19),
('para-anisic-alcohol', '105-13-5', 'Para Anisic Alcohol', 'Industrial Grade', 'industrial', '100 MT/Month', '4-Methoxybenzyl alcohol with characteristic anise-like fragrance. Used in perfumery, flavour compounds, and as a synthetic intermediate in pharmaceutical synthesis.', '["Perfumery","Flavour Chemicals","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Odour","value":"Anise-like"}]'::jsonb, 20),
('34-dimethyl-n-3-pentanyl-aniline', 'On Request', '3,4 Dimethyl-N-[3-Pentanyl] Aniline', 'Technical Grade', 'industrial', '30 MT/Month', 'Specialty N-alkylated xylidine derivative used as an intermediate in fine chemical and agrochemical synthesis.', '["Fine Chemicals","Agrochemical Intermediate","Specialty Synthesis"]'::jsonb, '[{"label":"Purity","value":"≥ 96.0%"},{"label":"Appearance","value":"Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 21),
('4-fluoro-n-isopropylaniline', 'On Request', '4-Fluoro-N-Isopropylaniline', 'Technical Grade', 'industrial', '30 MT/Month', 'N-alkylated fluoroaniline intermediate used in agrochemical and pharmaceutical synthesis.', '["Agrochemical","Pharma Intermediate","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 22),
('nn-disec-butyl-p-phenylene-amine', 'On Request', 'N,N-Disec-Butyl PPhenylene Amine', 'Technical Grade', 'industrial', '30 MT/Month', 'N,N-di-sec-butyl p-phenylenediamine antiozonant and antioxidant used in rubber compounding and polymer stabilisation applications.', '["Rubber Chemicals","Antioxidants","Polymer Stabiliser"]'::jsonb, '[{"label":"Purity","value":"≥ 95.0%"},{"label":"Appearance","value":"Dark Brown Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 23),
('3-chloro-p-toluidine', '7149-75-9', '3-Chloro-P-Toluidine', 'Industrial Grade', 'industrial', '100 MT/Month', '3-Chloro-4-methylaniline intermediate used in the synthesis of azo dyes, disperse dyes, and agrochemicals.', '["Azo Dyes","Disperse Dyes","Agrochemical"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Light Yellow to Amber Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":">100°C"}]'::jsonb, 24),
('para-fluoro-aniline', '371-40-4', 'Para Fluoro Aniline', 'Industrial Grade', 'industrial', '100 MT/Month', '4-Fluoroaniline intermediate for pharmaceuticals, agrochemicals, and specialty dyes.', '["Pharma Intermediate","Agrochemical","Specialty Dyes"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Boiling Point","value":"187-188°C"}]'::jsonb, 25),
('benzene-dodeylamino', 'On Request', 'Benzene Dodeylamino', 'Technical Grade', 'industrial', '50 MT/Month', 'N-dodecyl aniline derivative used as a surfactant intermediate, corrosion inhibitor, and in specialty lubricant additive formulations.', '["Surfactant Intermediate","Corrosion Inhibitor","Lubricant Additives"]'::jsonb, '[{"label":"Purity","value":"≥ 95.0%"},{"label":"Appearance","value":"Pale Yellow to Amber Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 26),
('para-phenylene-di-amine', '106-50-3', 'Para Phenylene Di Amine', 'Industrial Grade', 'industrial', '100 MT/Month', '1,4-Phenylenediamine used extensively in rubber antioxidants, hair dyes, aramid fibre production, and as a photographic developer chemical.', '["Rubber Antioxidants","Aramid Fibres","Hair Dye","Photography"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Dark Purple Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Melting Point","value":"140-142°C"}]'::jsonb, 27),
('n-alkyl-amino-cycohexyl-methane', 'On Request', 'N-Alkyl Amino Cycohexyl Methane', 'Technical Grade', 'industrial', '30 MT/Month', 'N-alkylated cyclohexylamino methane derivative used as a specialty chemical intermediate in the production of surfactants and corrosion inhibitors.', '["Surfactant Intermediate","Corrosion Inhibitor","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 95.0%"},{"label":"Appearance","value":"Colourless to Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 28),
('phenyl-ethyl-phenyl-acetate', '102-20-5', 'Phenyl Ethyl Phenyl Acetate', 'Industrial Grade', 'industrial', '50 MT/Month', '2-Phenylethyl phenylacetate, a fragrance ester with sweet, honey-like, rosy aroma. Used in high-value perfumery compositions and aroma chemical blends.', '["Perfumery","Aroma Chemicals","Fragrance Blending"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Odour","value":"Sweet, honey-rose"}]'::jsonb, 29),
('14-di-amino-cyclohexane', '3114-70-3', '1,4 Di Amino Cyclohexane', 'Technical Grade', 'industrial', '50 MT/Month', '1,4-Diaminocyclohexane used as a curing agent for epoxy resins, a building block for pharmaceutical synthesis, and as a polyurethane chain extender.', '["Epoxy Curing Agent","Pharma Intermediate","Polyurethane"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"White to Off-white Solid / Liquid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Melting Point","value":"68-72°C"}]'::jsonb, 30),
('phenyl-ethyl-acetate', '103-45-7', 'Phenyl Ethyl Acetate', 'Industrial Grade', 'industrial', '100 MT/Month', '2-Phenylethyl acetate with a characteristic rose, honey-like fragrance. Used in perfumery, personal care, and food flavour applications.', '["Perfumery","Food Flavouring","Personal Care"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Odour","value":"Rose, honey-like"}]'::jsonb, 31),
('di-phenyl-oxide', '101-84-8', 'Di Phenyl Oxide', 'Industrial Grade', 'industrial', '100 MT/Month', 'Diphenyl ether used as a heat transfer fluid component, fragrance fixative in soap, and as an intermediate in fine chemical and pharmaceutical synthesis.', '["Heat Transfer Fluid","Fragrance Fixative","Pharma Intermediate"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless Liquid / Solid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Melting Point","value":"26-28°C"}]'::jsonb, 32),
('3-amino-4-methoxy-acetanilide', 'On Request', '3-Amino 4 Methoxy Acetanilide', 'Technical Grade', 'industrial', '30 MT/Month', 'Acetanilide intermediate bearing amino and methoxy functional groups. Used in the synthesis of azo dyes, pharmaceuticals, and specialty organic compounds.', '["Azo Dyes","Pharma Intermediate","Specialty Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Light Brown to Grey Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 33),
('24-di-amino-anisole', '615-05-4', '2,4 Di Amino Anisole', 'Technical Grade', 'industrial', '50 MT/Month', '2,4-Diaminoanisole used as a dye intermediate and in the production of hair colourant formulations. Manufactured with rigorous purity controls.', '["Hair Dye Intermediate","Azo Dyes","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Brown to Dark Brown Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Melting Point","value":"68-72°C"}]'::jsonb, 34),
('25-di-methoxy-aniline', '102-56-7', '2,5 Di Methoxy Aniline', 'Industrial Grade', 'industrial', '100 MT/Month', '2,5-Dimethoxyaniline used in the synthesis of azo dyes, disperse dyes, and optical brighteners for textile and paper applications.', '["Azo Dyes","Optical Brighteners","Disperse Dyes"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Off-white to Light Beige Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Melting Point","value":"82-85°C"}]'::jsonb, 35),
('4-chloro-2-amino-phenol', '95-85-2', '4 Chloro 2 Amino Phenol', 'Technical Grade', 'industrial', '50 MT/Month', '4-Chloro-2-aminophenol used as an intermediate in the synthesis of pharmaceuticals, hair dyes, and specialty chemicals.', '["Pharma Intermediate","Hair Dye","Specialty Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Brown to Dark Brown Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Melting Point","value":"140-144°C"}]'::jsonb, 36),
('2-amino-4-methoxy-acetanilide', 'On Request', '2-Amino-4-Methoxy Acetanilide', 'Technical Grade', 'industrial', '30 MT/Month', 'Bifunctional acetanilide derivative used in the production of specialty azo dyes and as an intermediate in pharmaceutical synthesis.', '["Azo Dyes","Pharma Intermediate","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 97.0%"},{"label":"Appearance","value":"Off-white to Light Brown Solid"},{"label":"Packaging","value":"25 kg HDPE Drums"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 37),
('ortho-fluoro-aniline', '348-54-9', 'Ortho Fluoro Aniline', 'Industrial Grade', 'industrial', '100 MT/Month', '2-Fluoroaniline used as a pharmaceutical and agrochemical intermediate. The fluorine substituent enhances bioavailability in drug molecule design.', '["Pharma Intermediate","Agrochemical","Fine Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 99.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Boiling Point","value":"175-176°C"}]'::jsonb, 38),
('ortho-chloro-para-toluidine', '615-65-6', 'Ortho Chloro Para Toluidine', 'Industrial Grade', 'industrial', '100 MT/Month', '2-Chloro-4-methylaniline intermediate used in the synthesis of azo dyes, disperse dyes, and agrochemical compounds.', '["Azo Dyes","Disperse Dyes","Agrochemical"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Light Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Flash Point","value":">80°C"}]'::jsonb, 39),
('4-phenyl-2-butanone', '2550-26-7', '4-Phenyl-2-Butanone', 'Industrial Grade', 'industrial', '50 MT/Month', 'Benzyl methyl ketone used in fragrance compositions for its sweet, raspberry-like aroma and as a pharmaceutical synthesis intermediate.', '["Perfumery","Pharma Intermediate","Fragrance Chemicals"]'::jsonb, '[{"label":"Purity","value":"≥ 98.0%"},{"label":"Appearance","value":"Colourless to Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums"},{"label":"Odour","value":"Sweet, raspberry-like"}]'::jsonb, 40),
('meta-chloro-aniline-gr-a', '108-42-9', 'Meta Chloro Aniline (Gr. A)', 'Industrial Grade - Group A', 'industrial', '1000 MT/Month (Group A)', 'High-capacity Group A grade Meta Chloro Aniline for large-volume industrial requirements. GPCB-certified quality at increased production scale for bulk procurement.', '["Bulk Agrochemical","Large-scale Dye Synthesis","Industrial Pharma"]'::jsonb, '[{"label":"Purity","value":"≥ 99.5%"},{"label":"Appearance","value":"Pale Yellow Liquid"},{"label":"Packaging","value":"200 kg MS Drums (bulk available)"},{"label":"Flash Point","value":"97°C"}]'::jsonb, 41),
('custom-synthesis', 'On Request', 'Custom Synthesis', 'Bespoke', 'bespoke', 'R&D - 0.1 MT/Month', 'Proprietary intermediates and scale-up batches developed to your exact specification via our in-house R&D unit with 2L autoclave capability.', '["R&D Scale-up","Proprietary APIs","Pilot Batches"]'::jsonb, '[{"label":"MOQ","value":"Gram to Kilogram scale"},{"label":"Process","value":"Hydrogenation / Distillation"},{"label":"Documentation","value":"CoA, MSDS on request"}]'::jsonb, 42)
ON CONFLICT (id) DO UPDATE SET
  cas=EXCLUDED.cas, name=EXCLUDED.name, grade=EXCLUDED.grade,
  grade_type=EXCLUDED.grade_type, capacity=EXCLUDED.capacity,
  description=EXCLUDED.description, applications=EXCLUDED.applications,
  specifications=EXCLUDED.specifications, sort_order=EXCLUDED.sort_order,
  is_active=true, updated_at=NOW();

-- ═══════════════════════════════════════════════════════════════════════════
--  DONE. Verify with:
--    SELECT * FROM products ORDER BY sort_order;
--    SELECT * FROM enquiries ORDER BY created_at DESC;
--    SELECT * FROM purchase_orders ORDER BY created_at DESC;
-- ═══════════════════════════════════════════════════════════════════════════
