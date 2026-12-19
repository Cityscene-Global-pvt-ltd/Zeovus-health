import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { COUNTRY_GUIDES_SEED } from './seedDataCountries.js';

dotenv.config();

const prisma = new PrismaClient();
const BASE_URL = 'https://zeovushealth.com';

async function main() {
  console.log('Seeding Zeovus Health MySQL database...');

  // 1. Default Super Admin
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@zeovushealth.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ZeovusAdmin@2026';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: 'Zeovus Export Administrator', role: 'SUPER_ADMIN', isActive: true },
    create: {
      name: 'Zeovus Export Administrator',
      email: adminEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  // 2. Site Settings
  const settingsData = [
    { key: 'company_name', value: 'Zeovus Health', group: 'organization' },
    { key: 'parent_organization_name', value: 'Zeovus Group', group: 'organization' },
    { key: 'parent_organization_url', value: 'https://www.zeovus.com/businesses', group: 'organization' },
    { key: 'contact_email', value: 'info@zeovushealth.com', group: 'general' },
    { key: 'contact_phone', value: '+91 9721062811', group: 'general' },
    { key: 'logo_url', value: '/assets/zeovus-health-logo.png', group: 'general' },
    { key: 'home_hero_video_url', value: '/assets/editorial/zeovus-manufacturing.mp4', group: 'media' },
    { key: 'home_hero_video_secondary_url', value: '/assets/editorial/zeovus-manufacturing.mp4#t=10', group: 'media' },
    { key: 'capabilities_hero_video_url', value: '/assets/editorial/zeovus-manufacturing.mp4', group: 'media' },
    {
      key: 'group_brands_json',
      value: JSON.stringify([
        { name: 'Zeovus Group', url: 'https://www.zeovus.com/businesses' },
        { name: 'Zeovus Life', url: 'https://www.zeovuslife.com' },
        { name: 'Zeovus Food', url: 'https://www.zeovusfood.com' },
        { name: 'Zeovus Herbs', url: 'https://www.zeovusherbs.com' },
        { name: 'Zeovus Vet', url: 'https://www.zeovusvet.com' },
      ]),
      group: 'organization',
    },
    { key: 'experience_years', value: '20+', group: 'general' },
    { key: 'product_count_display', value: '60+', group: 'general' },
    { key: 'markets_count_display', value: '20', group: 'general' },
    { key: 'origin_country', value: 'India', group: 'general' },
    {
      key: 'footer_tagline',
      value: 'Finished pharmaceutical formulations exported from India for distributors, healthcare institutions and public-sector tenders worldwide.',
      group: 'general',
    },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, group: s.group },
      create: s,
    });
  }

  // 3. Quality Authorities (4 retained authorities + official logoUrl PNG assets)
  const authorities = [
    {
      name: 'WHO-GMP',
      fullTitle: 'World Health Organization Good Manufacturing Practice',
      description: 'Facility and batch compliance aligned to WHO international pharmaceutical quality guidelines.',
      logoUrl: '/assets/authorities/who-gmp.png',
      sortOrder: 1,
    },
    {
      name: 'EU-GMP',
      fullTitle: 'European Union Good Manufacturing Practice',
      description: 'Quality management systems supporting regulated market dossier and inspection expectations.',
      logoUrl: '/assets/authorities/eu-gmp.png',
      sortOrder: 2,
    },
    {
      name: 'India CDSCO',
      fullTitle: 'Central Drugs Standard Control Organisation',
      description: 'Licensed manufacturing, Certificate of Pharmaceutical Product (CoPP), and export compliance from India.',
      logoUrl: '/assets/authorities/india-cdsco.png',
      sortOrder: 3,
    },
    {
      name: 'ISO 9001',
      fullTitle: 'ISO 9001 Quality Management System',
      description: 'Audited quality management processes covering batch documentation, release, and export dispatch.',
      logoUrl: '/assets/authorities/iso-9001.png',
      sortOrder: 4,
    },
  ];

  await prisma.qualityAuthority.deleteMany({
    where: {
      name: {
        in: ['U.S. FDA', 'UK MHRA', 'Australia TGA', 'GDP'],
      },
    },
  });

  for (const auth of authorities) {
    await prisma.qualityAuthority.upsert({
      where: { name: auth.name },
      update: auth,
      create: auth,
    });
  }

  // 4. Pages & Sections (Exact manuscript copy)
  const pagesSeed = [
    {
      slug: 'home',
      path: '/',
      navLabel: 'Home',
      navOrder: 1,
      eyebrow: 'MAIN NAVIGATION / HOME',
      h1: 'Zeovus Health is a leading exporter of finished pharmaceutical formulations from India',
      lead: 'We supply finished medicines to pharmaceutical distributors, healthcare institutions and public-sector buyers worldwide. Our portfolio ranges from tablets, capsules and softgels to sterile injectables, dry injectables and respules. Zeovus Health is part of the Zeovus Group, with a leadership team that brings 20+ years of experience across global markets.',
      metaTitle: 'Leading Pharmaceutical Exporter in India | Zeovus Health',
      metaDescription: 'Zeovus Health exports finished medicines from India, including tablets, capsules, softgels, injectables and respules, for distributors and institutional tenders.',
      canonicalUrl: `${BASE_URL}/`,
      schemaType: 'WebPage',
      sections: [
        {
          sectionKey: 'hero_actions',
          sortOrder: 1,
          eyebrow: 'Finished Formulations Export',
          heading: 'Zeovus Health is a leading exporter of finished pharmaceutical formulations from India',
          body: 'We supply finished medicines to pharmaceutical distributors, healthcare institutions and public-sector buyers worldwide. Our portfolio ranges from tablets, capsules and softgels to sterile injectables, dry injectables and respules. Zeovus Health is part of the Zeovus Group, with a leadership team that brings 20+ years of experience across global markets.',
          ctaText: 'Explore our medicines',
          ctaUrl: '/products/',
          secondaryCtaText: 'Request an export quotation',
          secondaryCtaUrl: '/contact/',
          imageUrl: '/assets/editorial/hero-export-operations.jpg',
          itemsJson: JSON.stringify([
            { stat: '20+', label: 'Years of global pharmaceutical leadership experience' },
            { stat: '60+', label: 'Finished formulations across core therapeutic areas' },
            { stat: '20', label: 'Dedicated country supply & regulatory market guides' },
          ]),
        },
        {
          sectionKey: 'therapeutic_areas',
          sortOrder: 2,
          eyebrow: 'Portfolio Scope',
          heading: 'Medicines across therapeutic areas',
          body: 'Our range includes antihistamines, antidiabetics, cardiovascular medicines, anti-infectives and respiratory treatments. Explore the portfolio by therapeutic area to find the class of medicine you need.',
          ctaText: 'Browse therapeutic areas',
          ctaUrl: '/products/',
          imageUrl: '/assets/editorial/lab-assurance.jpg',
        },
        {
          sectionKey: 'supply_flexibility',
          sortOrder: 3,
          eyebrow: 'Order & Tender Execution',
          heading: 'Small orders, repeat supply and large tenders',
          body: 'A distributor launching a new strength may need a modest first order. A hospital tender may need several deliveries of the same medicine over the year. We agree the pack, quantity and delivery schedule for each order.',
          ctaText: 'Explore our supply capabilities',
          ctaUrl: '/capabilities/',
          imageUrl: '/assets/editorial/export-logistics.jpg',
        },
        {
          sectionKey: 'quality_standards',
          sortOrder: 4,
          eyebrow: 'Compliance & Documentation',
          heading: 'Quality standards and regulatory authorities',
          body: 'Every finished formulation consignment is backed by batch-level quality documentation and regulatory filings matched to the destination market.',
          imageUrl: '/assets/editorial/quality-control.jpg',
        },
        {
          sectionKey: 'news_heading',
          sortOrder: 5,
          eyebrow: 'Updates',
          heading: 'News',
          body: 'Recent regulatory dossier updates, market supply milestones, and export announcements from Zeovus Health.',
          ctaText: 'View all updates',
          ctaUrl: '/news/',
        },
      ],
    },
    {
      slug: 'about',
      path: '/about/',
      navLabel: 'About Us',
      navOrder: 2,
      eyebrow: 'MAIN NAVIGATION / ABOUT US',
      h1: 'Pharmaceutical exports are our business',
      lead: 'Zeovus Health is the finished pharmaceuticals export business of the Zeovus Group. Based in India, we supply medicines to international distributors, pharmaceutical companies and institutional buyers. Our leadership brings 20+ years of experience across global markets.',
      metaTitle: 'About Our Pharmaceutical Export Business | Zeovus Health',
      metaDescription: 'Meet Zeovus Health, the Indian finished medicines exporter within the Zeovus Group, led by a team with 20+ years of experience across global markets.',
      canonicalUrl: `${BASE_URL}/about/`,
      schemaType: 'AboutPage',
      sections: [
        {
          sectionKey: 'portfolio_focus',
          sortOrder: 1,
          eyebrow: 'Product Breadth',
          heading: 'A portfolio for pharmacies and hospitals',
          body: 'Our range includes oral medicines for everyday prescribing, ophthalmic and nasal drops, respiratory treatments and parenteral products for institutional orders. Buyers can select by therapeutic area, then narrow the requirement to a strength, dosage form and pack.',
          imageUrl: '/assets/editorial/commercial-packaging.jpg',
        },
        {
          sectionKey: 'supply_fit',
          sortOrder: 2,
          eyebrow: 'Commercial Discipline',
          heading: 'Supply that fits the order',
          body: 'For a distributor adding a new medicine, we confirm the opening quantity and price for the chosen pack. For a tender covering several medicines, we quote line by line and plan deliveries around the quantities due. The agreed presentation, shelf life and delivery terms carry through to shipment.',
          imageUrl: '/assets/editorial/distributor-partnership.jpg',
        },
        {
          sectionKey: 'zeovus_group',
          sortOrder: 3,
          eyebrow: 'Corporate Parent',
          heading: 'Part of the Zeovus Group',
          body: 'Zeovus brings together businesses in health, food, wellness and life sciences. Zeovus Health focuses on the international supply of finished medicines.',
          ctaText: 'Visit the Zeovus Group',
          ctaUrl: 'https://www.zeovus.com/businesses',
          imageUrl: '/assets/editorial/leadership-team.jpg',
        },
        {
          sectionKey: 'global_outlook',
          sortOrder: 4,
          eyebrow: 'Regional Directory',
          heading: 'Our Global Outlook',
          subheading: 'Explore finished medicines, commercial packs and registration requirements by country.',
          body: 'Select a market below to review commercial pack structures, quotation units, and local regulatory considerations for finished formulations exported from India.',
        },
      ],
    },
    {
      slug: 'capabilities',
      path: '/capabilities/',
      navLabel: 'Capabilities',
      navOrder: 3,
      eyebrow: 'MAIN NAVIGATION / CAPABILITIES',
      h1: 'Finished formulation exports',
      lead: 'Zeovus Health supplies finished medicines by strength, dosage form and commercial pack.',
      metaTitle: 'Finished Formulation Export & Tender Supply | Zeovus Health',
      metaDescription: 'Explore dosage forms exported by Zeovus Health, from oral medicines to parenterals and respules. Discuss small MOQ orders, repeat supply and large tenders.',
      canonicalUrl: `${BASE_URL}/capabilities/`,
      schemaType: 'WebPage',
      sections: [
        {
          sectionKey: 'dosage_forms',
          sortOrder: 1,
          eyebrow: 'Formulation Capabilities',
          heading: 'Dosage forms we export',
          body: 'From retail blister packs and bottles to hospital vials and unit-dose respules, each quotation specifies the exact unit, secondary carton, and storage condition.',
          imageUrl: '/assets/editorial/facility-manufacturing.jpg',
        },
        {
          sectionKey: 'moq_to_tenders',
          sortOrder: 2,
          eyebrow: 'Supply Scheduling',
          heading: 'From a small MOQ to scheduled deliveries',
          body: 'We manage small minimum order quantities (MOQs) for launches, repeat orders for distributors and large institutional tenders. For a phased order, we agree the pack count, remaining shelf life and date for each delivery.',
          imageUrl: '/assets/editorial/export-logistics.jpg',
        },
        {
          sectionKey: 'quality_documents',
          sortOrder: 3,
          eyebrow: 'Regulatory & Quality Files',
          heading: 'Quality assurance and documents supplied with an order',
          body: 'Our finished formulations come from facilities that meet the applicable GMP requirements. The following records are available for the product, site and destination as applicable.',
          ctaText: 'Discuss a supply requirement',
          ctaUrl: '/contact/',
          imageUrl: '/assets/editorial/quality-control.jpg',
          itemsJson: JSON.stringify([
            'Batch Certificate of Analysis (CoA)',
            'Finished-product specifications and test methods',
            'GMP records, manufacturing licences and product permissions',
            'Certificate of a Pharmaceutical Product (CPP or CoPP)',
            'Product dossier in CTD, eCTD or the national format',
            'Stability and shelf-life data for the commercial pack',
            'Manufacturing and quality records, including applicable validation evidence',
            'Country-specific registration documents and approved labelling',
          ]),
        },
      ],
    },
    {
      slug: 'products',
      path: '/products/',
      navLabel: 'Products',
      navOrder: 4,
      eyebrow: 'MAIN NAVIGATION / PRODUCTS',
      h1: 'Pharmaceutical products by therapeutic area',
      lead: 'Explore our finished pharmaceutical formulations by the condition they address or the class they belong to. Each enquiry can be quoted for the strength, dosage form and pack required in your market.',
      metaTitle: 'Pharmaceutical Products by Therapeutic Area | Zeovus Health',
      metaDescription: 'Browse antihistamines, antidiabetics and other finished medicines by therapeutic area. Explore tablets, capsules, softgels, injectables, dry injectables and respules.',
      canonicalUrl: `${BASE_URL}/products/`,
      schemaType: 'CollectionPage',
      sections: [
        {
          sectionKey: 'therapeutic_areas_intro',
          sortOrder: 1,
          eyebrow: '60+ Finished Formulations',
          heading: 'Explore therapeutic areas',
          body: 'Select a therapeutic area below to inspect medicine classes and representative finished formulations available for export quotations.',
          imageUrl: '/assets/editorial/clinical-specialists.jpg',
        },
        {
          sectionKey: 'dosage_forms_intro',
          sortOrder: 2,
          eyebrow: 'Commercial Presentations',
          heading: 'Browse available dosage forms',
          body: 'Every product enquiry can be specified by dosage form, strength, release profile, and commercial carton configuration.',
          ctaText: 'Request product availability and pricing',
          ctaUrl: '/contact/',
        },
      ],
    },
    {
      slug: 'contact',
      path: '/contact/',
      navLabel: 'Contact Us',
      navOrder: 5,
      eyebrow: 'MAIN NAVIGATION / CONTACT US',
      h1: 'Contact our pharmaceutical export team',
      lead: 'For finished medicine prices, product availability or a tender quotation, contact Zeovus Health. A product list or tender schedule is welcome.',
      metaTitle: 'Pharmaceutical Export Enquiries & FAQs | Zeovus Health',
      metaDescription: 'Request pharmaceutical prices and tender quotations from Zeovus Health. Find answers on small orders, dosage forms, lead times and international supply.',
      canonicalUrl: `${BASE_URL}/contact/`,
      schemaType: 'ContactPage',
      sections: [
        {
          sectionKey: 'enquiry_form_intro',
          sortOrder: 1,
          eyebrow: 'Export Desk',
          heading: 'Send an export enquiry',
          subheading: 'Optional attachment. Add a product list or tender schedule.',
          body: 'Include the generic name, strength, dosage form, pack size, quantity, and destination country so our export team can prepare an accurate quotation.',
          ctaText: 'Send enquiry',
          ctaUrl: '#enquiry-form',
          imageUrl: '/assets/editorial/distributor-partnership.jpg',
        },
        {
          sectionKey: 'faq_heading',
          sortOrder: 2,
          eyebrow: 'Buyer Guidance',
          heading: 'Frequently asked questions',
          body: 'Practical answers on minimum order quantities, tender staging, quotation specifications, lead times, and accompanying quality documentation.',
        },
      ],
    },
  ];

  for (const p of pagesSeed) {
    const pageRecord = await prisma.page.upsert({
      where: { slug: p.slug },
      update: {
        path: p.path,
        navLabel: p.navLabel,
        navOrder: p.navOrder,
        eyebrow: p.eyebrow,
        h1: p.h1,
        lead: p.lead,
        metaTitle: p.metaTitle,
        metaDescription: p.metaDescription,
        canonicalUrl: p.canonicalUrl,
        schemaType: p.schemaType,
        isActive: true,
      },
      create: {
        slug: p.slug,
        path: p.path,
        navLabel: p.navLabel,
        navOrder: p.navOrder,
        eyebrow: p.eyebrow,
        h1: p.h1,
        lead: p.lead,
        metaTitle: p.metaTitle,
        metaDescription: p.metaDescription,
        canonicalUrl: p.canonicalUrl,
        schemaType: p.schemaType,
        isActive: true,
      },
    });

    for (const sec of p.sections) {
      await prisma.pageSection.upsert({
        where: {
          pageId_sectionKey: {
            pageId: pageRecord.id,
            sectionKey: sec.sectionKey,
          },
        },
        update: {
          sortOrder: sec.sortOrder,
          eyebrow: sec.eyebrow || null,
          heading: sec.heading,
          subheading: sec.subheading || null,
          body: sec.body || null,
          ctaText: sec.ctaText || null,
          ctaUrl: sec.ctaUrl || null,
          secondaryCtaText: sec.secondaryCtaText || null,
          secondaryCtaUrl: sec.secondaryCtaUrl || null,
          imageUrl: sec.imageUrl || null,
          itemsJson: sec.itemsJson || null,
          isActive: true,
        },
        create: {
          pageId: pageRecord.id,
          sectionKey: sec.sectionKey,
          sortOrder: sec.sortOrder,
          eyebrow: sec.eyebrow || null,
          heading: sec.heading,
          subheading: sec.subheading || null,
          body: sec.body || null,
          ctaText: sec.ctaText || null,
          ctaUrl: sec.ctaUrl || null,
          secondaryCtaText: sec.secondaryCtaText || null,
          secondaryCtaUrl: sec.secondaryCtaUrl || null,
          imageUrl: sec.imageUrl || null,
          itemsJson: sec.itemsJson || null,
          isActive: true,
        },
      });
    }
  }

  // 5. Therapeutic Areas (10 core areas + 8 additional client-requested specialty categories)
  const areasSeed = [
    { slug: 'allergy-and-antihistamines', name: 'Allergy and antihistamines', medicineClasses: 'Antihistamines and other anti-allergic medicines', sortOrder: 1 },
    { slug: 'diabetes-and-metabolic-health', name: 'Diabetes and metabolic health', medicineClasses: 'Antidiabetics, including oral glucose-lowering medicines', sortOrder: 2 },
    { slug: 'cardiovascular-care', name: 'Cardiovascular care', medicineClasses: 'Antihypertensives and lipid-lowering medicines', sortOrder: 3 },
    { slug: 'anti-infectives', name: 'Anti-infectives', medicineClasses: 'Antibacterials, antifungals and antivirals', sortOrder: 4 },
    { slug: 'respiratory-care', name: 'Respiratory care', medicineClasses: 'Bronchodilators, mucolytics and respiratory anti-inflammatory medicines', sortOrder: 5 },
    { slug: 'gastroenterology', name: 'Gastroenterology', medicineClasses: 'Acid-suppressing medicines, antiemetics and antispasmodics', sortOrder: 6 },
    { slug: 'pain-and-inflammation', name: 'Pain and inflammation', medicineClasses: 'Analgesics and non-steroidal anti-inflammatory drugs (NSAIDs)', sortOrder: 7 },
    { slug: 'dermatology', name: 'Dermatology', medicineClasses: 'Topical anti-inflammatory medicines and other skin treatments', sortOrder: 8 },
    { slug: 'womens-health', name: 'Women’s health', medicineClasses: 'Gynaecological and hormonal medicines', sortOrder: 9 },
    { slug: 'eye-care', name: 'Eye care', medicineClasses: 'Ophthalmic lubricants and other eye medicines', sortOrder: 10 },
    { slug: 'nutrition-and-antioxidants', name: 'Nutrition and antioxidants', medicineClasses: 'Multivitamins, mineral supplements and antioxidant formulations', sortOrder: 11 },
    { slug: 'haematology', name: 'Haematology', medicineClasses: 'Anti-anaemic, haematinic and coagulation support formulations', sortOrder: 12 },
    { slug: 'neurology', name: 'Neurology', medicineClasses: 'Antiepileptics, neuroprotective and central nervous system medicines', sortOrder: 13 },
    { slug: 'oncology', name: 'Oncology', medicineClasses: 'Supportive cancer care and targeted hospital formulations', sortOrder: 14 },
    { slug: 'immunology-and-transplantation', name: 'Immunology and transplantation', medicineClasses: 'Immunosuppressive and immunomodulatory medicines', sortOrder: 15 },
    { slug: 'nephrology', name: 'Nephrology', medicineClasses: 'Renal care, phosphate binders and electrolyte formulations', sortOrder: 16 },
    { slug: 'anaesthesia-and-critical-care', name: 'Anaesthesia and critical care', medicineClasses: 'Surgical anaesthetics, vasopressors and ICU sterile injectables', sortOrder: 17 },
    { slug: 'endocrinology', name: 'Endocrinology', medicineClasses: 'Thyroid, corticosteroid and hormonal regulation medicines', sortOrder: 18 },
  ];

  const areaBySlug = {};
  for (const a of areasSeed) {
    const rec = await prisma.therapeuticArea.upsert({
      where: { slug: a.slug },
      update: { name: a.name, medicineClasses: a.medicineClasses, sortOrder: a.sortOrder, isActive: true },
      create: { ...a, isActive: true },
    });
    areaBySlug[a.slug] = rec.id;
  }

  // 6. Dosage Forms (13 forms across 3 categories, including Nasal spray)
  const dosageFormsSeed = [
    { category: 'Oral dosage forms', name: 'Tablets', sortOrder: 1 },
    { category: 'Oral dosage forms', name: 'Capsules', sortOrder: 2 },
    { category: 'Oral dosage forms', name: 'Softgels', sortOrder: 3 },
    { category: 'Oral dosage forms', name: 'Syrups', sortOrder: 4 },
    { category: 'Oral dosage forms', name: 'Powders', sortOrder: 5 },
    { category: 'Oral dosage forms', name: 'Sachets', sortOrder: 6 },
    { category: 'Topical and respiratory', name: 'Ointments', sortOrder: 7 },
    { category: 'Topical and respiratory', name: 'Eye drops', sortOrder: 8 },
    { category: 'Topical and respiratory', name: 'Nasal drops', sortOrder: 9 },
    { category: 'Topical and respiratory', name: 'Nasal spray', sortOrder: 10 },
    { category: 'Topical and respiratory', name: 'Respules (unit-dose nebuliser formulations)', sortOrder: 11 },
    { category: 'Parenterals', name: 'Injectables (liquid)', sortOrder: 12 },
    { category: 'Parenterals', name: 'Dry injectables (powders for injection)', sortOrder: 13 },
  ];

  for (const df of dosageFormsSeed) {
    const existingDf = await prisma.dosageForm.findFirst({ where: { name: df.name } });
    if (existingDf) {
      await prisma.dosageForm.update({
        where: { id: existingDf.id },
        data: { category: df.category, sortOrder: df.sortOrder, isActive: true },
      });
    } else {
      await prisma.dosageForm.create({ data: { ...df, isActive: true } });
    }
  }

  // 7. Representative Products (Editable in Admin Panel; represents the 60+ formulations portfolio)
  const productsSeed = [
    { slug: 'cetirizine-10mg-tablets', genericName: 'Cetirizine Hydrochloride', strength: '10 mg', dosageForm: 'Tablets', packSize: '10 x 10 Blister Carton', releaseType: 'Immediate-release', area: 'allergy-and-antihistamines', registrationNotes: 'CTD dossier & CoPP available', isFeatured: true, sortOrder: 1 },
    { slug: 'fexofenadine-120mg-tablets', genericName: 'Fexofenadine Hydrochloride', strength: '120 mg', dosageForm: 'Tablets', packSize: '3 x 10 Blister Carton', releaseType: 'Film-coated', area: 'allergy-and-antihistamines', registrationNotes: 'CTD dossier & stability data', isFeatured: false, sortOrder: 2 },
    { slug: 'levocetirizine-5mg-5ml-syrup', genericName: 'Levocetirizine Dihydrochloride', strength: '2.5 mg / 5 mL', dosageForm: 'Syrups', packSize: '60 mL Bottle in Mono-carton', releaseType: 'Oral solution', area: 'allergy-and-antihistamines', registrationNotes: 'Measuring cup included', isFeatured: false, sortOrder: 3 },
    { slug: 'metformin-500mg-sr-tablets', genericName: 'Metformin Hydrochloride', strength: '500 mg', dosageForm: 'Tablets', packSize: '10 x 10 Alu-PVC Blister', releaseType: 'Prolonged-release', area: 'diabetes-and-metabolic-health', registrationNotes: 'Release-specific bioequivalence data available', isFeatured: true, sortOrder: 4 },
    { slug: 'metformin-1000mg-ir-tablets', genericName: 'Metformin Hydrochloride', strength: '1000 mg', dosageForm: 'Tablets', packSize: '3 x 10 Blister Carton', releaseType: 'Immediate-release', area: 'diabetes-and-metabolic-health', registrationNotes: 'Quoted separately by strength', isFeatured: false, sortOrder: 5 },
    { slug: 'glimepiride-2mg-tablets', genericName: 'Glimepiride', strength: '2 mg', dosageForm: 'Tablets', packSize: '3 x 10 Blister Carton', releaseType: 'Immediate-release', area: 'diabetes-and-metabolic-health', registrationNotes: 'Stability Zone IVb', isFeatured: false, sortOrder: 6 },
    { slug: 'amlodipine-5mg-tablets', genericName: 'Amlodipine Besilate', strength: '5 mg', dosageForm: 'Tablets', packSize: '10 x 10 Blister / 100s Tender Pack', releaseType: 'Immediate-release', area: 'cardiovascular-care', registrationNotes: 'Suitable for retail & tender lines', isFeatured: true, sortOrder: 7 },
    { slug: 'losartan-50mg-tablets', genericName: 'Losartan Potassium', strength: '50 mg', dosageForm: 'Tablets', packSize: '3 x 10 Alu-Alu Blister', releaseType: 'Film-coated', area: 'cardiovascular-care', registrationNotes: 'CoA & CoPP ready', isFeatured: false, sortOrder: 8 },
    { slug: 'atorvastatin-20mg-tablets', genericName: 'Atorvastatin Calcium', strength: '20 mg', dosageForm: 'Tablets', packSize: '3 x 10 Alu-Alu Blister', releaseType: 'Film-coated', area: 'cardiovascular-care', registrationNotes: 'Zone IVb stability available', isFeatured: true, sortOrder: 9 },
    { slug: 'ceftriaxone-1g-dry-injectable', genericName: 'Ceftriaxone Sodium', strength: '1 g / vial', dosageForm: 'Dry injectables (powders for injection)', packSize: '1 Vial + 10 mL WFI / 10 Vials Carton', releaseType: 'Sterile powder for injection', area: 'anti-infectives', registrationNotes: 'Quoted with or without diluent', isFeatured: true, sortOrder: 10 },
    { slug: 'amoxicillin-clavulanate-625mg-tablets', genericName: 'Amoxicillin + Clavulanic Acid', strength: '500 mg + 125 mg', dosageForm: 'Tablets', packSize: '2 x 7 Alu-Alu Strip', releaseType: 'Film-coated', area: 'anti-infectives', registrationNotes: 'Moisture-barrier alu-alu pack', isFeatured: false, sortOrder: 11 },
    { slug: 'azithromycin-500mg-tablets', genericName: 'Azithromycin', strength: '500 mg', dosageForm: 'Tablets', packSize: '1 x 3 / 10 x 3 Blister Carton', releaseType: 'Film-coated', area: 'anti-infectives', registrationNotes: 'CTD dossier available', isFeatured: false, sortOrder: 12 },
    { slug: 'budesonide-0-5mg-respules', genericName: 'Budesonide Nebuliser Suspension', strength: '0.5 mg / 2 mL', dosageForm: 'Respules (unit-dose nebuliser formulations)', packSize: '4 x 5 LDPE Respules in Foil Pouch', releaseType: 'Unit-dose nebuliser suspension', area: 'respiratory-care', registrationNotes: 'Sterile BFS unit-dose pack', isFeatured: true, sortOrder: 13 },
    { slug: 'salbutamol-2-5mg-respules', genericName: 'Salbutamol Sulphate', strength: '2.5 mg / 2.5 mL', dosageForm: 'Respules (unit-dose nebuliser formulations)', packSize: '4 x 5 Unit-Dose Respules', releaseType: 'Nebuliser solution', area: 'respiratory-care', registrationNotes: 'Hospital & distributor pack', isFeatured: false, sortOrder: 14 },
    { slug: 'omeprazole-20mg-capsules', genericName: 'Omeprazole', strength: '20 mg', dosageForm: 'Capsules', packSize: '10 x 10 Alu-Alu Strip', releaseType: 'Gastro-resistant', area: 'gastroenterology', registrationNotes: 'Enteric-coated pellets', isFeatured: true, sortOrder: 15 },
    { slug: 'ondansetron-4mg-2ml-injectable', genericName: 'Ondansetron Hydrochloride', strength: '4 mg / 2 mL', dosageForm: 'Injectables (liquid)', packSize: '5 x 2 mL Glass Ampoules', releaseType: 'Sterile solution for injection', area: 'gastroenterology', registrationNotes: 'Hospital parenteral presentation', isFeatured: false, sortOrder: 16 },
    { slug: 'diclofenac-75mg-3ml-injectable', genericName: 'Diclofenac Sodium', strength: '75 mg / 3 mL', dosageForm: 'Injectables (liquid)', packSize: '5 x 3 mL Ampoules', releaseType: 'Sterile IM/IV solution', area: 'pain-and-inflammation', registrationNotes: 'Tender & hospital pack', isFeatured: false, sortOrder: 17 },
    { slug: 'ibuprofen-400mg-softgels', genericName: 'Ibuprofen', strength: '400 mg', dosageForm: 'Softgels', packSize: '3 x 10 Blister Carton', releaseType: 'Liquid-filled softgel', area: 'pain-and-inflammation', registrationNotes: 'Commercial pharmacy presentation', isFeatured: false, sortOrder: 18 },
    { slug: 'mometasone-0-1-ointment', genericName: 'Mometasone Furoate', strength: '0.1% w/w', dosageForm: 'Ointments', packSize: '15 g Laminated Tube in Carton', releaseType: 'Topical ointment', area: 'dermatology', registrationNotes: 'Container-closure stability available', isFeatured: false, sortOrder: 19 },
    { slug: 'progesterone-200mg-softgels', genericName: 'Micronised Progesterone', strength: '200 mg', dosageForm: 'Softgels', packSize: '1 x 10 / 3 x 10 Blister Carton', releaseType: 'Oral/vaginal soft capsule', area: 'womens-health', registrationNotes: 'Custom Spanish/French/English artwork', isFeatured: false, sortOrder: 20 },
    { slug: 'carboxymethylcellulose-0-5-eyedrops', genericName: 'Carboxymethylcellulose Sodium', strength: '0.5% w/v', dosageForm: 'Eye drops', packSize: '10 mL Sterile Dropper Bottle', releaseType: 'Ophthalmic lubricant', area: 'eye-care', registrationNotes: 'Sterile ophthalmic fill', isFeatured: true, sortOrder: 21 },
  ];

  for (const prod of productsSeed) {
    const therapeuticAreaId = areaBySlug[prod.area];
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        genericName: prod.genericName,
        strength: prod.strength,
        dosageForm: prod.dosageForm,
        packSize: prod.packSize,
        releaseType: prod.releaseType,
        therapeuticAreaId,
        registrationNotes: prod.registrationNotes,
        isFeatured: prod.isFeatured,
        sortOrder: prod.sortOrder,
        isActive: true,
      },
      create: {
        slug: prod.slug,
        genericName: prod.genericName,
        strength: prod.strength,
        dosageForm: prod.dosageForm,
        packSize: prod.packSize,
        releaseType: prod.releaseType,
        therapeuticAreaId,
        registrationNotes: prod.registrationNotes,
        isFeatured: prod.isFeatured,
        sortOrder: prod.sortOrder,
        isActive: true,
      },
    });
  }

  // 8. 20 Country Guides (exact manuscript URLs, copy, flags, regulatory links)
  for (const c of COUNTRY_GUIDES_SEED) {
    await prisma.countryGuide.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        region: c.region,
        regionOrder: c.regionOrder,
        sortOrder: c.sortOrder,
        flagImage: c.flagImage,
        eyebrow: c.eyebrow,
        h1: c.h1,
        intro: c.intro,
        supplyHeading: c.supplyHeading,
        supplyBody: c.supplyBody,
        regulatoryHeading: c.regulatoryHeading,
        regulatoryBody: c.regulatoryBody,
        ctaText: c.ctaText,
        ctaUrl: c.ctaUrl,
        referencesJson: JSON.stringify(c.references),
        canonicalUrl: c.canonicalUrl,
        metaTitle: c.metaTitle,
        metaDescription: c.metaDescription,
        isActive: true,
      },
      create: {
        slug: c.slug,
        name: c.name,
        region: c.region,
        regionOrder: c.regionOrder,
        sortOrder: c.sortOrder,
        flagImage: c.flagImage,
        eyebrow: c.eyebrow,
        h1: c.h1,
        intro: c.intro,
        supplyHeading: c.supplyHeading,
        supplyBody: c.supplyBody,
        regulatoryHeading: c.regulatoryHeading,
        regulatoryBody: c.regulatoryBody,
        ctaText: c.ctaText,
        ctaUrl: c.ctaUrl,
        referencesJson: JSON.stringify(c.references),
        canonicalUrl: c.canonicalUrl,
        metaTitle: c.metaTitle,
        metaDescription: c.metaDescription,
        isActive: true,
      },
    });
  }

  // 9. 6 FAQs from Contact page verbatim
  const faqsSeed = [
    {
      question: 'What medicines does Zeovus Health export?',
      answer: 'We export finished medicines from India across allergy, diabetes, cardiovascular care, anti-infectives, respiratory care and other therapeutic areas. Dosage forms include tablets, capsules, softgels, syrups, drops, ointments, powders, sachets, respules and parenterals, including liquid and dry injectables.',
      sortOrder: 1,
    },
    {
      question: 'Can I place a small first order?',
      answer: 'Yes. The minimum order quantity depends on the medicine, strength and pack. We confirm the feasible opening quantity in the quotation.',
      sortOrder: 2,
    },
    {
      question: 'Can you supply repeat orders or a large tender?',
      answer: 'Yes. We quote by product and pack, and can agree staged deliveries with the quantity and remaining shelf life specified for each instalment.',
      sortOrder: 3,
    },
    {
      question: 'What should I include for an export quotation?',
      answer: 'Give us the generic name, strength, dosage form, pack size, quantity and country of sale. For a tender, include the submission deadline and required delivery dates.',
      sortOrder: 4,
    },
    {
      question: 'How long will my order take?',
      answer: 'We confirm the lead time for the chosen product, pack and quantity in our quotation. Where delivery is phased, we agree a date for each shipment.',
      sortOrder: 5,
    },
    {
      question: 'Which quality documents can accompany a supply order?',
      answer: 'Depending on the medicine and destination, we can provide a batch CoA, product specifications, GMP evidence, a CoPP and relevant stability or registration records.',
      sortOrder: 6,
    },
  ];

  const existingFaqCount = await prisma.faqItem.count();
  if (existingFaqCount === 0) {
    await prisma.faqItem.createMany({
      data: faqsSeed.map((f) => ({ ...f, isActive: true })),
    });
  }

  // 10. Sample News Articles (editable & manageable via Admin Panel)
  const newsSeed = [
    {
      slug: 'country-supply-guides-published-across-twenty-markets',
      title: 'Zeovus Health publishes 20 country pharmaceutical supply guides',
      category: 'Market Access',
      excerpt: 'New regional guides outline commercial pack structures, quotation units, and national regulatory registration pathways across Africa, CIS, Asia, and Latin America.',
      body: 'Zeovus Health has published dedicated market supply guides covering twenty export destinations across Africa, CIS, Asia, and Latin America. Each guide explains how finished medicines are quoted by strength, dosage form, and commercial pack alongside official registration references from local regulatory authorities.',
      imageUrl: '/assets/editorial/export-logistics.jpg',
      publishedAt: new Date('2026-11-28T09:00:00Z'),
      isPublished: true,
    },
    {
      slug: 'phased-tender-deliveries-and-shelf-life-scheduling',
      title: 'Structured delivery scheduling for multi-instalment hospital tenders',
      category: 'Supply Operations',
      excerpt: 'How Zeovus Health aligns vial and carton conversions, batch remaining shelf life, and staged shipment windows for institutional buyers.',
      body: 'Institutional pharmaceutical tenders frequently quote unit demand across twelve months while warehouse intake happens in scheduled consignments. Our export operations team structures line-by-line quotations that state units per blister or vial, packs per carton, and guaranteed remaining shelf life at dispatch.',
      imageUrl: '/assets/editorial/commercial-packaging.jpg',
      publishedAt: new Date('2026-11-12T09:00:00Z'),
      isPublished: true,
    },
    {
      slug: 'ctd-ectd-and-copp-dossier-readiness-for-distributors',
      title: 'Dossier and CoPP readiness for distributor product launches',
      category: 'Regulatory Quality',
      excerpt: 'Supporting regional registrations with CTD/eCTD product files, stability Zone IVb data, and country-specific artwork alignment.',
      body: 'Launching a finished generic formulation requires matching the commercial presentation to the approved registration file. Zeovus Health prepares Certificates of a Pharmaceutical Product (CoPP), GMP site evidence, stability reports, and bilingual or Spanish-language labelling checks prior to commercial batch release.',
      imageUrl: '/assets/editorial/quality-control.jpg',
      publishedAt: new Date('2026-10-24T09:00:00Z'),
      isPublished: true,
    },
    {
      slug: 'expanded-unit-dose-respules-and-dry-injectables-capacity',
      title: 'Expanded export availability for unit-dose respules and dry injectables',
      category: 'Portfolio Update',
      excerpt: 'Additional commercial capacity for respiratory nebuliser formulations and sterile powders for hospital and distributor supply.',
      body: 'Zeovus Health has strengthened export allocations across respiratory unit-dose respules and sterile dry injectables, supporting both modest opening quantities for private distributors and full-carton institutional orders.',
      imageUrl: '/assets/editorial/facility-manufacturing.jpg',
      publishedAt: new Date('2026-10-08T09:00:00Z'),
      isPublished: true,
    },
  ];

  for (const n of newsSeed) {
    await prisma.newsArticle.upsert({
      where: { slug: n.slug },
      update: {
        title: n.title,
        category: n.category,
        excerpt: n.excerpt,
        body: n.body,
        imageUrl: n.imageUrl,
        publishedAt: n.publishedAt,
        isPublished: n.isPublished,
        metaTitle: `${n.title} | Zeovus Health`,
        metaDescription: n.excerpt,
      },
      create: {
        ...n,
        metaTitle: `${n.title} | Zeovus Health`,
        metaDescription: n.excerpt,
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
