import React, { useState } from 'react';
import { api } from '../services/api';
import { useDemo } from '../context/DemoContext';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const SAMPLE_CSV = `order_id,return_id,sku,product_name,category,vendor_name,return_reason,fault_type,return_value,claimable_amount,deadline_hours,hub
ORD-991001,RET-6601,ELEC-SPK-BT,Spatial Hi-Res Bluetooth Speaker,Electronics,ABC Electronics,Manufacturing Defect,VENDOR_FAULT,8500,8500,18,BLR-Central-Hub
ORD-991002,RET-6602,HOME-BLND-X,Pro Multi-Speed Blender 1200W,Home Appliances,Nova Appliances,Defective Product,VENDOR_FAULT,6200,6200,48,DEL-North-Fulfillment
ORD-991003,RET-6603,MOB-FST-CHG,65W Dual Port Fast Charger,Mobile,Vertex Mobiles,Wrong Item,VENDOR_FAULT,2900,2900,36,BOM-West-Logistics
ORD-991004,RET-6604,COMP-M2-SSD,Gen4 NVMe Solid State Drive 2TB,Computing,TechNest Distribution,Damaged on Arrival,VENDOR_FAULT,14500,14500,12,HYD-South-Hub
ORD-991005,RET-6605,FASH-JKT-LTH,Winter Down Thermal Jacket,Fashion,UrbanCart Supplies,Changed Mind,CUSTOMER_FAULT,7800,0,96,MAA-Gateway`;

export const CsvImportModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { addToast, refreshSummary } = useDemo();
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  const parseCsv = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) {
      setValidationErrors(['CSV must contain a header row and at least one data row.']);
      setParsedRows([]);
      return;
    }

    const headers = lines[0].split(',').map((h) => h.trim());
    const required = ['order_id', 'sku', 'vendor_name', 'return_value'];
    const missing = required.filter((r) => !headers.includes(r));

    if (missing.length > 0) {
      setValidationErrors([`Missing mandatory columns: ${missing.join(', ')}`]);
      setParsedRows([]);
      return;
    }

    const rows: any[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const values = line.split(',').map((v) => v.trim());
      const row: any = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || '';
      });

      if (!row.sku || !row.order_id || !row.vendor_name) {
        errors.push(`Row ${i}: Missing mandatory field values`);
      } else if (isNaN(Number(row.return_value))) {
        errors.push(`Row ${i}: return_value must be numeric`);
      } else {
        rows.push(row);
      }
    }

    setValidationErrors(errors);
    setParsedRows(rows);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCsvText(e.target.value);
    parseCsv(e.target.value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setCsvText(content);
        parseCsv(content);
      };
      reader.readAsText(file);
    }
  };

  const loadSample = () => {
    setCsvText(SAMPLE_CSV);
    parseCsv(SAMPLE_CSV);
  };

  const handleImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);

    try {
      const res = await api.importReturns(parsedRows);
      addToast({
        type: 'success',
        title: 'Returns Imported Successfully',
        description: `Ingested ${res.importedCount} returns. Priority scores and deadline engines recalculated.`,
      });
      await refreshSummary();
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Import Failed', description: err.message });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[#0F172A] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Import Hub Returns Manifest (CSV)</h3>
              <p className="text-xs text-slate-400">
                Batch ingest warehouse returns for AI eligibility classification
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <label className="font-semibold uppercase tracking-wider text-slate-300">
              Upload CSV File or Paste Data
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 font-mono transition-colors text-[11px]"
              >
                Load Sample Manifest
              </button>
              <label className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition-colors text-[11px] flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
                Select File
                <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <textarea
            rows={6}
            value={csvText}
            onChange={handleTextChange}
            placeholder="Paste CSV rows with headers: order_id, return_id, sku, product_name, category, vendor_name, return_reason, fault_type, return_value, claimable_amount, deadline_hours, hub"
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-200 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
          />

          {validationErrors.length > 0 && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-600/50 text-rose-300 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>Validation Warnings ({validationErrors.length}):</span>
              </div>
              {validationErrors.slice(0, 3).map((err, i) => (
                <p key={i} className="text-[11px] pl-5 font-mono">{err}</p>
              ))}
            </div>
          )}

          {parsedRows.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-slate-300">
                  Preview Validated Records ({parsedRows.length})
                </span>
                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Ready to Commit
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-800 max-h-48">
                <table className="w-full text-left text-[11px] font-mono">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-2">Order</th>
                      <th className="p-2">SKU</th>
                      <th className="p-2">Vendor</th>
                      <th className="p-2">Fault Type</th>
                      <th className="p-2 text-right">Value (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-950/60 text-slate-300">
                    {parsedRows.map((r, i) => (
                      <tr key={i}>
                        <td className="p-2 text-amber-300 font-bold">{r.order_id}</td>
                        <td className="p-2">{r.sku}</td>
                        <td className="p-2">{r.vendor_name}</td>
                        <td className="p-2">{r.fault_type || 'VENDOR_FAULT'}</td>
                        <td className="p-2 text-right text-emerald-400 font-bold">
                          ₹{Number(r.return_value).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <span className="text-slate-400 text-xs">
            {parsedRows.length} valid returns ready for insertion.
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              disabled={parsedRows.length === 0 || importing}
              onClick={handleImport}
              className="px-5 py-2 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {importing ? 'Importing...' : `Confirm & Ingest ${parsedRows.length} Records`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
