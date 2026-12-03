import json
import os
import re
import pdfplumber
from scripts.data_2024 import CANDIDATES_2024, EXPECTED_TOTALS_2024, ROWS_2024

# Clean Unicode Hindi + English transliteration for all 175 booths (2022 numbering)
# Extracted and verified directly from the 2022 & 2024 PDFs
BOOTH_META_2022 = {
    1: ("राजकीय प्राथमिक विद्यालय भयांसू", "GPS Bhayansu"),
    2: ("पंचायतघर लोषण", "Panchayatghar Loshan"),
    3: ("राजकीय प्राथमिक विद्यालय पाली", "GPS Pali"),
    4: ("राजकीय पूर्व माध्यमिक विद्यालय लंगूरी", "GUMS Langoori"),
    5: ("राजकीय प्राथमिक विद्यालय गुमखाल", "GPS Gumkhal"),
    6: ("राजकीय प्राथमिक विद्यालय कीर्तिखाल", "GPS Kirtikhal"),
    7: ("राजकीय प्राथमिक विद्यालय सीला", "GPS Seela (Langoor)"),
    8: ("राजकीय प्राथमिक विद्यालय फरसूला", "GPS Pharsula"),
    9: ("राजकीय प्राथमिक विद्यालय भानकोट", "GPS Bhankot"),
    10: ("राजकीय प्राथमिक विद्यालय मोहरा", "GPS Mohra"),
    11: ("राजकीय प्राथमिक विद्यालय मस्ट", "GPS Mast"),
    12: ("राजकीय प्राथमिक विद्यालय परसूली", "GPS Parsuli"),
    13: ("जूनियर हाई स्कूल बमोली", "JHS Bamoli"),
    14: ("राजकीय प्राथमिक विद्यालय सुराड़ी", "GPS Suradi"),
    15: ("राजकीय इण्टरमीडिएट कालेज चेलूसैंण", "GIC Chelusain"),
    16: ("राजकीय प्राथमिक विद्यालय सिमल्या", "GPS Simlya"),
    17: ("राजकीय प्राथमिक विद्यालय छाम (सौड़खेत)", "GPS Chham (Saudkhet)"),
    18: ("राजकीय इण्टरमीडिएट कालेज देवीखेत", "GIC Devikhet"),
    19: ("राजकीय प्राथमिक विद्यालय जुयालगांव", "GPS Juyalgaon"),
    20: ("राजकीय प्राथमिक विद्यालय जमरगढ़ी", "GPS Jamargadhi"),
    21: ("राजकीय प्राथमिक विद्यालय उमरैला", "GPS Umraila"),
    22: ("राजकीय इण्टरमीडिएट कालेज दुगड्डा (क०सं०-1)", "GIC Dugadda (Room 1)"),
    23: ("राजकीय इण्टरमीडिएट कालेज दुगड्डा (क०सं०-2)", "GIC Dugadda (Room 2)"),
    24: ("राजकीय इण्टरमीडिएट कालेज दुगड्डा (क०सं०-3)", "GIC Dugadda (Room 3)"),
    25: ("सामुदायिक मिलन केन्द्र, नगरपालिका परिषद दुगड्डा", "Community Hall Nagar Palika Dugadda"),
    26: ("उच्चत्तर प्राथमिक कन्या विद्यालय फतेहपुर", "UPS Kanya Fatehpur"),
    27: ("रा०क०पू०मा० वि० देवीखाल", "GKUMS Devikhal"),
    28: ("राजकीय प्राथमिक विद्यालय झटरी", "GPS Jhatri"),
    29: ("राजकीय प्राथमिक विद्यालय उमथगांव / हनुमन्ती", "GPS Umathgaon / Hanumanti"),
    30: ("राजकीय प्राथमिक विद्यालय पुरानकोट", "GPS Purankot"),
    31: ("राजकीय इण्टरमीडिएट कालेज मटियाली", "GIC Matiyali"),
    32: ("राजकीय प्राथमिक विद्यालय रामागांव", "GPS Ramagaon"),
    33: ("राजकीय प्राथमिक विद्यालय बड़ेथ / दालमीखेत", "GPS Badeth / Dalmikhet"),
    34: ("इण्टर कालेज काण्डाखाल", "IC Kandakhal"),
    35: ("राजकीय प्राथमिक विद्यालय जमरखेत", "GPS Jamarkhet"),
    36: ("राजकीय प्राथमिक विद्यालय राजवाट", "GPS Rajwat"),
    37: ("राजकीय प्राथमिक विद्यालय द्वारीखाल (कलोड़ी)", "GPS Dwarikhal (Kalodi)"),
    38: ("राजकीय उच्चत्तर माध्यमिक विद्यालय राजवाट", "GHSS Rajwat"),
    39: ("रा.क.उ.मा.वि. बासिंझाना", "GGHSS Basinjhana"),
    40: ("राजकीय प्राथमिक विद्यालय बिरमोलीखाल", "GPS Birmolikhal"),
    41: ("राजकीय प्राथमिक विद्यालय रामडी", "GPS Ramdi"),
    42: ("राजकीय प्राथमिक विद्यालय पुलिण्डा", "GPS Pulinda"),
    43: ("राजकीय उच्चतर माध्यमिक विद्यालय स्यालिंगा", "GHSS Syalinga"),
    44: ("राजकीय इण्टर कालेज बल्ली", "GIC Balli"),
    45: ("राजकीय प्राथमिक विद्यालय मथाणा", "GPS Mathana"),
    46: ("राजकीय प्राथमिक विद्यालय चर धरगांव", "GPS Char Dhargaon"),
    47: ("राजकीय प्राथमिक विद्यालय मजियाड़ी", "GPS Majiyadi"),
    48: ("राजकीय प्राथमिक विद्यालय माण्डई", "GPS Mandai"),
    49: ("राजकीय प्राथमिक विद्यालय कटूड़ धार", "GPS Katud Dhar"),
    50: ("राजकीय प्राथमिक विद्यालय गूम", "GPS Goom"),
    51: ("राजकीय प्राथमिक विद्यालय जैगांव", "GPS Jaigaon"),
    52: ("राजकीय प्राथमिक विद्यालय भवांसी", "GPS Bhawansi"),
    53: ("राजकीय प्राथमिक विद्यालय सिमलना मल्ला", "GPS Simlana Malla"),
    54: ("राजकीय प्राथमिक विद्यालय जौरासी तल्ली", "GPS Jaurasi Talli"),
    55: ("रेन्ज कार्यालय लालढांग", "Range Office Laldhang"),
    56: ("राजकीय प्राथमिक विद्यालय चुन्ना महेड़ा", "GPS Chunna Maheda"),
    57: ("राजकीय प्राथमिक विद्यालय सोडयालधार (जुड्डा रौडियाल)", "GPS Sodiyaldhar (Judda Raudiyal)"),
    58: ("राजकीय प्राथमिक विद्यालय नाथुखाल", "GPS Nathukhal"),
    59: ("राजकीय प्राथमिक विद्यालय खोलकण्डी", "GPS Kholkandi"),
    60: ("राजकीय ग्रामीण पालीटेक्निक थलनदी", "Govt Rural Polytechnic Thalnadi"),
    61: ("राजकीय प्राथमिक विद्यालय कठुड़", "GPS Kathud"),
    62: ("जूनियर हाई स्कूल तिमली", "JHS Timli"),
    63: ("राजकीय प्राथमिक विद्यालय डाबर", "GPS Dabar"),
    64: ("राजकीय प्राथमिक विद्यालय जामल", "GPS Jamal (Thalnadi)"),
    65: ("राजकीय प्राथमिक विद्यालय अमाल्डू", "GPS Amaldu"),
    66: ("राजकीय प्राथमिक विद्यालय गहली", "GPS Gahli"),
    67: ("राजकीय प्राथमिक विद्यालय खेड़ा", "GPS Kheda"),
    68: ("राजकीय प्राथमिक विद्यालय अमोला", "GPS Amola"),
    69: ("राजकीय प्राथमिक विद्यालय ताछला", "GPS Tachhla"),
    70: ("राजकीय प्राथमिक विद्यालय परन्दा", "GPS Paranda"),
    71: ("राजकीय प्राथमिक विद्यालय पठोला", "GPS Pathola"),
    72: ("राजकीय इण्टरमीडिएट कालेज, बनचुरी", "GIC Banchuri"),
    73: ("राजकीय प्राथमिक विद्यालय चोपड़ा मल्ला", "GPS Chopra Malla"),
    74: ("राजकीय प्राथमिक विद्यालय बघाला", "GPS Baghala"),
    75: ("राजकीय प्राथमिक विद्यालय बगोड़गांव", "GPS Bagodgaon"),
    76: ("राजकीय प्राथमिक विद्यालय सर", "GPS Sar"),
    77: ("राजकीय प्राथमिक विद्यालय सरवालरौड़", "GPS Sarwalraud"),
    78: ("पूर्व माध्यमिक विद्यालय तिमली", "UMS Timli"),
    79: ("राजकीय जूनियर हाई स्कूल चुब्याणी (गुमालगांव बड़ा)", "GJHS Chubyani (Gumalgaon Bada)"),
    80: ("जनता इण्टर कालेज बुधोली", "Janta IC Budholi"),
    81: ("राजकीय प्राथमिक विद्यालय पोखरी", "GPS Pokhari"),
    82: ("पंचायतघर खरदूणी तल्ली", "Panchayatghar Kharduni Talli"),
    83: ("राजकीय प्राथमिक विद्यालय मांगथा", "GPS Mangtha"),
    84: ("राजकीय उच्चत्तर माध्यमिक विद्यालय सिगड्डी", "GHSS Sigaddi"),
    85: ("राजकीय प्राथमिक विद्यालय घायखाल", "GPS Ghaykhal"),
    86: ("राजकीय कन्या पूर्व माध्यमिक विद्यालय गुजराडा", "GGUMS Gujrada"),
    87: ("राजकीय प्राथमिक विद्यालय कुमार्था", "GPS Kumartha"),
    88: ("अटल उत्कृष्ट राजकीय इण्टर कालेज भृगुखाल (उ०भा०)", "Atal Utkrisht GIC Bhrigukhal"),
    89: ("राजकीय प्राथमिक विद्यालय ऐरोली", "GPS Airoli"),
    90: ("राजकीय प्राथमिक विद्यालय थनूर", "GPS Thanoor"),
    91: ("राजकीय प्राथमिक विद्यालय कस्याली", "GPS Kasyali"),
    92: ("जूनियर हाई स्कूल काण्डी", "JHS Kandi"),
    93: ("राजकीय प्राथमिक विद्यालय ठांगर", "GPS Thangar"),
    94: ("राजकीय उच्च प्राथमिक विद्यालय, ढुंगाधार", "GUPS Dhungadhar"),
    95: ("राजकीय प्राथमिक विद्यालय सीला", "GPS Seela (Yamkeshwar)"),
    96: ("राजकीय जूनियर हाई स्कूल तिमल्याणी", "GJHS Timlyani"),
    97: ("राजकीय प्राथमिक विद्यालय जियादमराड़ा", "GPS Jiyadamrada"),
    98: ("राजकीय प्राथमिक विद्यालय बिथ्याणी", "GPS Bithyani"),
    99: ("राजकीय प्राथमिक विद्यालय डांडादमराड़ा", "GPS Dandadamrada"),
    100: ("इण्टर कालेज यमकेश्वर (पू०भा०)", "IC Yamkeshwar (East)"),
    101: ("इण्टर कालेज यमकेश्वर (प०भा०)", "IC Yamkeshwar (West)"),
    102: ("राजकीय प्राथमिक विद्यालय जामल", "GPS Jamal (Yamkeshwar)"),
    103: ("इण्टर कालेज चमकोटखाल", "IC Chamkotkhal"),
    104: ("राजकीय प्राथमिक विद्यालय तिलधार खाल", "GPS Tildhar Khal"),
    105: ("राजकीय प्राथमिक विद्यालय वासवा", "GPS Waswa"),
    106: ("राजकीय प्राथमिक विद्यालय तौलसारी", "GPS Taulsari"),
    107: ("राजकीय प्राथमिक विद्यालय बणास तल्ला", "GPS Banas Talla"),
    108: ("राजकीय प्राथमिक विद्यालय बणास मल्ला", "GPS Banas Malla"),
    109: ("राजकीय प्राथमिक विद्यालय चीला", "GPS Chila"),
    110: ("राजकीय आदर्श प्राथमिक विद्यालय गंगाभोगपुर", "GAPS Ganga Bhogpur"),
    111: ("राजकीय प्राथमिक विद्यालय कुनाऊ", "GPS Kunau"),
    112: ("राजकीय प्राथमिक विद्यालय किमसार", "GPS Kimsar"),
    113: ("राजकीय प्राथमिक विद्यालय धारकोट", "GPS Dharkot"),
    114: ("राजकीय प्राथमिक विद्यालय हीराखाल", "GPS Hirakhal"),
    115: ("राजकीय प्राथमिक विद्यालय ताल", "GPS Taal"),
    116: ("राजकीय जूनियर हाई स्कूल पटना (क. न.-1)", "GJHS Patna (Room 1)"),
    117: ("राजकीय जूनियर हाई स्कूल पटना (क. न.-2)", "GJHS Patna (Room 2)"),
    118: ("राजकीय इण्टर कालेज, लक्ष्मणझूला", "GIC Laxmanjhula (1)"),
    119: ("राजकीय इण्टर कालेज, लक्ष्मणझूला (द०भाग)", "GIC Laxmanjhula (South)"),
    120: ("राजकीय प्राथमिक विद्यालय लक्ष्मणझूला (उ०भाग)", "GPS Laxmanjhula (North)"),
    121: ("राजकीय प्राथमिक विद्यालय लक्ष्मणझूला (प०भाग)", "GPS Laxmanjhula (West)"),
    122: ("राजकीय प्राथमिक विद्यालय मराल", "GPS Maral"),
    123: ("राजकीय पूर्व माध्यमिक विद्यालय घटूगाड़", "GUMS Ghatugaad"),
    124: ("राजकीय प्राथमिक विद्यालय भादसी", "GPS Bhadsi"),
    125: ("राजकीय प्राथमिक विद्यालय नीलकंठ", "GPS Neelkanth"),
    126: ("राजकीय प्राथमिक विद्यालय भौन", "GPS Bhaun"),
    127: ("राजकीय प्राथमिक विद्यालय दिउली", "GPS Diuli"),
    128: ("राजकीय प्राथमिक विद्यालय आमडी तल्ली", "GPS Amdi Talli"),
    129: ("राजकीय प्राथमिक विद्यालय धमान्द", "GPS Dhamand"),
    130: ("राजकीय प्राथमिक विद्यालय बिजाखेत", "GPS Bijakhet"),
    131: ("जूनियर हाई स्कूल बुकन्डी", "JHS Bukandi"),
    132: ("इण्टरकालेज कालेज पोखरखाल (उ०भा०)", "IC Pokharkhal (North)"),
    133: ("इण्टरमीडिएट कालेज पोखरखाल (द०भा०)", "IC Pokharkhal (South)"),
    134: ("राजकीय पूर्व माध्यमिक विद्यालय शक्तिकाल (बूंगा)", "GUMS Shaktikhal (Bunga)"),
    135: ("राजकीय प्राथमिक विद्यालय बैरागढ", "GPS Bairagadh"),
    136: ("राजकीय प्राथमिक विद्यालय भरग्वाड़ी", "GPS Bhargwadi"),
    137: ("राजकीय प्राथमिक विद्यालय ठांगर", "GPS Thangar (2)"),
    138: ("राजकीय प्राथमिक विद्यालय पुल्यासू", "GPS Pulyasu"),
    139: ("राजकीय प्राथमिक विद्यालय बरगड़ी", "GPS Bargadi"),
    140: ("राजकीय प्राथमिक विद्यालय सीला डांडा", "GPS Seela Danda"),
    141: ("राजकीय प्राथमिक विद्यालय सुमेरूसैंण", "GPS Sumerusain"),
    142: ("राजकीय प्राथमिक विद्यालय मंजोखी", "GPS Manjokhi"),
    143: ("राजकीय प्राथमिक विद्यालय खरीक", "GPS Kharik"),
    144: ("पंचायतघर महादेव मंदिर हथनूड़", "Panchayatghar Mahadev Mandir Hathnud"),
    145: ("राजकीय प्राथमिक विद्यालय पोगठा", "GPS Pogtha"),
    146: ("राजकीय इण्टरमीडिएट कालेज किनसुर", "GIC Kinsur"),
    147: ("राजकीय प्राथमिक विद्यालय कैन्डुल मल्ला", "GPS Kaindul Malla"),
    148: ("राजकीय प्राथमिक विद्यालय डल ग्वाड़ी", "GPS Dal Gwadi"),
    149: ("राजकीय प्राथमिक विद्यालय गूम", "GPS Goom (2)"),
    150: ("राजकीय प्राथमिक विद्यालय घण्डालू", "GPS Ghandalu"),
    151: ("राजकीय इण्टरमीडिएट कालेज अमोला", "GIC Amola"),
    152: ("राजकीय प्राथमिक विद्यालय दाबड़", "GPS Dabad"),
    153: ("राजकीय प्राथमिक विद्यालय काण्डी", "GPS Kandi"),
    154: ("राजकीय प्राथमिक विद्यालय गढ़कोट", "GPS Gadhkot"),
    155: ("राजकीय प्राथमिक विद्यालय खैण्डूडी", "GPS Khaindudi"),
    156: ("राजकीय प्राथमिक विद्यालय कुन्तणी", "GPS Kuntani"),
    157: ("राजकीय प्राथमिक विद्यालय बड़ेथ", "GPS Badeth"),
    158: ("राजकीय इण्टरमीडिएट कालेज सिलोगी", "GIC Silogi"),
    159: ("पंचायत भवन कुठार", "Panchayat Bhawan Kuthar"),
    160: ("राजकीय प्राथमिक विद्यालय रैंस", "GPS Rains"),
    161: ("राजकीय प्राथमिक विद्यालय कठुड़ बड़ा", "GPS Kathud Bada"),
    162: ("राजकीय प्राथमिक विद्यालय डोबरी", "GPS Dobri"),
    163: ("राजकीय प्राथमिक विद्यालय रणेथ, (ठठोली)", "GPS Raneth (Thatholi)"),
    164: ("राजकीय प्राथमिक विद्यालय सौड़", "GPS Saud"),
    165: ("राजकीय इण्टरमीडिएट कालेज मोहनचट्टी", "GIC Mohanchatti"),
    166: ("राजकीय प्राथमिक विद्यालय माला", "GPS Mala"),
    167: ("राजकीय प्राथमिक विद्यालय नकुर्ची", "GPS Nakurchi"),
    168: ("राजकीय जूनियर हाई स्कूल कोटा", "GJHS Kota"),
    169: ("राजकीय प्राथमिक विद्यालय सिरासू", "GPS Sirasu"),
    170: ("राजकीय प्राथमिक विद्यालय नान्द तल्ला", "GPS Nand Talla"),
    171: ("अटल उत्कृष्ट राजकीय इण्टरमीडिएट कालेज गैडखाल", "Atal Utkrisht GIC Gaidkhal"),
    172: ("राजकीय प्राथमिक विद्यालय कुलाजमीन", "GPS Kulajamin"),
    173: ("राजकीय प्राथमिक विद्यालय श्रीकोट (आमसैंण)", "GPS Srikot (Amsain)"),
    174: ("राजकीय प्राथमिक विद्यालय धारी", "GPS Dhari"),
    175: ("राजकीय जूनियर हाई स्कूल ढांसी", "GJHS Dhansi"),
}

