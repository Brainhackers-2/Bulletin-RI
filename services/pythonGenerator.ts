
import { UE, StudentInfo, PaperConfig } from '../types';

export const generatePythonScript = (student: StudentInfo, ues: UE[], summary: any, config: PaperConfig): string => {
  const hasRattrapage = ues.some(ue => ue.items.some(it => it.rattrapage && it.rattrapage > 0));

  const pythonData = ues.map(ue => ({
    ue: `${ue.id} ${ue.name}`,
    moy_ue: ue.moy,
    grade: ue.grade,
    app: ue.moy >= 10 ? "Validé" : "Ajourné",
    items: ue.items.map(it => [
      it.name, 
      it.mcc, 
      it.exam, 
      it.rattrapage || 0,
      it.moy, 
      it.coef, 
      it.moy * it.coef
    ])
  }));

  // Fix: changed config.logoBase64 to config.logoUrl and added check for data: prefix to handle base64 logos
  const logoPart = (config.logoUrl && config.logoUrl.startsWith('data:')) 
    ? `
    try:
        import io
        import base64
        # Fix: used config.logoUrl instead of non-existent logoBase64
        logo_data = base64.b64decode("${config.logoUrl.split(',')[1]}")
        logo_img = io.BytesIO(logo_data)
        c.drawImage(logo_img, margin_left, height - margin_top - 2*cm, width=5*cm, height=2*cm, preserveAspectRatio=True, anchor='sw')
    except Exception as e:
        c.setFillColor(blue_dark)
        c.rect(margin_left, height - margin_top - 2.5*cm, 6*cm, 2*cm, fill=1, stroke=0)
        c.setFillColor(colors.white)
        c.setFont("Helvetica-Bold", 18)
        c.drawCentredString(margin_left + 3*cm, height - margin_top - 1.5*cm, "INSTITUTION")
    `
    : `
    c.setFillColor(blue_dark)
    c.rect(margin_left, height - margin_top - 2.5*cm, 6*cm, 2*cm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(margin_left + 3*cm, height - margin_top - 1.5*cm, "GROUPE ISI")
    `;

  return `import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import landscape, A4, LETTER, A5, A6, A7
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

def fmt(val):
    if isinstance(val, (int, float)):
        return f"{val:,.2f}".replace('.', ',')
    return str(val)

def generate_bulletin():
    filename = "bulletin_isi_v3_expert.pdf"
    # Mapping du format
    size_map = {"A4": A4, "LETTER": LETTER, "A5": A5, "A6": A6, "A7": A7}
    base_size = size_map.get("${config.size}", A4)
    pagesize = landscape(base_size)
    
    c = canvas.Canvas(filename, pagesize=pagesize)
    width, height = pagesize
    
    margin_top = ${config.marginTop} * cm
    margin_bottom = ${config.marginBottom} * cm
    margin_left = ${config.marginLeft} * cm
    margin_right = ${config.marginRight} * cm
    
    blue_dark = colors.HexColor("#1e3a8a")
    blue_light = colors.HexColor("#dbeafe")
    green_valid = colors.HexColor("#90EE90")
    gray_row = colors.HexColor("#f3f4f6")
    
    # 1. HEADER & LOGO
    ${logoPart}
    
    c.setFillColor(blue_dark)
    c.setFont("Helvetica", 9)
    c.drawString(margin_left, height - margin_top - 2.8*cm, "${student.domain.toUpperCase()}")
    
    # Titre du bulletin
    title_w = 12*cm if width > 15*cm else width*0.7
    c.setFillColor(blue_dark)
    c.rect(width - title_w - margin_right, height - margin_top - 2*cm, title_w, 1.2*cm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 14 if width > 15*cm else 10)
    c.drawCentredString(width - title_w/2 - margin_right, height - margin_top - 1.3*cm, "BULLETIN DE NOTES / SEMESTRE 1")
    
    # Étudiant Infos
    curr_y = height - margin_top - 3.5*cm
    col1, col2 = margin_left + 6.5*cm, margin_left + 14*cm
    if width < 20*cm: col2 = col1 + 5*cm
    
    c.setFillColor(colors.black)
    infos = [
        ("Année académique :", "${student.year}", "Domaine :", "${student.domain}"),
        ("Identifiant :", "${student.id}", "Mention :", "${student.mention}"),
        ("Étudiant(e) :", "${student.fullName.toUpperCase()}", "Spécialité :", "${student.specialty}")
    ]
    for r in infos:
        c.setFont("Helvetica-Bold", 7); c.drawString(col1, curr_y, r[0]); c.drawString(col2, curr_y, r[2])
        c.setFont("Helvetica", 7); c.drawString(col1 + 2.4*cm, curr_y, r[1]); c.drawString(col2 + 2.4*cm, curr_y, r[3])
        curr_y -= 0.4*cm

    # 2. TABLEAU
    has_rat = ${hasRattrapage ? 'True' : 'False'}
    available_width = width - margin_left - margin_right
    
    if has_rat:
        headers = ["Élément", "MCC", "EX", "RAT", "Moy", "Coef", "M×C", "UE", "Grade", "Obs."]
        col_widths = [available_width*0.22, available_width*0.06, available_width*0.06, available_width*0.06, available_width*0.07, available_width*0.05, available_width*0.07, available_width*0.07, available_width*0.1, available_width*0.24]
    else:
        headers = ["Élément", "MCC", "EX", "Moy", "Coef", "M×C", "UE", "Grade", "Obs."]
        col_widths = [available_width*0.26, available_width*0.07, available_width*0.07, available_width*0.07, available_width*0.06, available_width*0.07, available_width*0.07, available_width*0.12, available_width*0.21]

    table_top = height - margin_top - 5.5*cm
    c.setFillColor(blue_dark)
    c.rect(margin_left, table_top, available_width, 0.7*cm, fill=1, stroke=1)
    c.setFillColor(colors.white); c.setFont("Helvetica-Bold", 7)
    cx = margin_left
    for i, h in enumerate(headers):
        c.drawCentredString(cx + col_widths[i]/2, table_top + 0.22*cm, h)
        cx += col_widths[i]
        
    curr_y = table_top - 0.5*cm
    data = ${JSON.stringify(pythonData)}
    line_h = 0.45*cm
    
    for ue in data:
        c.setFillColor(blue_light); c.rect(margin_left, curr_y - line_h + 0.1*cm, available_width, line_h, fill=1, stroke=1)
        c.setFillColor(blue_dark); c.setFont("Helvetica-Bold", 7)
        c.drawString(margin_left + 0.2*cm, curr_y - 0.2*cm, ue["ue"])
        
        # Statut UE
        stat_idx = 7 if has_rat else 6
        stat_x = margin_left + sum(col_widths[:stat_idx])
        c.setFillColor(green_valid); c.rect(stat_x, curr_y - line_h + 0.1*cm, col_widths[stat_idx], line_h, fill=1, stroke=1)
        c.setFillColor(colors.black); c.drawCentredString(stat_x + col_widths[stat_idx]/2, curr_y - 0.22*cm, fmt(ue["moy_ue"]))
        
        curr_y -= line_h
        for it_idx, it in enumerate(ue["items"]):
            if it_idx % 2 == 1:
                c.setFillColor(gray_row); c.rect(margin_left, curr_y - line_h + 0.1*cm, available_width, line_h, fill=1, stroke=1)
            c.setFillColor(colors.black); c.setFont("Helvetica", 6.5)
            vals = [it[0], fmt(it[1]), fmt(it[2])]
            if has_rat: vals.append(fmt(it[3]) if it[3] > 0 else "-")
            vals.extend([fmt(it[4]), str(it[5]), fmt(it[6])])
            
            cx = margin_left
            for v_idx, v in enumerate(vals):
                if v_idx == 0: c.drawString(cx + 0.2*cm, curr_y - 0.2*cm, str(v)[:40])
                else: c.drawCentredString(cx + col_widths[v_idx]/2, curr_y - 0.22*cm, str(v))
                cx += col_widths[v_idx]
            curr_y -= line_h
            
    # 3. FOOTER
    footer_y = curr_y - 1*cm
    c.setFont("Helvetica-Bold", 10); c.setFillColor(blue_dark)
    c.drawString(margin_left, footer_y, f"MOYENNE GÉNÉRALE : ${summary.avg}")
    c.setFillColor(colors.HexColor("#166534"))
    c.drawString(margin_left, footer_y - 0.6*cm, "DÉCISION DU JURY : ${summary.decision}")
    
    # QR Code
    qr_url = "https://www.groupeisi.com/verify/${student.id}"
    qr_code = qr.QrCodeWidget(qr_url)
    qr_size = 1.5*cm
    d = Drawing(qr_size, qr_size, transform=[qr_size/qr_code.getBounds()[2], 0, 0, qr_size/qr_code.getBounds()[3], 0, 0])
    d.add(qr_code)
    renderPDF.draw(d, c, margin_left, margin_bottom + 0.5*cm)
    
    c.drawCentredString(width/2, margin_bottom, "GROUPE ISI - DOCUMENT OFFICIEL - FORMAT ${config.size}")
    c.save()

if __name__ == "__main__":
    generate_bulletin()
`;
};
