from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def build_pdf(output_path: str) -> None:
    doc = SimpleDocTemplate(
        output_path,
        pagesize=LETTER,
        leftMargin=0.7 * inch,
        rightMargin=0.7 * inch,
        topMargin=0.7 * inch,
        bottomMargin=0.7 * inch,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "TitleCustom",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#4A160D"),
        spaceAfter=8,
    )
    normal = ParagraphStyle(
        "NormalCustom",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#3D2B1F"),
    )
    section = ParagraphStyle(
        "SectionCustom",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12.5,
        leading=16,
        textColor=colors.HexColor("#752A19"),
        spaceBefore=8,
        spaceAfter=4,
    )

    image_style = ParagraphStyle(
        "ImageCaption",
        parent=normal,
        fontSize=9,
        textColor=colors.HexColor("#752A19"),
        spaceAfter=4,
    )

    story = []
    story.append(Paragraph("Project-1 Evidence & Screenshot Checklist", title_style))
    story.append(
        Paragraph(
            "Course: <b>Spring 2026 CMPS4150-3 INTEGRATED TECHNOLOGIES FOR ENTERPRISE SYSTEMS</b><br/>"
            "Project: <b>MessageBoard</b><br/>"
            "Purpose: Collect proof screenshots for T5-T8 and identify any missing items.",
            normal,
        )
    )
    story.append(Spacer(1, 0.16 * inch))

    story.append(Paragraph("Checklist Status (T5-T8)", section))
    table_data = [
        ["Task", "Requirement", "Status", "Proof to Screenshot"],
        ["T5", "MVC architecture", "Implemented", "File tree + model/controller/route/view files"],
        ["T6", "Observer pattern", "Implemented", "observer.js + notify calls + terminal observer logs"],
        ["T7", "Singleton for DB access", "Implemented", "singleton.js + app.js getInstance calls + terminal logs"],
        ["T8", "Topic access statistics", "Implemented", "topic access increment + /stats table screen"],
    ]
    tbl = Table(table_data, colWidths=[0.7 * inch, 2.1 * inch, 1.0 * inch, 3.4 * inch])
    tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#FCEAD8")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#4A160D")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#F4B27D")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#FEF6EE")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(tbl)
    story.append(Spacer(1, 0.16 * inch))

    story.append(Paragraph("Screenshots Included", section))
    listed = [
        "Screenshot 2026-04-25 232129.png",
        "Screenshot 2026-04-25 232622.png",
        "Screenshot 2026-04-25 232900.png",
        "Screenshot 2026-04-25 233016.png",
        "Screenshot 2026-04-25 233037.png",
        "Screenshot 2026-04-25 233146.png",
        "Screenshot 2026-04-25 233238.png",
        "Screenshot 2026-04-25 233507.png",
        "Screenshot 2026-04-25 233602.png",
        "Screenshot 2026-04-25 233647.png",
        "Screenshot 2026-04-25 233741.png",
    ]
    screenshot_dir = Path(r"c:\Users\davebest\Pictures\Screenshots")
    missing = []
    for s in listed:
        full = screenshot_dir / s
        if full.exists():
            story.append(Paragraph(f"- {s}", normal))
        else:
            missing.append(s)

    story.append(Spacer(1, 0.14 * inch))
    if missing:
        story.append(Paragraph("Missing Screenshot Files", section))
        for m in missing:
            story.append(Paragraph(f"- {m}", normal))
        story.append(Spacer(1, 0.1 * inch))
    story.append(Spacer(1, 0.12 * inch))

    story.append(Paragraph("What to Capture If Any Are Missing", section))
    for line in [
        "1) T5 MVC: file tree + routes/topicRoutes.js + controllers/topicController.js + models/Topic.js + any view file.",
        "2) T6 Observer: patterns/observer.js methods + topicController/messageController notify() usage + terminal observer logs.",
        "3) T7 Singleton: patterns/singleton.js + app.js getInstance calls + terminal singleton reuse logs.",
        "4) T8 Stats: /stats page table + topicController accessCount increment code + statsController sorting logic.",
    ]:
        story.append(Paragraph(line, normal))

    story.append(Spacer(1, 0.16 * inch))
    story.append(
        Paragraph(
            "Generated by: MessageBoard evidence helper script",
            ParagraphStyle(
                "FooterNote",
                parent=normal,
                fontSize=8.5,
                textColor=colors.HexColor("#91301B"),
            ),
        )
    )

    # Add screenshot appendix pages
    tasks = [
        ("T5 - MVC Evidence", [
            "Screenshot 2026-04-25 232129.png",
            "Screenshot 2026-04-25 232622.png",
            "Screenshot 2026-04-25 232900.png",
        ]),
        ("T6 - Observer Evidence", [
            "Screenshot 2026-04-25 233016.png",
            "Screenshot 2026-04-25 233037.png",
            "Screenshot 2026-04-25 233146.png",
        ]),
        ("T7 - Singleton Evidence", [
            "Screenshot 2026-04-25 233238.png",
            "Screenshot 2026-04-25 233507.png",
            "Screenshot 2026-04-25 233602.png",
        ]),
        ("T8 - Statistics Evidence", [
            "Screenshot 2026-04-25 233647.png",
            "Screenshot 2026-04-25 233741.png",
        ]),
    ]

    for task_title, names in tasks:
        story.append(PageBreak())
        story.append(Paragraph(task_title, section))
        story.append(Spacer(1, 0.08 * inch))
        for name in names:
            path = screenshot_dir / name
            if not path.exists():
                story.append(Paragraph(f"[Missing] {name}", normal))
                continue
            story.append(Paragraph(name, image_style))
            img = Image(str(path))
            max_w = 7.0 * inch
            max_h = 4.8 * inch
            ratio = min(max_w / img.imageWidth, max_h / img.imageHeight)
            img.drawWidth = img.imageWidth * ratio
            img.drawHeight = img.imageHeight * ratio
            story.append(img)
            story.append(Spacer(1, 0.12 * inch))

    doc.build(story)


if __name__ == "__main__":
    build_pdf("Project-1-Evidence-Checklist.pdf")
    print("Generated Project-1-Evidence-Checklist.pdf")