def assign_cluster(sno_2022: int) -> str:
    if 1 <= sno_2022 <= 21:
        return "Langoor / Gumkhal / Devikhet"
    elif 22 <= sno_2022 <= 43:
        return "Dugadda / Dwarikhal"
    elif 44 <= sno_2022 <= 65:
        return "Balli / Thalnadi / Laldhang"
    elif 66 <= sno_2022 <= 95:
        return "Bhrigukhal / Pokhari / Kasyali"
    elif 96 <= sno_2022 <= 115:
        return "Yamkeshwar / Chila / Ganga Bhogpur"
    elif 116 <= sno_2022 <= 134:
        return "Laxmanjhula / Neelkanth / Pokharkhal"
    elif 135 <= sno_2022 <= 158:
        return "Kinsur / Amola / Silogi"
    else:
        return "Mohanchatti / Mala / Gaidkhal"

def extract_2022():
    rows = []
    with pdfplumber.open("इलेक्शन 2022 डाटा  - Sheet1.pdf") as pdf:
        for page in pdf.pages:
            for t in page.extract_tables():
                for r in t:
                    if r and r[0] and r[0].strip().isdigit() and not (r[0].strip() == "1" and (r[1] or "").strip() == "2"):
                        sno = int(r[0].strip())
                        c2 = (r[2] or "").strip()
                        m = re.search(r"(-?\d+)$", c2.replace(",", ""))
                        bjp = int(m.group(1)) if m else 0
                        inc = int((r[3] or "0").replace(",", "").strip())
                        tot = int((r[4] or "0").replace(",", "").strip())
                        margin = int((r[5] or "0").replace(",", "").strip())
                        others = max(0, tot - (bjp + inc))
                        name_hi, name_en = BOOTH_META_2022[sno]
                        rows.append({
                            "sno": sno,
                            "name_hi": f"{sno}-{name_hi}",
                            "name_en": name_en,
                            "cluster": assign_cluster(sno),
                            "bjp": bjp,
                            "inc": inc,
                            "others": others,
                            "total": tot,
                            "margin_bjp_minus_inc": margin,
                            "inc_share_pct": round(inc / tot * 100, 2) if tot else 0.0,
                            "bjp_share_pct": round(bjp / tot * 100, 2) if tot else 0.0,
                            "winner": "INC" if inc > bjp else ("BJP" if bjp > inc else ("TIE" if tot > 0 else "NO_POLL")),
                        })
    rows.sort(key=lambda x: x["sno"])
    return rows

