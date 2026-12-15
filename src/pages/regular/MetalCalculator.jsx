import React, { useState } from 'react';
import RegularDashboard from './RegularDashboard';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import autoTable from 'jspdf-autotable';
import { BarChart3, CircleDot, Check, FileText, Plus, X } from 'lucide-react';


const MetalCalculator = () => {
  const [calculatorType, setCalculatorType] = useState('type1');
  
  // Type 1 State (Previously Type 4 - Multi-Batch)
  const [type1Data, setType1Data] = useState({
    name: '',
    targetPurity: 52,
    batches: [
      { weight: '', purity: '' }
    ]
  });
  const [type1Result, setType1Result] = useState(null);

  // Type 2 State
  const [type2Data, setType2Data] = useState({
    name: '',
    pureSilverWeight: '',
    targetPurity: ''
  });
  const [type2Result, setType2Result] = useState(null);
  
  // Type 3 State
  const [type3Data, setType3Data] = useState({
    name: '',
    pureSilverWeight: '',
    targetPurity: '62.5'
  });
  const [type3Result, setType3Result] = useState(null);
  // Type 3 Added Items (Existing silver of same target purity)
  const [type3AddedItems, setType3AddedItems] = useState([
    { description: 'Existing Silver Lot 1', weight: '' }
  ]);

  // Type 4 State - Dakh Mel 37
  const [type4Data, setType4Data] = useState({
    name: '',
    silverWeight: '',
    tounch: ''
  });
  const [type4Result, setType4Result] = useState(null);
  // Type 4 Added Items (Existing silver of 37% purity)
  const [type4AddedItems, setType4AddedItems] = useState([
    { description: 'Existing Silver Lot 1', weight: '' }
  ]);

  // Calculate Fine for Type 4
  const calculateType4Fine = () => {
    const weight = parseFloat(type4Data.silverWeight) || 0;
    const tounch = parseFloat(type4Data.tounch) || 0;
    return (weight * tounch / 100).toFixed(3);
  };

  // Calculate Fine for each batch
  const calculateFine = (weight, purity) => {
    const w = parseFloat(weight) || 0;
    const p = parseFloat(purity) || 0;
    return (w * p / 100).toFixed(3);
  };

  // Calculate totals
  const calculateTotals = () => {
    let totalWeight = 0;
    let totalFine = 0;

    type1Data.batches.forEach(batch => {
      const w = parseFloat(batch.weight) || 0;
      const p = parseFloat(batch.purity) || 0;
      totalWeight += w;
      totalFine += (w * p / 100);
    });

    const totalPurity = totalWeight > 0 ? (totalFine / totalWeight * 100).toFixed(2) : '0.00';

    return {
      totalWeight: totalWeight.toFixed(2),
      totalPurity: totalPurity,
      totalFine: totalFine.toFixed(3)
    };
  };

  // Calculate Type 1 (NEW - Enhanced Multi-Batch)
  const calculateType1 = () => {
    const { batches, targetPurity } = type1Data;
    
    const validBatches = batches.filter(b => (b.weight && String(b.weight).trim() !== '') || (b.purity && String(b.purity).trim() !== ''));
    if (validBatches.length === 0) {
      alert('Please fill at least one batch with weight and purity');
      return;
    }

    if (validBatches.some(b => !b.weight || !b.purity)) {
      alert('Please fill all batch weights and purities');
      return;
    }
    
    if (!targetPurity) {
      alert('Please enter target purity');
      return;
    }

    let totalPureSilver = 0;
    let totalWeight = 0;
    
    const batchDetails = validBatches.map((batch, index) => {
      const weight = parseFloat(batch.weight);
      const purity = parseFloat(batch.purity);
      const pureSilver = weight * (purity / 100);
      
      totalPureSilver += pureSilver;
      totalWeight += weight;
      
      return {
        batchNumber: index + 1,
        weight: weight.toFixed(2),
        purity: purity.toFixed(2),
        pureSilver: pureSilver.toFixed(3)
      };
    });

    const currentPurity = (totalPureSilver / totalWeight) * 100;
    const target = parseFloat(targetPurity);
    const pureSilverToAdd = (target * totalWeight - 100 * totalPureSilver) / (100 - target);
    
    // Check if we need to add copper instead (Type 1 logic)
    let copperToAdd = 0;
    let needCopper = false;
    
    if (pureSilverToAdd < 0) {
      // Current purity is higher than target - need to add copper
      needCopper = true;
      // Type 1 copper formula: Copper = (TotalPureSilver - TargetPurity × TotalWeight) / TargetPurity
      copperToAdd = (totalPureSilver - (target / 100) * totalWeight) / (target / 100);
    }
    
    const finalTotalPure = needCopper ? totalPureSilver : (totalPureSilver + pureSilverToAdd);
    const finalTotalWeight = needCopper ? (totalWeight + copperToAdd) : (totalWeight + pureSilverToAdd);
    const finalPurity = (finalTotalPure / finalTotalWeight) * 100;

    setType1Result({
      batchDetails,
      totalWeight: totalWeight.toFixed(2),
      totalPureSilver: totalPureSilver.toFixed(3),
      currentPurity: currentPurity.toFixed(2),
      targetPurity: target.toFixed(2),
      pureSilverToAdd: needCopper ? 0 : pureSilverToAdd.toFixed(3),
      copperToAdd: needCopper ? copperToAdd.toFixed(3) : 0,
      needCopper: needCopper,
      finalTotalPure: finalTotalPure.toFixed(3),
      finalTotalWeight: finalTotalWeight.toFixed(3),
      finalPurity: finalPurity.toFixed(2)
    });
  };

  // Calculate Type 2
  const calculateType2 = () => {
    const pureSilver = parseFloat(type2Data.pureSilverWeight);
    const targetPurity = parseFloat(type2Data.targetPurity) / 100;

    const finalTotalMass = pureSilver / targetPurity;
    const copperToAdd = finalTotalMass - pureSilver;

    setType2Result({
      pureSilver: pureSilver.toFixed(3),
      targetPurity: (targetPurity * 100).toFixed(2),
      finalTotalMass: finalTotalMass.toFixed(3),
      copperToAdd: copperToAdd.toFixed(3)
    });
  };

  // Calculate Type 3
  const calculateType3 = () => {
    const pureSilver = parseFloat(type3Data.pureSilverWeight);
    const targetPurity = parseFloat(type3Data.targetPurity) / 100;

    const finalMixMass = pureSilver / targetPurity;
    const additionNeeded = finalMixMass - pureSilver;
    const jastToAdd = additionNeeded / 2;
    const copperToAdd = additionNeeded / 2;

    setType3Result({
      pureSilver: pureSilver.toFixed(3),
      targetPurity: (targetPurity * 100).toFixed(2),
      finalMixMass: finalMixMass.toFixed(3),
      additionNeeded: additionNeeded.toFixed(3),
      jastToAdd: jastToAdd.toFixed(3),
      copperToAdd: copperToAdd.toFixed(3),
    });
  };

  // Calculate Type 4 - Dakh Mel 37
  const calculateType4 = () => {
    const weight = parseFloat(type4Data.silverWeight);
    const tounch = parseFloat(type4Data.tounch);

    if (!weight || !tounch) {
      alert('Please fill all fields');
      return;
    }

    const fine = weight * (tounch / 100);
    const currentPurity = tounch;

    let pureSilverToAdd = 0;
    let copperToAdd = 0;
    let step1Type = ''; // 'silver', 'copper', or 'none'

    // Step 1: Adjust to 52%
    if (currentPurity < 51) {
      // Need to add pure silver
      pureSilverToAdd = (51 * weight - 100 * fine) / (100 - 51);
      step1Type = 'silver';
    } else if (currentPurity > 51) {
      // Need to add copper
      copperToAdd = (fine - 0.51 * weight) / 0.51;
      step1Type = 'copper';
    } else {
      // Already at 52%
      step1Type = 'none';
    }

    // Calculate weight and fine after Step 1
    const weightAfterStep1 = weight + pureSilverToAdd + copperToAdd;
    const fineAfterStep1 = fine + pureSilverToAdd; // Copper doesn't add fine

    // Step 2: Convert from 52% to 37%
    const totalNeededAt37 = fineAfterStep1 / 0.37;
    const materialToAdd = (weightAfterStep1 * 370 )/ 1000;
    const jastToAdd = materialToAdd * 0.70;
    const kdmToAdd = materialToAdd * 0.30;

    // Final calculations 
    const finalWeight = weightAfterStep1 + materialToAdd;
    const finalPurity = 37;

    setType4Result({
      inputWeight: weight.toFixed(2),
      inputTounch: tounch.toFixed(2),
      inputFine: fine.toFixed(3),
      currentPurity: currentPurity.toFixed(2),
      step1Type: step1Type,
      pureSilverToAdd: pureSilverToAdd.toFixed(3),
      copperToAdd: copperToAdd.toFixed(3),
      weightAfterStep1: weightAfterStep1.toFixed(2),
      fineAfterStep1: fineAfterStep1.toFixed(3),
      jastToAdd: jastToAdd.toFixed(3),
      kdmToAdd: kdmToAdd.toFixed(3),
      finalWeight: finalWeight.toFixed(2),
      finalPurity: finalPurity.toFixed(2)
    });
  };

  // Add/Remove Batch Functions for Type 1
  const addBatch = () => {
    setType1Data({
      ...type1Data,
      batches: [...type1Data.batches, { weight: '', purity: '' }]
    });
  };

  const removeBatch = (index) => {
    if (type1Data.batches.length > 1) {
      const newBatches = type1Data.batches.filter((_, i) => i !== index);
      setType1Data({ ...type1Data, batches: newBatches });
    }
  };

  const handleBatchChange = (index, field, value) => {
    const newBatches = [...type1Data.batches];
    newBatches[index][field] = value;
    setType1Data({ ...type1Data, batches: newBatches });
  };

  // Type 3 Added Items Helpers (Existing silver of same target purity)
  const addType3Item = () => {
    setType3AddedItems([...type3AddedItems, { description: `Existing Silver Lot ${type3AddedItems.length + 1}`, weight: '' }]);
  };

  const removeType3Item = (index) => {
    if (type3AddedItems.length > 1) {
      setType3AddedItems(type3AddedItems.filter((_, i) => i !== index));
    } else {
      setType3AddedItems([{ description: 'Existing Silver Lot 1', weight: '' }]);
    }
  };

  const updateType3Item = (index, field, value) => {
    const updated = [...type3AddedItems];
    updated[index][field] = value;
    setType3AddedItems(updated);
  };

  // Type 4 Added Items Helpers (Existing silver of 37% purity)
  const addType4Item = () => {
    setType4AddedItems([...type4AddedItems, { description: `Existing Silver Lot ${type4AddedItems.length + 1}`, weight: '' }]);
  };

  const removeType4Item = (index) => {
    if (type4AddedItems.length > 1) {
      setType4AddedItems(type4AddedItems.filter((_, i) => i !== index));
    } else {
      setType4AddedItems([{ description: 'Existing Silver Lot 1', weight: '' }]);
    }
  };

  const updateType4Item = (index, field, value) => {
    const updated = [...type4AddedItems];
    updated[index][field] = value;
    setType4AddedItems(updated);
  };

  // PDF Functions
  const downloadPDFType1 = () => {
    if (!type1Result) return;
    const doc = new jsPDF();
    const { name } = type1Data;
    const r = type1Result;

    doc.setFontSize(16);
    doc.text(name || 'Silver Calculation', 15, 15);
    doc.setFontSize(12);
    doc.text('Metal Calculator Type 1 - Multi-Batch Purity Adjustment', 15, 25);

    const batchRows = r.batchDetails.map(b => [
      `Batch ${b.batchNumber}`,
      `${b.weight} g`,
      `${b.purity}%`,
      `${b.pureSilver} g`
    ]);

    autoTable(doc, {
      startY: 35,
      head: [['Batch', 'Weight', 'Purity', 'Pure Silver']],
      body: batchRows,
      theme: 'grid',
      margin: { left: 15, right: 15 }
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    
    const resultRows = [
      ['Total Weight (Current)', `${r.totalWeight} g`],
      ['Total Pure Silver (Current)', `${r.totalPureSilver} g`],
      ['Current Purity', `${r.currentPurity}%`],
      ['Target Purity', `${r.targetPurity}%`],
      ['', '']
    ];

    if (r.needCopper) {
      resultRows.push(
        ['Copper to Add', `${r.copperToAdd} g`],
        ['', ''],
        ['Final Total Pure Silver', `${r.finalTotalPure} g`],
        ['Final Total Weight', `${r.finalTotalWeight} g`],
        ['Final Purity', `${r.finalPurity}%`]
      );
    } else {
      resultRows.push(
        ['Pure Silver to Add', `${r.pureSilverToAdd} g`],
        ['', ''],
        ['Final Total Pure', `${r.finalTotalPure} g`],
        ['Final Total Weight', `${r.finalTotalWeight} g`],
        ['Final Purity', `${r.finalPurity}%`]
      );
    }

    autoTable(doc, {
      startY: finalY,
      head: [['Parameter', 'Value']],
      body: resultRows,
      theme: 'grid',
      margin: { left: 15, right: 15 }
    });

    doc.save((name || 'silver-calculation-type1') + '.pdf');
  };

  const downloadPDFType2 = () => {
    if (!type2Result) return;
    const doc = new jsPDF();
    const { pureSilverWeight, targetPurity, name } = type2Data;
    const r = type2Result;

    doc.setFontSize(16);
    doc.text(name || 'Silver Calculation', 15, 15);
    doc.setFontSize(12);
    doc.text('Metal Calculator Type 2 - Dilution', 15, 25);

    const columns = [{ header: 'Field', dataKey: 'field' }, { header: 'Value', dataKey: 'value' }];

    const rows = [
      { field: 'Pure Silver Weight (g)', value: pureSilverWeight },
      { field: 'Target Purity (%)', value: targetPurity },
      { field: 'Final Total Mass (g)', value: r.finalTotalMass },
      { field: 'Copper/Filler to Add (g)', value: r.copperToAdd }
    ];

    autoTable(doc, {
      startY: 30,
      head: [columns.map(c => c.header)],
      body: rows.map(row => [row.field, row.value]),
      theme: 'grid',
      margin: { left: 15, right: 15 }
    });

    doc.save((name || 'silver-calculation-type2') + '.pdf');
  };

  const downloadPDFType3 = () => {
    if (!type3Result) return;
    const doc = new jsPDF();
    const { pureSilverWeight, targetPurity, name } = type3Data;
    const r = type3Result;
    const purityVal = parseFloat(r.targetPurity) || parseFloat(targetPurity) || 0;

    const totalAddedWeight = type3AddedItems.reduce((sum, item) => sum + (parseFloat(item.weight) || 0), 0);
    const totalAddedFine = totalAddedWeight * (purityVal / 100);
    const calculatedBatchWeight = parseFloat(r.finalMixMass) || 0;
    const calculatedBatchFine = calculatedBatchWeight * (purityVal / 100);
    const grandTotalWeight = calculatedBatchWeight + totalAddedWeight;
    const grandTotalFine = calculatedBatchFine + totalAddedFine;

    doc.setFontSize(16);
    doc.text(name || 'Silver Calculation', 15, 15);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Dak Mel (${r.targetPurity}%) Calculation & Combined Silver Report | Date: ${new Date().toLocaleDateString('en-IN')}`, 15, 23);
    doc.setTextColor(0);

    // Section 1: Calculation Details
    doc.setFontSize(12);
    doc.text('1. Calculation Details (Newly Prepared Batch)', 15, 32);

    const calcRows = [
      ['Initial Pure Silver Weight', `${r.pureSilver} g`],
      ['Target Purity', `${r.targetPurity}%`],
      ['Total Mass to Add', `${r.additionNeeded} g`],
      ['Jast to Add (50%)', `${r.jastToAdd} g`],
      ['Copper to Add (50%)', `${r.copperToAdd} g`],
      ['Calculated Batch Weight', `${r.finalMixMass} g`],
      ['Calculated Batch Fine Silver', `${calculatedBatchFine.toFixed(3)} g`]
    ];

    autoTable(doc, {
      startY: 36,
      head: [['Parameter', 'Value']],
      body: calcRows,
      theme: 'grid',
      margin: { left: 15, right: 15 },
      headStyles: { fillColor: [88, 28, 135] }
    });

    let currentY = doc.lastAutoTable.finalY + 10;

    // Section 2: Added Existing Silver of Same Purity (if any)
    const validAddedItems = type3AddedItems.filter(item => parseFloat(item.weight) > 0);
    if (validAddedItems.length > 0) {
      doc.setFontSize(12);
      doc.text(`2. Existing Silver Added (Same Purity: ${r.targetPurity}%)`, 15, currentY);

      const addedRows = validAddedItems.map((item, idx) => {
        const w = parseFloat(item.weight) || 0;
        const f = w * (purityVal / 100);
        return [
          item.description || `Item ${idx + 1}`,
          `${w.toFixed(3)} g`,
          `${r.targetPurity}%`,
          `${f.toFixed(3)} g`
        ];
      });

      autoTable(doc, {
        startY: currentY + 4,
        head: [['Item / Note', 'Weight (g)', 'Purity (%)', 'Fine Silver (g)']],
        body: addedRows,
        foot: [['Total Added Existing Silver', `${totalAddedWeight.toFixed(3)} g`, `${r.targetPurity}%`, `${totalAddedFine.toFixed(3)} g`]],
        theme: 'grid',
        margin: { left: 15, right: 15 },
        headStyles: { fillColor: [67, 56, 202] },
        footStyles: { fillColor: [238, 242, 255], textColor: [49, 46, 129], fontStyle: 'bold' }
      });

      currentY = doc.lastAutoTable.finalY + 10;
    }

    // Section 3: Final Combined Total Silver (+ of Both)
    doc.setFontSize(12);
    doc.text('3. Final Combined Total Silver (+ of Both)', 15, currentY);

    const grandTotalRows = [
      ['1. Calculated Batch Silver', `${calculatedBatchWeight.toFixed(3)} g`, `${r.targetPurity}%`, `${calculatedBatchFine.toFixed(3)} g`],
      ['2. Added Existing Silver', `${totalAddedWeight.toFixed(3)} g`, `${r.targetPurity}%`, `${totalAddedFine.toFixed(3)} g`],
      ['FINAL COMBINED SILVER', `${grandTotalWeight.toFixed(3)} g`, `${r.targetPurity}%`, `${grandTotalFine.toFixed(3)} g`]
    ];

    autoTable(doc, {
      startY: currentY + 4,
      head: [['Component', 'Total Weight (g)', 'Tounch / Purity (%)', 'Total Fine Silver (g)']],
      body: grandTotalRows,
      theme: 'grid',
      margin: { left: 15, right: 15 },
      headStyles: { fillColor: [21, 128, 61] },
      bodyStyles: { fontSize: 10 },
      didParseCell: function(data) {
        if (data.row.index === 2) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [20, 83, 45];
        }
      }
    });

    doc.save((name || 'silver-calculation-type3') + '.pdf');
  };

  const downloadPDFType4 = () => {
    if (!type4Result) return;
    const doc = new jsPDF();
    const { name } = type4Data;
    const r = type4Result;

    const totalAddedWeight = type4AddedItems.reduce((sum, item) => sum + (parseFloat(item.weight) || 0), 0);
    const totalAddedFine = totalAddedWeight * 0.37;
    const calculatedBatchWeight = parseFloat(r.finalWeight) || 0;
    const calculatedBatchFine = calculatedBatchWeight * 0.37;
    const grandTotalWeight = calculatedBatchWeight + totalAddedWeight;
    const grandTotalFine = calculatedBatchFine + totalAddedFine;

    doc.setFontSize(16);
    doc.text(name || 'Silver Calculation', 15, 15);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Dakh Mel 37% Calculation & Combined Silver Report | Date: ${new Date().toLocaleDateString('en-IN')}`, 15, 23);
    doc.setTextColor(0);

    // Section 1: Calculation Details
    doc.setFontSize(12);
    doc.text('1. Calculation Details (Newly Prepared Batch)', 15, 32);

    const calcRows = [
      ['Input Silver Weight', `${r.inputWeight} g`],
      ['Input Tounch', `${r.inputTounch}%`],
      ['Input Fine Silver', `${r.inputFine} g`],
      ['Step 1 (Adjust to 52%) - Pure Silver to Add', `${r.pureSilverToAdd} g`],
      ['Step 1 (Adjust to 52%) - Copper to Add', `${r.copperToAdd} g`],
      ['Weight after Step 1', `${r.weightAfterStep1} g`],
      ['Step 2 (Convert to 37% Dakh Mel) - Jast to Add (70%)', `${r.jastToAdd} g`],
      ['Step 2 (Convert to 37% Dakh Mel) - KDM to Add (30%)', `${r.kdmToAdd} g`],
      ['Calculated Batch Final Weight', `${r.finalWeight} g`],
      ['Calculated Batch Purity', `${r.finalPurity}%`],
      ['Calculated Batch Fine Silver', `${calculatedBatchFine.toFixed(3)} g`]
    ];

    autoTable(doc, {
      startY: 36,
      head: [['Parameter', 'Value']],
      body: calcRows,
      theme: 'grid',
      margin: { left: 15, right: 15 },
      headStyles: { fillColor: [190, 24, 93] }
    });

    let currentY = doc.lastAutoTable.finalY + 10;

    // Section 2: Added Existing Silver (if any)
    const validAddedItems = type4AddedItems.filter(item => parseFloat(item.weight) > 0);
    if (validAddedItems.length > 0) {
      doc.setFontSize(12);
      doc.text('2. Existing Silver Added (Same Purity: 37%)', 15, currentY);

      const addedRows = validAddedItems.map((item, idx) => {
        const w = parseFloat(item.weight) || 0;
        const f = w * 0.37;
        return [
          item.description || `Item ${idx + 1}`,
          `${w.toFixed(2)} g`,
          '37.00%',
          `${f.toFixed(3)} g`
        ];
      });

      autoTable(doc, {
        startY: currentY + 4,
        head: [['Item / Note', 'Weight (g)', 'Purity (%)', 'Fine Silver (g)']],
        body: addedRows,
        foot: [['Total Added Existing Silver', `${totalAddedWeight.toFixed(2)} g`, '37.00%', `${totalAddedFine.toFixed(3)} g`]],
        theme: 'grid',
        margin: { left: 15, right: 15 },
        headStyles: { fillColor: [147, 51, 234] },
        footStyles: { fillColor: [243, 232, 255], textColor: [88, 28, 135], fontStyle: 'bold' }
      });

      currentY = doc.lastAutoTable.finalY + 10;
    }

    // Section 3: Final Combined Total Silver (+ of Both)
    doc.setFontSize(12);
    doc.text('3. Final Combined Total Silver (+ of Both)', 15, currentY);

    const grandTotalRows = [
      ['1. Calculated Batch Silver', `${calculatedBatchWeight.toFixed(2)} g`, `${r.finalPurity}%`, `${calculatedBatchFine.toFixed(3)} g`],
      ['2. Existing Added Silver', `${totalAddedWeight.toFixed(2)} g`, '37.00%', `${totalAddedFine.toFixed(3)} g`],
      ['FINAL COMBINED SILVER', `${grandTotalWeight.toFixed(2)} g`, '37.00%', `${grandTotalFine.toFixed(3)} g`]
    ];

    autoTable(doc, {
      startY: currentY + 4,
      head: [['Component', 'Total Weight (g)', 'Tounch / Purity (%)', 'Total Fine Silver (g)']],
      body: grandTotalRows,
      theme: 'grid',
      margin: { left: 15, right: 15 },
      headStyles: { fillColor: [21, 128, 61] },
      bodyStyles: { fontSize: 10 },
      didParseCell: function(data) {
        if (data.row.index === 2) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [20, 83, 45];
        }
      }
    });

    doc.save((name || 'silver-calculation-type4') + '.pdf');
  };

  const totals = calculateTotals();

  // Type 3 Combined Totals (Calculated Batch + Added Existing Silver of Same Purity)
  const totalType3AddedWeight = type3AddedItems.reduce((sum, item) => sum + (parseFloat(item.weight) || 0), 0);
  const targetPurityNum3 = parseFloat(type3Result?.targetPurity || type3Data.targetPurity || 0);
  const totalType3AddedFine = totalType3AddedWeight * (targetPurityNum3 / 100);
  const calculatedType3Weight = parseFloat(type3Result?.finalMixMass) || 0;
  const calculatedType3Fine = calculatedType3Weight * (targetPurityNum3 / 100);
  const grandTotalType3Weight = calculatedType3Weight + totalType3AddedWeight;
  const grandTotalType3Fine = calculatedType3Fine + totalType3AddedFine;

  // Type 4 Combined Totals (Calculated Batch + Added Existing Silver of 37% Purity)
  const totalType4AddedWeight = type4AddedItems.reduce((sum, item) => sum + (parseFloat(item.weight) || 0), 0);
  const totalType4AddedFine = totalType4AddedWeight * 0.37;
  const calculatedType4Weight = parseFloat(type4Result?.finalWeight) || 0;
  const calculatedType4Fine = calculatedType4Weight * 0.37;
  const grandTotalType4Weight = calculatedType4Weight + totalType4AddedWeight;
  const grandTotalType4Fine = calculatedType4Fine + totalType4AddedFine;

  return (
    <RegularDashboard>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">Metal Calculator</h1>

        {/* Calculator Type Selector */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <button
            onClick={() => setCalculatorType('type1')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              calculatorType === 'type1'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Mel 
          </button>
          <button
            onClick={() => setCalculatorType('type2')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                calculatorType === 'type2'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            >
            Gut Mel(Only Fine)
            </button>

          <button
            onClick={() => setCalculatorType('type3')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              calculatorType === 'type3'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Dak Mel (50,62.5,72.5)
          </button>

          <button
            onClick={() => setCalculatorType('type4')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              calculatorType === 'type4'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Dakh Mel 37
          </button>
        </div>

        {/* Type 1 - Multi-Batch Purity Adjustment */}
        {calculatorType === 'type1' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-4 text-indigo-700">
              Mel 
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Calculate whether to add pure silver or copper to multiple batches to reach target purity
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name / Note</label>
                <input
                  type="text"
                  value={type1Data.name}
                  onChange={(e) => setType1Data({ ...type1Data, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter calculation name"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">Silver Batches</label>
                  <button
                    type="button"
                    onClick={addBatch}
                    className="px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                  >
                    + Add Batch
                  </button>
                </div>

                <div className="space-y-3">
                  {type1Data.batches.map((batch, index) => (
                    <div key={index} className="flex gap-3 items-center border p-3 rounded-lg bg-gray-50">
                      <div className="flex-1">
                        <label className="block text-xs mb-1">Batch {index + 1} Weight (g)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={batch.weight}
                          onChange={(e) => handleBatchChange(index, 'weight', e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                          placeholder="e.g., 10000"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs mb-1">Purity (%)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={batch.purity}
                          onChange={(e) => handleBatchChange(index, 'purity', e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                          placeholder="e.g., 28"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs mb-1">Fine (g)</label>
                        <input
                          type="text"
                          value={calculateFine(batch.weight, batch.purity)}
                          readOnly
                          className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                          placeholder="Auto"
                        />
                      </div>
                      {type1Data.batches.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBatch(index)}
                          className="px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 mt-5"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}

                  {/* Totals Row */}
                  <div className="flex gap-3 items-center border-2 border-indigo-300 p-3 rounded-lg bg-indigo-50">
                    <div className="flex-1">
                      <label className="block text-xs mb-1 font-bold text-indigo-800">Total Weight (g)</label>
                      <input
                        type="text"
                        value={totals.totalWeight}
                        readOnly
                        className="w-full px-3 py-2 border rounded-lg bg-indigo-100 text-indigo-900 font-bold cursor-not-allowed"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs mb-1 font-bold text-indigo-800">Total Purity (%)</label>
                      <input
                        type="text"
                        value={totals.totalPurity}
                        readOnly
                        className="w-full px-3 py-2 border rounded-lg bg-indigo-100 text-indigo-900 font-bold cursor-not-allowed"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs mb-1 font-bold text-indigo-800">Total Fine (g)</label>
                      <input
                        type="text"
                        value={totals.totalFine}
                        readOnly
                        className="w-full px-3 py-2 border rounded-lg bg-indigo-100 text-indigo-900 font-bold cursor-not-allowed"
                      />
                    </div>
                    <div className="flex-1"></div> {/* Spacer for alignment */}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Target Purity (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={type1Data.targetPurity}
                  onChange={(e) => setType1Data({ ...type1Data, targetPurity: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., 52"
                />
              </div>

              <button
                onClick={calculateType1}
                className="w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 font-semibold"
              >
                Calculate Type 1
              </button>

              {type1Result && (
                <div className="mt-6 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200">
                  <h4 className="font-bold text-lg mb-4 text-indigo-800"><BarChart3 className="w-4 h-4 inline-block" /> Results:</h4>

                  <div className="bg-white p-4 rounded-lg mb-4 border-l-4 border-orange-500">
                    <h5 className="font-semibold text-sm mb-2 text-gray-700">Current Status:</h5>
                    <div className="space-y-1 text-sm">
                      <p>Total Weight: <strong>{type1Result.totalWeight} g</strong></p>
                      <p>Total Pure Silver: <strong className="text-orange-600">{type1Result.totalPureSilver} g</strong></p>
                      <p>Current Purity: <strong className="text-orange-600">{type1Result.currentPurity}%</strong></p>
                    </div>
                  </div>

                  {type1Result.needCopper ? (
                    // Show Copper Addition (Type 1 Logic)
                    <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-6 rounded-lg border-2 border-orange-500">
                      <h5 className="font-bold text-lg mb-2 text-orange-800"><CircleDot className="w-4 h-4 inline-block" /> Required Addition:</h5>
                      <p className="text-2xl font-bold text-orange-700 mb-2">
                        Add {type1Result.copperToAdd} g of Copper
                      </p>
                      <div className="text-sm space-y-1 text-gray-700">
                        <p>Target Purity: <strong>{type1Result.targetPurity}%</strong></p>
                        <p className="text-xs text-orange-600 italic mt-2">
                          (Current purity is higher than target - dilution needed)
                        </p>
                        <p>Final Total Pure Silver: <strong>{type1Result.finalTotalPure} g</strong></p>
                        <p>Final Total Weight: <strong>{type1Result.finalTotalWeight} g</strong></p>
                        <p>Final Purity: <strong className="text-orange-600">{type1Result.finalPurity}%</strong> <Check className="w-4 h-4 inline-block" /></p>
                      </div>
                    </div>
                  ) : (
                    // Show Pure Silver Addition (Original Type 4 Logic)
                    <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-6 rounded-lg border-2 border-green-500">
                      <h5 className="font-bold text-lg mb-2 text-green-800"><Check className="w-4 h-4 inline-block" /> Required Addition:</h5>
                      <p className="text-2xl font-bold text-green-700 mb-2">
                        Add {type1Result.pureSilverToAdd} g of Pure Silver (100%)
                      </p>
                      <div className="text-sm space-y-1 text-gray-700">
                        <p>Target Purity: <strong>{type1Result.targetPurity}%</strong></p>
                        <p>Final Total Pure: <strong>{type1Result.finalTotalPure} g</strong></p>
                        <p>Final Total Weight: <strong>{type1Result.finalTotalWeight} g</strong></p>
                        <p>Final Purity: <strong className="text-green-600">{type1Result.finalPurity}%</strong> <Check className="w-4 h-4 inline-block" /></p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={downloadPDFType1}
                    className="mt-4 w-full px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <FileText className="w-4 h-4 inline-block" /> Download PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Type 2 */}
        {calculatorType === 'type2' && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">
              Gut Mel 
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Convert 100% pure silver to a lower purity by adding copper/filler
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={type2Data.name}
                  onChange={(e) => setType2Data({ ...type2Data, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter a name or note"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Pure Silver Weight (g)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={type2Data.pureSilverWeight}
                  onChange={(e) => setType2Data({ ...type2Data, pureSilverWeight: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., 500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Target Purity (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={type2Data.targetPurity}
                  onChange={(e) => setType2Data({ ...type2Data, targetPurity: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., 38"
                  required
                />
              </div>
            </div>

            <button
              onClick={calculateType2}
              className="px-6 py-2 bg-purple-900 text-white rounded-lg hover:bg-purple-800 transition-colors"
            >
              Calculate
            </button>

            {/* Results */}
            {type2Result && (
              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <h4 className="font-bold text-lg mb-3">Results:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Pure Silver Weight:</span>
                    <span className="text-purple-700 font-bold">{type2Result.pureSilver} g</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Target Purity:</span>
                    <span className="text-purple-700 font-bold">{type2Result.targetPurity}%</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Final Total Mass:</span>
                    <span className="text-purple-700 font-bold">{type2Result.finalTotalMass} g</span>
                  </div>
                </div>

                <div className="col-span-2 flex flex-col items-center justify-center my-4">
                  <div className="w-full p-6 bg-yellow-300 border-2 border-yellow-600 rounded-xl shadow-lg flex flex-col items-center">
                    <span className="text-lg font-semibold text-yellow-900 mb-2">
                      <CircleDot className="w-4 h-4 inline-block" /> Required Copper/Filler to Add
                    </span>
                    <span className="text-3xl font-extrabold text-yellow-800 tracking-wide">
                      {type2Result.copperToAdd} g
                    </span>
                    <span className="block font-medium text-yellow-700 mt-1">
                      (Add this to achieve {type2Result.targetPurity}% purity)
                    </span>
                  </div>
                </div>

                <button
                  onClick={downloadPDFType2}
                  className="ml-4 px-6 py-2 mt-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Download PDF
                </button>
              </div>
            )}
          </div>
        )}

        {/* Type 3 */}
        {calculatorType === 'type3' && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">
              Dak Mel (50,62.5,72.5)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={type3Data.name}
                  onChange={(e) => setType3Data({ ...type3Data, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter a name or note"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Pure Silver Weight (g)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={type3Data.pureSilverWeight}
                  onChange={e => setType3Data({ ...type3Data, pureSilverWeight: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., 500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Target Purity (%)
                </label>
                <select
                  value={type3Data.targetPurity}
                  onChange={e => setType3Data({ ...type3Data, targetPurity: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="50">50%</option>
                  <option value="62.5">62.5%</option>
                  <option value="72.5">72.5%</option>
                </select>
              </div>
            </div>

            {/* Add Existing Silver of Same Purity */}
            <div className="mb-6 p-5 bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h5 className="font-bold text-base text-purple-900 flex items-center gap-2">
                    <span><Plus className="w-4 h-4 inline-block" /></span> Add Existing Silver ({type3Data.targetPurity || '62.5'}% Purity)
                  </h5>
                  <p className="text-xs text-gray-600">
                    If you already have silver of this same {type3Data.targetPurity || '62.5'}% purity, add it here to combine with calculated batch.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addType3Item}
                  className="px-3 py-1.5 bg-purple-700 text-white text-xs font-semibold rounded-lg hover:bg-purple-800 transition shadow-sm"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-2 mb-3">
                {type3AddedItems.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-white p-2.5 rounded-lg border border-gray-200">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateType3Item(idx, 'description', e.target.value)}
                      placeholder={`Item ${idx + 1} Note`}
                      className="w-1/3 px-3 py-1.5 text-sm border rounded focus:ring-2 focus:ring-purple-400"
                    />
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="number"
                        step="0.001"
                        value={item.weight}
                        onChange={(e) => updateType3Item(idx, 'weight', e.target.value)}
                        placeholder="Weight (g)"
                        className="flex-1 px-3 py-1.5 text-sm border rounded focus:ring-2 focus:ring-purple-400 font-medium"
                      />
                      <span className="text-xs font-bold px-2 py-1 bg-purple-100 text-purple-800 rounded">
                        {type3Data.targetPurity || '62.5'}%
                      </span>
                      <span className="text-xs text-gray-500 w-28 text-right font-medium">
                        Fine: {((parseFloat(item.weight) || 0) * (parseFloat(type3Data.targetPurity || 62.5) / 100)).toFixed(3)}g
                      </span>
                    </div>
                    {type3AddedItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeType3Item(idx)}
                        className="text-red-500 hover:text-red-700 text-sm font-bold px-2"
                        title="Remove item"
                      >
                        <X className="w-4 h-4 inline-block" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {totalType3AddedWeight > 0 && (
                <div className="text-right text-xs font-bold text-purple-900 pr-2">
                  Total Added Silver: {totalType3AddedWeight.toFixed(3)} g | Fine: {totalType3AddedFine.toFixed(3)} g
                </div>
              )}
            </div>

            <button
              onClick={calculateType3}
              className="px-6 py-2.5 bg-purple-900 text-white rounded-lg hover:bg-purple-800 transition-colors font-semibold shadow"
            >
              Calculate
            </button>
            {type3Result && (
              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <h4 className="font-bold text-lg mb-3">Results:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Initial Silver:</span>
                    <span className="text-purple-700 font-bold">{type3Result.pureSilver}g</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Target Purity:</span>
                    <span className="text-purple-700 font-bold">{type3Result.targetPurity}%</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Final Mixture Mass:</span>
                    <span className="text-purple-700 font-bold">{type3Result.finalMixMass}g</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="font-medium">Total Mass to Add:</span>
                    <span className="text-purple-700 font-bold">{type3Result.additionNeeded}g</span>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="w-full p-4 bg-yellow-100 border-2 border-yellow-600 rounded-xl shadow flex flex-col items-center">
                    <span className="text-lg font-semibold text-yellow-900 mb-1">Jast to Add</span>
                    <span className="text-xl font-bold text-yellow-800">{type3Result.jastToAdd}g</span>
                    <span className="block font-medium text-yellow-700 mt-1">50% of added mass</span>
                  </div>
                  <div className="w-full p-4 bg-orange-100 border-2 border-orange-600 rounded-xl shadow flex flex-col items-center">
                    <span className="text-lg font-semibold text-orange-900 mb-1">Copper to Add</span>
                    <span className="text-xl font-bold text-orange-800">{type3Result.copperToAdd}g</span>
                    <span className="block font-medium text-orange-700 mt-1">50% of added mass</span>
                  </div>
                </div>

                {/* Combined Total Summary Card */}
                <div className="mt-6 bg-white p-4 rounded-xl border-2 border-purple-500 shadow-md">
                  <h6 className="font-bold text-sm text-purple-950 mb-3 border-b pb-1 flex justify-between items-center">
                    <span><BarChart3 className="w-4 h-4 inline-block" /> Final Total Silver (+ of Both)</span>
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded font-bold">
                      Tounch: {type3Result.targetPurity}%
                    </span>
                  </h6>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div className="p-2.5 bg-gray-50 rounded-lg border">
                      <span className="text-xs text-gray-500 block">1. Calculated Batch:</span>
                      <strong className="text-base text-gray-800">{type3Result.finalMixMass} g</strong>
                      <span className="text-xs text-gray-500 block">Fine: {(parseFloat(type3Result.finalMixMass) * (parseFloat(type3Result.targetPurity) / 100)).toFixed(3)} g</span>
                    </div>
                    <div className="p-2.5 bg-purple-50 rounded-lg border border-purple-200">
                      <span className="text-xs text-purple-700 block">2. Added Existing Silver:</span>
                      <strong className="text-base text-purple-800">{totalType3AddedWeight.toFixed(3)} g</strong>
                      <span className="text-xs text-purple-600 block">Fine: {totalType3AddedFine.toFixed(3)} g</span>
                    </div>
                    <div className="p-2.5 bg-green-50 rounded-lg border-2 border-green-500">
                      <span className="text-xs font-bold text-green-700 block">3. Combined Total Silver:</span>
                      <strong className="text-lg text-green-700 block">{grandTotalType3Weight.toFixed(3)} g</strong>
                      <span className="text-xs font-bold text-green-800 block">Total Fine: {grandTotalType3Fine.toFixed(3)} g</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={downloadPDFType3}
                  className="w-full px-6 py-3 mt-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow">
                  <FileText className="w-4 h-4 inline-block" /> Download PDF (With All Details & Total Silver)
                </button>
              </div>
            )}
          </div>
        )}

        {/* Type 4 - Dakh Mel 37 */}
        {calculatorType === 'type4' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-4 text-pink-700">
              Dakh Mel 37
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Convert silver to 37% purity (Dakh Mel) via 52% intermediate step
            </p>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name / Note</label>
                  <input
                    type="text"
                    value={type4Data.name}
                    onChange={(e) => setType4Data({ ...type4Data, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    placeholder="Enter calculation name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Silver Weight (g)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={type4Data.silverWeight}
                    onChange={(e) => setType4Data({ ...type4Data, silverWeight: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    placeholder="e.g., 10000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Tounch (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={type4Data.tounch}
                    onChange={(e) => setType4Data({ ...type4Data, tounch: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pink-500"
                    placeholder="e.g., 28"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Fine (g)</label>
                  <input
                    type="text"
                    value={calculateType4Fine()}
                    readOnly
                    className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                    placeholder="Auto-calculated"
                  />
                </div>
              </div>

              {/* Add Existing Silver (37% Purity) */}
              <div className="p-5 bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-pink-200 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h5 className="font-bold text-base text-pink-900 flex items-center gap-2">
                      <span><Plus className="w-4 h-4 inline-block" /></span> Add Existing Silver (37% Purity)
                    </h5>
                    <p className="text-xs text-gray-600">
                      If you already have silver of this same 37% purity, add it here to combine with calculated batch.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addType4Item}
                    className="px-3 py-1.5 bg-pink-700 text-white text-xs font-semibold rounded-lg hover:bg-pink-800 transition shadow-sm"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-2 mb-3">
                  {type4AddedItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-white p-2.5 rounded-lg border border-gray-200">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateType4Item(idx, 'description', e.target.value)}
                        placeholder={`Item ${idx + 1} Note`}
                        className="w-1/3 px-3 py-1.5 text-sm border rounded focus:ring-2 focus:ring-pink-400"
                      />
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="number"
                          step="0.01"
                          value={item.weight}
                          onChange={(e) => updateType4Item(idx, 'weight', e.target.value)}
                          placeholder="Weight (g)"
                          className="flex-1 px-3 py-1.5 text-sm border rounded focus:ring-2 focus:ring-pink-400 font-medium"
                        />
                        <span className="text-xs font-bold px-2 py-1 bg-pink-100 text-pink-800 rounded">
                          37.00%
                        </span>
                        <span className="text-xs text-gray-500 w-28 text-right font-medium">
                          Fine: {((parseFloat(item.weight) || 0) * 0.37).toFixed(3)}g
                        </span>
                      </div>
                      {type4AddedItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeType4Item(idx)}
                          className="text-red-500 hover:text-red-700 text-sm font-bold px-2"
                          title="Remove item"
                        >
                          <X className="w-4 h-4 inline-block" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {totalType4AddedWeight > 0 && (
                  <div className="text-right text-xs font-bold text-pink-900 pr-2">
                    Total Added Silver: {totalType4AddedWeight.toFixed(2)} g | Fine: {totalType4AddedFine.toFixed(3)} g
                  </div>
                )}
              </div>

              <button
                onClick={calculateType4}
                className="w-full px-4 py-3 bg-gradient-to-r from-pink-600 to-pink-700 text-white rounded-lg hover:from-pink-700 hover:to-pink-800 font-semibold shadow"
              >
                Calculate Type 4
              </button>

              {type4Result && (
                <div className="mt-6 p-6 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border-2 border-pink-200">
                  <h4 className="font-bold text-lg mb-4 text-pink-800"><BarChart3 className="w-4 h-4 inline-block" /> Results:</h4>

                  {/* Step 1: Adjust to 52% */}
                  <div className="bg-white p-4 rounded-lg mb-4 border-l-4 border-blue-500">
                    <h5 className="font-semibold text-sm mb-2 text-gray-700">Step 1: Adjust to 52% Purity</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Pure Silver to Add:</span>
                        <strong className={parseFloat(type4Result.pureSilverToAdd) > 0 ? 'text-green-600' : 'text-gray-400'}>
                          {type4Result.pureSilverToAdd} g
                          {parseFloat(type4Result.pureSilverToAdd) === 0 && ' (Not needed)'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Copper to Add:</span>
                        <strong className={parseFloat(type4Result.copperToAdd) > 0 ? 'text-orange-600' : 'text-gray-400'}>
                          {type4Result.copperToAdd} g
                          {parseFloat(type4Result.copperToAdd) === 0 && ' (Not needed)'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Convert to 37% */}
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg mb-4 border-2 border-yellow-400">
                    <h5 className="font-semibold text-sm mb-3 text-gray-700">Step 2: Convert to 37% Purity (Dakh Mel)</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-yellow-100 p-3 rounded-lg border border-yellow-400">
                        <div className="text-xs text-yellow-800 mb-1">Jast to Add (70%)</div>
                        <div className="text-xl font-bold text-yellow-900">{type4Result.jastToAdd} g</div>
                      </div>
                      <div className="bg-orange-100 p-3 rounded-lg border border-orange-400">
                        <div className="text-xs text-orange-800 mb-1">KDM to Add (30%)</div>
                        <div className="text-xl font-bold text-orange-900">{type4Result.kdmToAdd} g</div>
                      </div>
                    </div>
                  </div>

                  {/* Final Status */}
                  <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-lg border-2 border-green-500">
                    <h5 className="font-semibold text-sm mb-2 text-green-800">Calculated Batch Status:</h5>
                    <div className="space-y-1 text-sm">
                      <p>Calculated Batch Weight: <strong className="text-green-700">{type4Result.finalWeight} g</strong></p>
                      <p>Calculated Batch Purity: <strong className="text-green-700">{type4Result.finalPurity}%</strong> <Check className="w-4 h-4 inline-block" /></p>
                    </div>
                  </div>

                  {/* Combined Total Summary Card */}
                  <div className="mt-4 bg-white p-4 rounded-xl border-2 border-pink-500 shadow-md">
                    <h6 className="font-bold text-sm text-pink-950 mb-3 border-b pb-1 flex justify-between items-center">
                      <span><BarChart3 className="w-4 h-4 inline-block" /> Final Total Silver (+ of Both)</span>
                      <span className="text-xs bg-pink-100 text-pink-800 px-2 py-0.5 rounded font-bold">
                        Tounch: 37.00%
                      </span>
                    </h6>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div className="p-2.5 bg-gray-50 rounded-lg border">
                        <span className="text-xs text-gray-500 block">1. Calculated Batch:</span>
                        <strong className="text-base text-gray-800">{type4Result.finalWeight} g</strong>
                        <span className="text-xs text-gray-500 block">Fine: {(parseFloat(type4Result.finalWeight) * 0.37).toFixed(3)} g</span>
                      </div>
                      <div className="p-2.5 bg-pink-50 rounded-lg border border-pink-200">
                        <span className="text-xs text-pink-700 block">2. Added Existing Silver:</span>
                        <strong className="text-base text-pink-800">{totalType4AddedWeight.toFixed(2)} g</strong>
                        <span className="text-xs text-pink-600 block">Fine: {totalType4AddedFine.toFixed(3)} g</span>
                      </div>
                      <div className="p-2.5 bg-green-50 rounded-lg border-2 border-green-500">
                        <span className="text-xs font-bold text-green-700 block">3. Combined Total Silver:</span>
                        <strong className="text-lg text-green-700 block">{grandTotalType4Weight.toFixed(2)} g</strong>
                        <span className="text-xs font-bold text-green-800 block">Total Fine: {grandTotalType4Fine.toFixed(3)} g</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={downloadPDFType4}
                    className="mt-4 w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow"
                  >
                    <FileText className="w-4 h-4 inline-block" /> Download PDF (With All Details & Total Silver)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </RegularDashboard>
  );
};

export default MetalCalculator;
