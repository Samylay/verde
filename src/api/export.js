const express = require('express');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const { generateReportData, generateGRISections } = require('../services/reportGenerator');
const EmissionEntry = require('../models/EmissionEntry');
const Report = require('../models/Report');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

// GET /api/export/emissions — Export emissions as CSV
router.get('/emissions', async (req, res, next) => {
  try {
    const { startDate, endDate, scope } = req.query;
    const data = await EmissionEntry.listByOrg(req.user.organizationId, {
      startDate, endDate, scope: scope ? parseInt(scope) : undefined, limit: 10000,
    });

    const header = 'scope,category,subcategory,period_start,period_end,activity_value,activity_unit,emission_factor,co2e_kg,data_quality,notes';
    const rows = data.entries.map((e) =>
      [e.scope, e.category_name, e.subcategory || '', e.period_start, e.period_end,
       e.activity_value, e.activity_unit, e.emission_factor, e.co2e_kg,
       e.data_quality, `"${(e.notes || '').replace(/"/g, '""')}"`].join(',')
    );

    const csv = [header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="verde-emissions-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

// GET /api/export/report/:id/pdf — Generate PDF report
router.get('/report/:id/pdf', async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id, req.user.organizationId);
    if (!report) throw new AppError('Report not found', 404);

    const reportData = await generateReportData(
      req.user.organizationId,
      report.period_start || `${report.reporting_year}-01-01`,
      report.period_end || `${report.reporting_year}-12-31`
    );

    const griSections = generateGRISections(reportData);

    // Build PDF
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const green = rgb(0.086, 0.639, 0.290); // #16a34a
    const black = rgb(0, 0, 0);
    const gray = rgb(0.4, 0.4, 0.4);

    // Title page
    let page = pdfDoc.addPage([612, 792]);
    const { width, height } = page.getSize();

    page.drawText('VERDE', { x: 50, y: height - 80, size: 36, font: boldFont, color: green });
    page.drawText(report.title, { x: 50, y: height - 130, size: 22, font: boldFont, color: black });
    page.drawText(reportData.organization.name, { x: 50, y: height - 160, size: 14, font, color: gray });
    page.drawText(`Reporting Period: ${reportData.reportingPeriod.start} to ${reportData.reportingPeriod.end}`, {
      x: 50, y: height - 185, size: 11, font, color: gray,
    });
    if (report.framework) {
      page.drawText(`Framework: ${report.framework}`, { x: 50, y: height - 205, size: 11, font, color: gray });
    }

    // Summary section
    let y = height - 260;
    page.drawText('EXECUTIVE SUMMARY', { x: 50, y, size: 14, font: boldFont, color: green });
    y -= 25;

    const summaryLines = [
      `Total GHG Emissions: ${reportData.summary.totalCo2eTonnes.toFixed(1)} tCO2e`,
      `Scope 1 (Direct): ${reportData.scopes.scope1.co2eTonnes.toFixed(1)} tCO2e (${reportData.summary.scope1Pct}%)`,
      `Scope 2 (Energy): ${reportData.scopes.scope2.co2eTonnes.toFixed(1)} tCO2e (${reportData.summary.scope2Pct}%)`,
      `Scope 3 (Value Chain): ${reportData.scopes.scope3.co2eTonnes.toFixed(1)} tCO2e (${reportData.summary.scope3Pct}%)`,
    ];

    for (const line of summaryLines) {
      page.drawText(line, { x: 60, y, size: 11, font, color: black });
      y -= 20;
    }

    // Scope details
    y -= 20;
    for (const [key, scope] of Object.entries(reportData.scopes)) {
      if (scope.categories.length === 0) continue;

      page.drawText(`${key.toUpperCase()} BREAKDOWN`, { x: 50, y, size: 12, font: boldFont, color: green });
      y -= 20;

      for (const cat of scope.categories) {
        if (y < 80) {
          page = pdfDoc.addPage([612, 792]);
          y = height - 60;
        }
        page.drawText(`${cat.name}: ${cat.co2eTonnes.toFixed(1)} tCO2e (${cat.percentOfScope}%)`, {
          x: 70, y, size: 10, font, color: black,
        });
        y -= 16;
      }
      y -= 15;
    }

    // Goals section
    if (reportData.goals.length > 0) {
      if (y < 120) { page = pdfDoc.addPage([612, 792]); y = height - 60; }
      page.drawText('REDUCTION TARGETS', { x: 50, y, size: 14, font: boldFont, color: green });
      y -= 25;

      for (const goal of reportData.goals) {
        if (y < 80) { page = pdfDoc.addPage([612, 792]); y = height - 60; }
        page.drawText(`${goal.title}`, { x: 60, y, size: 11, font: boldFont, color: black });
        y -= 16;
        page.drawText(`Type: ${goal.targetType} | Baseline: ${goal.baselineValue} tCO2e (${goal.baselineYear}) | Target: ${goal.targetValue} tCO2e (${goal.targetYear})`, {
          x: 70, y, size: 9, font, color: gray,
        });
        y -= 20;
      }
    }

    // GRI disclosures
    if (griSections.length > 0) {
      if (y < 120) { page = pdfDoc.addPage([612, 792]); y = height - 60; }
      page.drawText('GRI DISCLOSURES', { x: 50, y, size: 14, font: boldFont, color: green });
      y -= 25;

      for (const section of griSections) {
        if (y < 80) { page = pdfDoc.addPage([612, 792]); y = height - 60; }
        page.drawText(section.title, { x: 60, y, size: 11, font: boldFont, color: black });
        y -= 18;

        for (const disc of section.disclosures) {
          if (y < 80) { page = pdfDoc.addPage([612, 792]); y = height - 60; }
          const statusIcon = disc.status === 'reported' ? '[REPORTED]' : '[NOT REPORTED]';
          page.drawText(`${disc.ref}: ${disc.title} ${statusIcon}`, { x: 70, y, size: 9, font, color: gray });
          y -= 14;
          if (disc.content) {
            page.drawText(disc.content.substring(0, 100), { x: 80, y, size: 8, font, color: gray });
            y -= 14;
          }
        }
        y -= 10;
      }
    }

    // Footer on last page
    page.drawText(`Generated by Verde | ${new Date().toISOString().split('T')[0]}`, {
      x: 50, y: 30, size: 8, font, color: gray,
    });

    const pdfBytes = await pdfDoc.save();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${report.title.replace(/[^a-z0-9]/gi, '-')}.pdf"`);
    res.send(Buffer.from(pdfBytes));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