def build_2024_dict():
    d = {}
    for row in ROWS_2024:
        sno, name_hi, baluni, godiyal, dheer, arjun, ashutosh, mukesh_pant, reshma, vinod, shyamlal, sureshi, dipendra, mukesh_prakash, sonu, valid_total, nota, total = row
        others_sum = dheer + arjun + ashutosh + mukesh_pant + reshma + vinod + shyamlal + sureshi + dipendra + mukesh_prakash + sonu
        d[sno] = {
            "sno_2024": sno,
            "name_hi": name_hi,
            "bjp": baluni,
            "inc": godiyal,
            "ashutosh": ashutosh,
            "others": others_sum,
            "nota": nota,
            "valid_total": valid_total,
            "total": total,
            "margin_bjp_minus_inc": baluni - godiyal,
            "inc_share_pct": round(godiyal / total * 100, 2) if total else 0.0,
            "bjp_share_pct": round(baluni / total * 100, 2) if total else 0.0,
            "winner": "INC" if godiyal > baluni else ("BJP" if baluni > godiyal else "TIE"),
            "candidates": {
                "baluni": baluni, "godiyal": godiyal, "dheer": dheer, "arjun": arjun,
                "ashutosh": ashutosh, "mukesh_pant": mukesh_pant, "reshma": reshma,
                "vinod": vinod, "shyamlal": shyamlal, "sureshi": sureshi,
                "dipendra": dipendra, "mukesh_prakash": mukesh_prakash, "sonu": sonu,
            }
        }
    return d

