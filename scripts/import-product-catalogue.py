import json
import os
import re
import shutil
import zipfile
import xml.etree.ElementTree as ET

XLSX_PATH = 'Zeovus_Health_Product_Catalogue.xlsx'
OUT_DIR = 'public/static-api'
DETAIL_DIR = os.path.join(OUT_DIR, 'catalogue')
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

COL_MAP = {
    'A': 'productId',
    'B': 'name',
    'C': 'importStatus',
    'D': 'slug',
    'E': 'genericNameAndForm',
    'F': 'strengthAndComposition',
    'G': 'therapeuticCategory',
    'H': 'description',
    'I': 'availableVariants',
    'J': 'supplyOptions',
    'K': 'api',
    'L': 'strengthAndDosageForm',
    'M': 'routeOfAdministration',
    'N': 'packSizes',
    'O': 'shelfLife',
    'P': 'storageConditions',
    'Q': 'pharmacopoeialStandards',
    'R': 'primaryPackaging',
    'S': 'secondaryPackaging',
    'T': 'specialHandling',
    'U': 'therapeuticAreasRaw',
    'V': 'dosageForm',
}

def slugify(s):
    s = (s or '').strip().lower()
    s = s.replace('’', '').replace("'", '')
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s

def main():
    with zipfile.ZipFile(XLSX_PATH) as z:
        shared = []
        if 'xl/sharedStrings.xml' in z.namelist():
            root = ET.fromstring(z.read('xl/sharedStrings.xml'))
            for si in root.findall('m:si', NS):
                shared.append(''.join(t.text or '' for t in si.findall('.//m:t', NS)))
        sheet = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))

        rows = []
        for row in sheet.findall('.//m:sheetData/m:row', NS):
            rnum = int(row.attrib['r'])
            if rnum == 1:
                continue
            vals = {}
            for c in row.findall('m:c', NS):
                col = re.match(r'[A-Z]+', c.attrib['r']).group(0)
                if col not in COL_MAP:
                    continue
                t = c.attrib.get('t')
                v = c.find('m:v', NS)
                if v is None:
                    is_el = c.find('m:is', NS)
                    text = ''.join(x.text or '' for x in is_el.findall('.//m:t', NS)) if is_el is not None else ''
                else:
                    text = v.text or ''
                    if t == 's':
                        text = shared[int(text)]
                vals[COL_MAP[col]] = text.strip()
            if vals.get('productId') and vals.get('name'):
                rows.append(vals)

    # Per workbook Field Guide: exclude Hold rows from publication until discrepancies are resolved
    published = [r for r in rows if r.get('importStatus', '').lower() == 'draft']
    held = [r for r in rows if r.get('importStatus', '').lower() != 'draft']

    if os.path.exists(DETAIL_DIR):
        shutil.rmtree(DETAIL_DIR)
    os.makedirs(DETAIL_DIR, exist_ok=True)

    index_items = []
    for r in published:
        areas = [a.strip() for a in (r.get('therapeuticAreasRaw') or '').split(',') if a.strip()]
        area_slugs = [slugify(a) for a in areas]
        slug = r.get('slug') or slugify(f"{r['name']}-{r['productId']}")

        detail = {
            'productId': r['productId'],
            'name': r['name'],
            'slug': slug,
            'genericNameAndForm': r.get('genericNameAndForm') or '',
            'strengthAndComposition': r.get('strengthAndComposition') or '',
            'therapeuticCategory': r.get('therapeuticCategory') or '',
            'description': r.get('description') or '',
            'availableVariants': r.get('availableVariants') or '',
            'supplyOptions': r.get('supplyOptions') or '',
            'api': r.get('api') or '',
            'strengthAndDosageForm': r.get('strengthAndDosageForm') or '',
            'routeOfAdministration': r.get('routeOfAdministration') or '',
            'packSizes': r.get('packSizes') or '',
            'shelfLife': r.get('shelfLife') or '',
            'storageConditions': r.get('storageConditions') or '',
            'pharmacopoeialStandards': r.get('pharmacopoeialStandards') or '',
            'primaryPackaging': r.get('primaryPackaging') or '',
            'secondaryPackaging': r.get('secondaryPackaging') or '',
            'specialHandling': r.get('specialHandling') or '',
            'therapeuticAreas': areas,
            'therapeuticAreaSlugs': area_slugs,
            'dosageForm': r.get('dosageForm') or '',
        }

        with open(os.path.join(DETAIL_DIR, f'{slug}.json'), 'w', encoding='utf-8') as f:
            json.dump({'success': True, 'data': detail}, f, ensure_ascii=False, indent=2)

        index_items.append({
            'productId': r['productId'],
            'name': r['name'],
            'slug': slug,
            'therapeuticCategory': r.get('therapeuticCategory') or '',
            'strengthAndDosageForm': r.get('strengthAndDosageForm') or '',
            'routeOfAdministration': r.get('routeOfAdministration') or '',
            'packSizes': r.get('packSizes') or '',
            'pharmacopoeialStandards': r.get('pharmacopoeialStandards') or '',
            'therapeuticAreas': areas,
            'therapeuticAreaSlugs': area_slugs,
            'dosageForm': r.get('dosageForm') or '',
        })

    catalogue_path = os.path.join(OUT_DIR, 'catalogue.json')
    with open(catalogue_path, 'w', encoding='utf-8') as f:
        json.dump({'success': True, 'data': index_items}, f, ensure_ascii=False)

    print(f'Exported {len(published)} Draft products (excluded {len(held)} Hold rows)')
    print(f'catalogue.json size: {os.path.getsize(catalogue_path)} bytes')

if __name__ == '__main__':
    main()
