import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from '../../components/Icon';
import jobsApi, {
  ChecklistItemStatus,
  EquipmentInspectionResponseItem,
  JobChecklistItem,
  JobPartSource,
  JobPartUsageItem,
  JobServicePartCatalogItem,
  ServiceInspectionTemplateItem,
} from '../../common/api/jobsApi';
import showNotification from '../../common/utils/notification';

interface JobChecklistInspectionCardProps {
  jobId: string;
}

const PART_SOURCES: { label: string; value: JobPartSource }[] = [
  { label: 'Tech Supplied', value: 'TECH_SUPPLIED' },
  { label: 'Customer', value: 'CUSTOMER_SUPPLIED' },
  { label: 'Warranty', value: 'WARRANTY' },
];

const JobChecklistInspectionCard: React.FC<JobChecklistInspectionCardProps> = ({ jobId }) => {
  const [loading, setLoading] = useState(true);

  // Checklist state
  const [checklist, setChecklist] = useState<JobChecklistItem[]>([]);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [issueDraftTask, setIssueDraftTask] = useState<string | null>(null);
  const [issueNote, setIssueNote] = useState('');
  const [savingTask, setSavingTask] = useState<string | null>(null);

  // Equipment inspection state
  const [inspectionTemplate, setInspectionTemplate] = useState<ServiceInspectionTemplateItem[]>([]);
  const [inspectionValues, setInspectionValues] = useState<Record<string, boolean | string>>({});
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [inspectionSaved, setInspectionSaved] = useState(false);
  const [savingInspection, setSavingInspection] = useState(false);

  // Parts state
  const [partsCatalog, setPartsCatalog] = useState<JobServicePartCatalogItem[]>([]);
  const [loggedParts, setLoggedParts] = useState<JobPartUsageItem[]>([]);
  const [showPartForm, setShowPartForm] = useState(false);
  const [selectedCatalogPart, setSelectedCatalogPart] = useState<JobServicePartCatalogItem | null>(null);
  const [customPartName, setCustomPartName] = useState('');
  const [partQty, setPartQty] = useState('1');
  const [partSource, setPartSource] = useState<JobPartSource>('TECH_SUPPLIED');
  const [savingPart, setSavingPart] = useState(false);

  const loadJobWorkflowData = useCallback(async () => {
    if (!jobId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [checklistRes, templateRes, inspectionRes, catalogRes, partsRes] = await Promise.all([
        jobsApi.getJobChecklist(jobId).catch(() => ({ success: false, data: undefined })),
        jobsApi.getEquipmentInspectionTemplate(jobId).catch(() => ({ success: false, data: undefined })),
        jobsApi.getEquipmentInspection(jobId).catch(() => ({ success: false, data: undefined })),
        jobsApi.getPartsCatalog(jobId).catch(() => ({ success: false, data: undefined })),
        jobsApi.getJobParts(jobId).catch(() => ({ success: false, data: undefined })),
      ]);

      if (checklistRes.success && checklistRes.data) {
        setChecklist(checklistRes.data.items || []);
        setAnsweredCount(checklistRes.data.answeredItems ?? 0);
        setTotalCount(checklistRes.data.totalItems ?? (checklistRes.data.items?.length || 0));
      }

      if (templateRes.success && Array.isArray(templateRes.data)) {
        const sorted = [...templateRes.data].sort((a, b) => a.sortOrder - b.sortOrder);
        setInspectionTemplate(sorted);
      }

      if (inspectionRes.success && inspectionRes.data) {
        setInspectionSaved(true);
        if (inspectionRes.data.notes) setInspectionNotes(inspectionRes.data.notes);
        if (Array.isArray(inspectionRes.data.responses)) {
          const map: Record<string, boolean | string> = {};
          inspectionRes.data.responses.forEach(r => {
            const key = r.itemId || r.label;
            map[key] = r.value;
          });
          setInspectionValues(map);
        }
      }

      if (catalogRes.success && Array.isArray(catalogRes.data)) {
        const sortedParts = [...catalogRes.data].sort((a, b) => a.sortOrder - b.sortOrder);
        setPartsCatalog(sortedParts);
      }

      if (partsRes.success && Array.isArray(partsRes.data)) {
        setLoggedParts(partsRes.data);
      }
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJobWorkflowData();
  }, [loadJobWorkflowData]);

  const handleChecklistUpdate = async (
    item: JobChecklistItem,
    status: ChecklistItemStatus,
    note?: string,
  ) => {
    if (status === 'ISSUE_FOUND' && (!note || !note.trim())) {
      setIssueDraftTask(item.taskName);
      setIssueNote(item.note || '');
      return;
    }

    try {
      setSavingTask(item.taskName);
      const res = await jobsApi.updateJobChecklistItem(jobId, item.taskName, {
        status,
        note: note?.trim() || undefined,
      });

      if (res.success && res.data) {
        setChecklist(prev => {
          const next = prev.map(c => (c.taskName === item.taskName ? res.data! : c));
          setAnsweredCount(next.filter(c => c.status !== 'PENDING').length);
          return next;
        });
        setIssueDraftTask(null);
        setIssueNote('');
      } else {
        showNotification(res.message || 'Failed to update checklist item', 'error');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Error updating checklist', 'error');
    } finally {
      setSavingTask(null);
    }
  };

  const handleSaveInspection = async () => {
    for (const field of inspectionTemplate) {
      const val = inspectionValues[field.id] ?? inspectionValues[field.label];
      if (field.isRequired && (val === undefined || val === '')) {
        showNotification(`Please complete required field: ${field.label}`, 'warning');
        return;
      }
    }

    const responses: EquipmentInspectionResponseItem[] = inspectionTemplate.map(field => ({
      itemId: field.id,
      label: field.label,
      value: inspectionValues[field.id] ?? inspectionValues[field.label] ?? '',
    }));

    try {
      setSavingInspection(true);
      const res = await jobsApi.reportEquipmentInspection(jobId, {
        responses,
        notes: inspectionNotes.trim() || undefined,
      });
      if (res.success) {
        setInspectionSaved(true);
        showNotification('Equipment inspection saved', 'success');
      } else {
        showNotification(res.message || 'Failed to save inspection', 'error');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Error saving inspection', 'error');
    } finally {
      setSavingInspection(false);
    }
  };

  const handleLogPart = async () => {
    const qty = parseInt(partQty, 10) || 1;
    const partName = selectedCatalogPart?.name || customPartName.trim();
    if (!partName) {
      showNotification('Select a part or enter a part name', 'warning');
      return;
    }

    try {
      setSavingPart(true);
      const res = await jobsApi.logJobPartUsage(jobId, {
        servicePartId: selectedCatalogPart?.id,
        partName: selectedCatalogPart ? undefined : partName,
        quantity: Math.max(1, qty),
        source: partSource,
        priceCharged:
          partSource === 'TECH_SUPPLIED' && selectedCatalogPart
            ? selectedCatalogPart.finalPrice * Math.max(1, qty)
            : 0,
      });

      if (res.success && res.data) {
        setLoggedParts(prev => [...prev, res.data!]);
        setSelectedCatalogPart(null);
        setCustomPartName('');
        setPartQty('1');
        setShowPartForm(false);
        showNotification('Spare part logged', 'success');
      } else {
        showNotification(res.message || 'Failed to log spare part', 'error');
      }
    } catch (err: any) {
      showNotification(err?.message || 'Error logging spare part', 'error');
    } finally {
      setSavingPart(false);
    }
  };

  if (loading) {
    return (
      <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 items-center">
        <ActivityIndicator size="small" color="#07522C" />
        <Text className="text-xs text-slate-500 mt-2">Loading job checklist & inspection...</Text>
      </View>
    );
  }

  return (
    <>
      {/* 1. Service Checklist Card */}
      {checklist.length > 0 && (
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Icon name="format-list-checks" size={18} color="#07522C" style={{ marginRight: 6 }} />
              <Text className="text-sm sm:text-base font-bold text-slate-900">Service Checklist</Text>
            </View>
            <View className="bg-emerald-100 px-2.5 py-0.5 rounded-full">
              <Text className="text-[11px] font-bold text-emerald-800">
                {answeredCount}/{totalCount} Done
              </Text>
            </View>
          </View>

          {checklist.map((item, idx) => {
            const isSaving = savingTask === item.taskName;
            const isDraftingIssue = issueDraftTask === item.taskName;
            return (
              <View
                key={item.taskId || item.taskName}
                className={`py-2.5 ${idx < checklist.length - 1 ? 'border-b border-slate-100' : ''}`}>
                <Text className="text-xs sm:text-sm font-semibold text-slate-800 mb-2">
                  {item.taskName}
                </Text>

                <View className="flex-row gap-2">
                  {([
                    { label: 'Done', status: 'DONE' as ChecklistItemStatus },
                    { label: 'Issue', status: 'ISSUE_FOUND' as ChecklistItemStatus },
                    { label: 'N/A', status: 'NOT_APPLICABLE' as ChecklistItemStatus },
                  ]).map(btn => {
                    const active = item.status === btn.status;
                    const activeStyle =
                      btn.status === 'ISSUE_FOUND'
                        ? 'bg-red-600 border-red-600'
                        : 'bg-brand-green border-brand-green';
                    return (
                      <TouchableOpacity
                        key={btn.status}
                        disabled={isSaving}
                        onPress={() => handleChecklistUpdate(item, btn.status)}
                        className={`px-3 py-1.5 rounded-lg border ${
                          active ? activeStyle : 'bg-slate-50 border-slate-200'
                        }`}>
                        <Text
                          className={`text-[11px] font-bold ${
                            active ? 'text-white' : 'text-slate-600'
                          }`}>
                          {btn.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                  {isSaving && <ActivityIndicator size="small" color="#07522C" />}
                </View>

                {item.status === 'ISSUE_FOUND' && item.note && !isDraftingIssue ? (
                  <Text className="text-[11px] text-red-700 mt-1.5">Note: {item.note}</Text>
                ) : null}

                {isDraftingIssue && (
                  <View className="mt-2 bg-red-50/70 border border-red-200 rounded-xl p-2.5">
                    <TextInput
                      value={issueNote}
                      onChangeText={setIssueNote}
                      placeholder="Describe the issue found..."
                      placeholderTextColor="#94A3B8"
                      className="bg-white border border-red-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 mb-2"
                    />
                    <View className="flex-row justify-end gap-2">
                      <TouchableOpacity
                        onPress={() => setIssueDraftTask(null)}
                        className="px-3 py-1 rounded-lg bg-white border border-slate-200">
                        <Text className="text-[11px] font-semibold text-slate-600">Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleChecklistUpdate(item, 'ISSUE_FOUND', issueNote)}
                        className="px-3 py-1 rounded-lg bg-red-600">
                        <Text className="text-[11px] font-bold text-white">Save Issue</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* 2. Pre-Service Equipment Inspection Form */}
      {inspectionTemplate.length > 0 && (
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Icon name="clipboard-check-outline" size={18} color="#07522C" style={{ marginRight: 6 }} />
              <Text className="text-sm sm:text-base font-bold text-slate-900">Equipment Inspection</Text>
            </View>
            {inspectionSaved && (
              <View className="bg-emerald-100 px-2.5 py-0.5 rounded-full">
                <Text className="text-[10px] font-bold text-emerald-800">Saved</Text>
              </View>
            )}
          </View>

          {inspectionTemplate.map(field => {
            const currentVal = inspectionValues[field.id] ?? inspectionValues[field.label];
            const isBoolean = field.fieldType?.toUpperCase() === 'BOOLEAN';
            const hasOptions = Array.isArray(field.options) && field.options.length > 0;

            return (
              <View key={field.id} className="mb-3">
                <Text className="text-xs font-semibold text-slate-700 mb-1.5">
                  {field.label}{field.isRequired ? ' *' : ''}
                </Text>

                {isBoolean ? (
                  <View className="flex-row gap-2">
                    {[
                      { label: 'Yes', value: true },
                      { label: 'No', value: false },
                    ].map(opt => {
                      const active = currentVal === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.label}
                          onPress={() =>
                            setInspectionValues(prev => ({ ...prev, [field.id]: opt.value }))
                          }
                          className={`px-4 py-1.5 rounded-lg border ${
                            active ? 'bg-brand-green border-brand-green' : 'bg-slate-50 border-slate-200'
                          }`}>
                          <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-slate-600'}`}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : hasOptions ? (
                  <View className="flex-row flex-wrap gap-2">
                    {field.options!.map(opt => {
                      const active = currentVal === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          onPress={() =>
                            setInspectionValues(prev => ({ ...prev, [field.id]: opt }))
                          }
                          className={`px-3 py-1.5 rounded-lg border ${
                            active ? 'bg-brand-green border-brand-green' : 'bg-slate-50 border-slate-200'
                          }`}>
                          <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-slate-600'}`}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <TextInput
                    value={typeof currentVal === 'string' ? currentVal : ''}
                    onChangeText={val =>
                      setInspectionValues(prev => ({ ...prev, [field.id]: val }))
                    }
                    placeholder={`Enter ${field.label}`}
                    placeholderTextColor="#94A3B8"
                    className="border border-slate-200 rounded-xl px-3 h-10 bg-slate-50 text-xs text-slate-900"
                  />
                )}
              </View>
            );
          })}

          <TextInput
            value={inspectionNotes}
            onChangeText={setInspectionNotes}
            placeholder="Inspection notes (optional)"
            placeholderTextColor="#94A3B8"
            className="border border-slate-200 rounded-xl px-3 h-10 bg-slate-50 text-xs text-slate-900 mb-3"
          />

          <TouchableOpacity
            disabled={savingInspection}
            onPress={handleSaveInspection}
            className="bg-brand-green h-10 rounded-xl items-center justify-center flex-row">
            {savingInspection && <ActivityIndicator size="small" color="#FFFFFF" className="mr-2" />}
            <Text className="text-white text-xs font-bold">
              {inspectionSaved ? 'Update Inspection' : 'Save Inspection'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 3. Spare Parts Used */}
      {(partsCatalog.length > 0 || loggedParts.length > 0) && (
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <Icon name="cog-outline" size={18} color="#07522C" style={{ marginRight: 6 }} />
              <Text className="text-sm sm:text-base font-bold text-slate-900">Parts Used</Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowPartForm(!showPartForm)}
              className="bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
              <Text className="text-[11px] font-bold text-brand-green">
                {showPartForm ? 'Close' : '+ Add Part'}
              </Text>
            </TouchableOpacity>
          </View>

          {loggedParts.map(p => (
            <View
              key={p.id}
              className="flex-row justify-between items-center py-2 border-b border-slate-100">
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-800">{p.partName}</Text>
                <Text className="text-[11px] text-slate-500">
                  Qty: {p.quantity} • {p.source.replace('_', ' ')}
                </Text>
              </View>
              <Text className="text-xs font-bold text-brand-green">₹{p.priceCharged}</Text>
            </View>
          ))}

          {showPartForm && (
            <View className="mt-3 pt-3 border-t border-slate-100">
              {partsCatalog.length > 0 && (
                <View className="flex-row flex-wrap gap-1.5 mb-2.5">
                  {partsCatalog.map(cp => {
                    const active = selectedCatalogPart?.id === cp.id;
                    return (
                      <TouchableOpacity
                        key={cp.id}
                        onPress={() => setSelectedCatalogPart(active ? null : cp)}
                        className={`px-2.5 py-1 rounded-lg border ${
                          active ? 'bg-brand-green border-brand-green' : 'bg-slate-50 border-slate-200'
                        }`}>
                        <Text className={`text-[11px] font-semibold ${active ? 'text-white' : 'text-slate-700'}`}>
                          {cp.name} (₹{cp.finalPrice})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {!selectedCatalogPart && (
                <TextInput
                  value={customPartName}
                  onChangeText={setCustomPartName}
                  placeholder="Custom part name"
                  placeholderTextColor="#94A3B8"
                  className="border border-slate-200 rounded-xl px-3 h-10 bg-slate-50 text-xs text-slate-900 mb-2"
                />
              )}

              <View className="flex-row gap-2 mb-2.5">
                {PART_SOURCES.map(src => {
                  const active = partSource === src.value;
                  return (
                    <TouchableOpacity
                      key={src.value}
                      onPress={() => setPartSource(src.value)}
                      className={`px-2.5 py-1 rounded-lg border ${
                        active ? 'bg-brand-green border-brand-green' : 'bg-slate-50 border-slate-200'
                      }`}>
                      <Text className={`text-[10px] font-bold ${active ? 'text-white' : 'text-slate-600'}`}>
                        {src.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View className="flex-row items-center gap-2">
                <TextInput
                  value={partQty}
                  onChangeText={v => setPartQty(v.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="Qty"
                  className="w-16 border border-slate-200 rounded-xl px-3 h-10 bg-slate-50 text-xs text-slate-900 text-center"
                />
                <TouchableOpacity
                  disabled={savingPart}
                  onPress={handleLogPart}
                  className="flex-1 bg-brand-green h-10 rounded-xl items-center justify-center flex-row">
                  {savingPart && <ActivityIndicator size="small" color="#FFFFFF" className="mr-2" />}
                  <Text className="text-white text-xs font-bold">Save Part</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </>
  );
};

export default JobChecklistInspectionCard;