def main():
    os.makedirs("public/data", exist_ok=True)
    rows_2022 = extract_2022()
    map_2024 = build_2024_dict()

    # Align 2022 and 2024
    # 1..115 -> direct; 116+117 -> 2024 booth 116; 118..175 -> 2024 booth sno-1
    combined = []
    for b in rows_2022:
        s22 = b["sno"]
        if s22 <= 115:
            r24 = map_2024[s22]
            mapping_note = "Direct 1:1"
        elif s22 == 116:
            r24 = map_2024[116]
            mapping_note = "Merged with 2022 Booth 117 in 2024"
        elif s22 == 117:
            r24 = None
            mapping_note = "Merged into 2024 Booth 116"
        else:
            r24 = map_2024[s22 - 1]
            mapping_note = f"Mapped to 2024 Booth {s22 - 1}"

        entry = {
            "sno_2022": s22,
            "sno_2024": r24["sno_2024"] if r24 else None,
            "name_en": b["name_en"],
            "name_hi": b["name_hi"],
            "cluster": b["cluster"],
            "mapping_note": mapping_note,
            "y2022": {
                "bjp": b["bjp"],
                "inc": b["inc"],
                "others": b["others"],
                "total": b["total"],
                "margin": b["margin_bjp_minus_inc"],
                "inc_pct": b["inc_share_pct"],
                "bjp_pct": b["bjp_share_pct"],
                "winner": b["winner"],
            },
            "y2024": {
                "bjp": r24["bjp"],
                "inc": r24["inc"],
                "ashutosh": r24["ashutosh"],
                "others": r24["others"],
                "nota": r24["nota"],
                "total": r24["total"],
                "margin": r24["margin_bjp_minus_inc"],
                "inc_pct": r24["inc_share_pct"],
                "bjp_pct": r24["bjp_share_pct"],
                "winner": r24["winner"],
            } if r24 else None,
        }

        if r24 and b["total"] > 0 and r24["total"] > 0:
            entry["swing_inc_pct"] = round(r24["inc_share_pct"] - b["inc_share_pct"], 2)
            entry["swing_bjp_pct"] = round(r24["bjp_share_pct"] - b["bjp_share_pct"], 2)
            entry["turnout_change"] = r24["total"] - b["total"]
            entry["inc_vote_retention_pct"] = round(r24["inc"] / b["inc"] * 100, 1) if b["inc"] > 0 else None
        else:
            entry["swing_inc_pct"] = None
            entry["swing_bjp_pct"] = None
            entry["turnout_change"] = None
            entry["inc_vote_retention_pct"] = None

        # Classification for 2027 Congress strategy
        if b["winner"] == "INC" and (r24 and r24["winner"] == "INC"):
            tier = "Core Fortress (Won Both)"
        elif b["winner"] == "INC" or (r24 and r24["winner"] in ("INC", "TIE")):
            tier = "INC Lead / Retained"
        elif b["margin_bjp_minus_inc"] <= 35 or (r24 and r24["margin_bjp_minus_inc"] <= 35):
            tier = "High-Priority Swing (<=35 Margin)"
        elif b["total"] >= 350 and b["inc_share_pct"] >= 33:
            tier = "High-Volume Battleground"
        elif b["margin_bjp_minus_inc"] <= 80:
            tier = "Convertible Moderate"
        else:
            tier = "BJP Stronghold (Damage Control)"
        entry["strategy_tier"] = tier
        combined.append(entry)

    # Cluster aggregations
    clusters = {}
    for c in combined:
        cl = c["cluster"]
        if cl not in clusters:
            clusters[cl] = {
                "cluster": cl, "booths_2022": 0, "booths_2024": 0,
                "bjp_2022": 0, "inc_2022": 0, "total_2022": 0,
                "bjp_2024": 0, "inc_2024": 0, "others_2024": 0, "nota_2024": 0, "total_2024": 0,
                "inc_won_2022": 0, "inc_won_2024": 0, "swing_booths": 0,
            }
        agg = clusters[cl]
        agg["booths_2022"] += 1
        agg["bjp_2022"] += c["y2022"]["bjp"]
        agg["inc_2022"] += c["y2022"]["inc"]
        agg["total_2022"] += c["y2022"]["total"]
        if c["y2022"]["winner"] == "INC":
            agg["inc_won_2022"] += 1
        if c["y2024"]:
            agg["booths_2024"] += 1
            agg["bjp_2024"] += c["y2024"]["bjp"]
            agg["inc_2024"] += c["y2024"]["inc"]
            agg["others_2024"] += c["y2024"]["others"]
            agg["nota_2024"] += c["y2024"]["nota"]
            agg["total_2024"] += c["y2024"]["total"]
            if c["y2024"]["winner"] == "INC":
                agg["inc_won_2024"] += 1
        if c["strategy_tier"] in ("Core Fortress (Won Both)", "INC Lead / Retained", "High-Priority Swing (<=35 Margin)"):
            agg["swing_booths"] += 1

    cluster_list = []
    for cl, agg in clusters.items():
        agg["margin_2022"] = agg["bjp_2022"] - agg["inc_2022"]
        agg["margin_2024"] = agg["bjp_2024"] - agg["inc_2024"]
        agg["inc_pct_2022"] = round(agg["inc_2022"] / agg["total_2022"] * 100, 2) if agg["total_2022"] else 0
        agg["inc_pct_2024"] = round(agg["inc_2024"] / agg["total_2024"] * 100, 2) if agg["total_2024"] else 0
        agg["bjp_pct_2022"] = round(agg["bjp_2022"] / agg["total_2022"] * 100, 2) if agg["total_2022"] else 0
        agg["bjp_pct_2024"] = round(agg["bjp_2024"] / agg["total_2024"] * 100, 2) if agg["total_2024"] else 0
        cluster_list.append(agg)

    summary = {
        "constituency": "36-Yamkeshwar Assembly Constituency",
        "parliamentary_constituency": "02-Garhwal Parliamentary Constituency",
        "state": "Uttarakhand",
        "district": "Pauri Garhwal",
        "y2022": {
            "election": "2022 Uttarakhand Legislative Assembly Election",
            "electors": {"male": 46543, "female": 42189, "other": 2, "general_total": 88734, "service_male": 2092, "service_female": 12, "service_total": 2104},
            "candidates": {"bjp": "Renu Bisht", "inc": "Shailendra Singh Rawat"},
            "booths_count": 175,
            "evm_sum": {"bjp": 27594, "inc": sum(x["inc"] for x in rows_2022), "total": sum(x["total"] for x in rows_2022)},
            "evm_printed": {"bjp": 27594, "inc": 17703, "total": 47026},
            "postal_ballots": {"bjp": 796, "inc": 277, "total": 1468},
            "grand_total": {"bjp": 28390, "inc": 17980, "total": 48494, "margin": 10410},
            "turnout_pct": round(48494 / (88734 + 2104) * 100, 2),
            "inc_booths_won": sum(1 for x in rows_2022 if x["winner"] == "INC"),
            "bjp_booths_won": sum(1 for x in rows_2022 if x["winner"] == "BJP"),
            "no_poll_booths": sum(1 for x in rows_2022 if x["winner"] == "NO_POLL"),
            "data_note": "Sum of 175 booth rows in source PDF is 17,702 (INC) and 47,032 (Total), while printed EVM subtotal on page 8 is 17,703 and 47,026."
        },
        "y2024": {
            "election": "2024 Lok Sabha Election (Form 20K, 04.06.2024)",
            "electors": {"male": 47368, "female": 42646, "other": 0, "total": 90014},
            "candidates": {"bjp": "Anil Baluni", "inc": "Ganesh Godiyal"},
            "booths_count": 174,
            "evm_sum": {
                "bjp": 25654, "inc": 12276, "valid_total": 39411, "nota": 674, "total": 40085,
                "others_total": 39411 - 25654 - 12276,
                "ashutosh": 512, "sonu": 230, "dheer": 159, "mukesh_prakash": 144
            },
            "turnout_pct": round(40085 / 90014 * 100, 2),
            "inc_booths_won": sum(1 for v in map_2024.values() if v["winner"] == "INC"),
            "bjp_booths_won": sum(1 for v in map_2024.values() if v["winner"] == "BJP"),
            "tie_booths": sum(1 for v in map_2024.values() if v["winner"] == "TIE"),
            "data_note": "EVM votes only (postal ballots not included in Form 20K segment sheet). Booth sums match printed totals for BJP (25,654), INC (12,276), Valid (39,411), NOTA (674), and Total (40,085). Vinod Kumar Sharma row sum is 51 (printed 50) and Shyamlal row sum is 43 (printed 44)."
        }
    }

    with open("public/data/yamkeshwar_2022.json", "w", encoding="utf-8") as f:
        json.dump(rows_2022, f, ensure_ascii=False, indent=2)
    with open("public/data/yamkeshwar_2024.json", "w", encoding="utf-8") as f:
        json.dump({"candidates": CANDIDATES_2024, "totals": EXPECTED_TOTALS_2024, "booths": list(map_2024.values())}, f, ensure_ascii=False, indent=2)
    with open("public/data/yamkeshwar_combined.json", "w", encoding="utf-8") as f:
        json.dump({"summary": summary, "clusters": cluster_list, "booths": combined}, f, ensure_ascii=False, indent=2)

    print("Generated JSON files successfully!")
    print("2022 INC booths won:", summary["y2022"]["inc_booths_won"], "BJP:", summary["y2022"]["bjp_booths_won"])
    print("2024 INC booths won:", summary["y2024"]["inc_booths_won"], "BJP:", summary["y2024"]["bjp_booths_won"], "Ties:", summary["y2024"]["tie_booths"])

if __name__ == "__main__":
    main()
