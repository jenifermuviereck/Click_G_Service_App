import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../../components/Icon';
import UploadPickerModal, { PickedFile } from '../../components/UploadPickerModal';
import jobsApi, { ExtraWorkRequest } from '../../common/api/jobsApi';
import showNotification from '../../common/utils/notification';

interface ExtraWorkModalProps {
  visible: boolean;
  onClose: () => void;
  jobId: string;
  onUpdated?: (totalExtraAmount: number) => void;
}

const ExtraWorkModal: React.FC<ExtraWorkModalProps> = ({
  visible,
  onClose,
  jobId,
  onUpdated,
}) => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState<ExtraWorkRequest[]>([]);

  // Form state for create / edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [additionalCost, setAdditionalCost] = useState('');
  const [labourCharges, setLabourCharges] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'RAZORPAY' | 'DIRECT_UPI'>('CASH');
  const [customerNotes, setCustomerNotes] = useState('');

  // Collect direct payment modal/inline state
  const [collectingRequest, setCollectingRequest] = useState<ExtraWorkRequest | null>(null);
  const [collectMethod, setCollectMethod] = useState<'CASH' | 'DIRECT_UPI'>('CASH');
  const [paymentRef, setPaymentRef] = useState('');
  const [collectionNotes, setCollectionNotes] = useState('');

  // Upload target for receipt / evidence
  const [uploadContext, setUploadContext] = useState<{
    requestId: string;
    kind: 'receipt' | 'evidence';
  } | null>(null);

  const loadExtraWork = useCallback(async () => {
    if (!jobId) return;
    try {
      setLoading(true);
      const res = await jobsApi.listExtraWork(jobId);
      if (res.success && Array.isArray(res.data)) {
        setItems(res.data);
        const total = res.data
          .filter(x => x.status !== 'CANCELLED' && x.status !== 'REJECTED')
          .reduce((sum, x) => sum + Number(x.additionalCost || 0), 0);
        onUpdated?.(total);
      }
    } catch {
      // keep existing items
    } finally {
      setLoading(false);
    }
  }, [jobId, onUpdated]);

  useEffect(() => {
    if (visible && jobId) {
      loadExtraWork();
    }
  }, [visible, jobId, loadExtraWork]);

  const resetForm = () => {
    setEditingId(null);
    setDescription('');
    setAdditionalCost('');
    setLabourCharges('');
    setPaymentMethod('CASH');
    setCustomerNotes('');
  };

  const handleStartEdit = (req: ExtraWorkRequest) => {
    setEditingId(req.id);
    setDescription(req.description || '');
    setAdditionalCost(String(req.additionalCost || ''));
    setLabourCharges(req.labourCharges ? String(req.labourCharges) : '');
    setPaymentMethod(
      req.paymentMethod === 'RAZORPAY' || req.paymentMethod === 'DIRECT_UPI'
        ? req.paymentMethod
        : 'CASH',
    );
    setCustomerNotes(req.customerNotes || '');
  };

  const handleSaveRequest = async () => {
    if (!jobId) {
      showNotification('Job ID is missing', 'error');
      return;
    }
    const desc = description.trim();
    const costNum = parseFloat(additionalCost);
    const labourNum = labourCharges.trim() ? parseFloat(labourCharges) : 0;

    if (desc.length < 5) {
      showNotification('Description must be at least 5 characters', 'warning');
      return;
    }
    if (!editingId && (isNaN(costNum) || costNum < 1)) {
      showNotification('Enter a valid additional cost (min ₹1)', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      if (editingId) {
        const res = await jobsApi.updateExtraWork(jobId, editingId, {
          description: desc,
          labourCharges: isNaN(labourNum) ? 0 : labourNum,
          paymentMethod,
          customerNotes: customerNotes.trim() || undefined,
        });
        if (res.success) {
          showNotification('Extra work request updated', 'success');
          resetForm();
          await loadExtraWork();
        } else {
          showNotification(res.message || 'Failed to update extra work', 'error');
        }
      } else {
        const res = await jobsApi.createExtraWork(jobId, {
          description: desc,
          additionalCost: costNum,
          labourCharges: isNaN(labourNum) ? 0 : labourNum,
          paymentMethod,
          customerNotes: customerNotes.trim() || undefined,
        });
        if (res.success) {
          showNotification('Extra work request submitted', 'success');
          resetForm();
          await loadExtraWork();
        } else {
          showNotification(res.message || 'Failed to create extra work', 'error');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    try {
      setSubmitting(true);
      const res = await jobsApi.cancelExtraWork(jobId, requestId);
      if (res.success) {
        showNotification('Extra work request cancelled', 'info');
        await loadExtraWork();
      } else {
        showNotification(res.message || 'Unable to cancel request', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollectDirect = async () => {
    if (!collectingRequest) return;
    try {
      setSubmitting(true);
      const res = await jobsApi.collectDirectPayment(jobId, collectingRequest.id, {
        paymentMethod: collectMethod,
        amount: Number(collectingRequest.additionalCost),
        paymentReference: paymentRef.trim() || undefined,
        collectionNotes: collectionNotes.trim() || undefined,
      });
      if (res.success) {
        showNotification('Direct payment recorded successfully', 'success');
        setCollectingRequest(null);
        setPaymentRef('');
        setCollectionNotes('');
        await loadExtraWork();
      } else {
        showNotification(res.message || 'Failed to collect payment', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadPicked = async (file: PickedFile) => {
    if (!uploadContext) return;
    const ctx = uploadContext;
    setUploadContext(null);
    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('file', {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || `${ctx.kind}.jpg`,
      } as any);

      const res =
        ctx.kind === 'receipt'
          ? await jobsApi.uploadExtraWorkReceipt(jobId, ctx.requestId, fd)
          : await jobsApi.uploadExtraWorkEvidence(jobId, ctx.requestId, fd);

      if (res.success) {
        showNotification(
          ctx.kind === 'receipt' ? 'Receipt uploaded' : 'Evidence uploaded',
          'success',
        );
        await loadExtraWork();
      } else {
        showNotification(res.message || 'Upload failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <TouchableOpacity className="flex-1" activeOpacity={1} onPress={onClose} />
        <View
          className="bg-white rounded-t-3xl max-h-[90%] w-full overflow-hidden"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-slate-100">
            <Text className="text-base font-bold text-slate-900">
              Extra Work &amp; Direct Collection
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
              <Icon name="close" size={18} color="#475467" />
            </TouchableOpacity>
          </View>

          <ScrollView className="px-5 py-3" showsVerticalScrollIndicator={false}>
            {/* Create / Edit Form */}
            <View className="bg-slate-50 rounded-2xl border border-slate-200 p-4 mb-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-xs font-bold text-slate-900">
                  {editingId ? 'Update Extra Work Request' : 'Add Extra Work Quote'}
                </Text>
                {editingId && (
                  <TouchableOpacity onPress={resetForm}>
                    <Text className="text-xs font-semibold text-red-600">Cancel edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Description of extra work / parts (min 5 chars)"
                placeholderTextColor="#94A3B8"
                multiline
                className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-900 mb-2.5"
                style={{ minHeight: 56, textAlignVertical: 'top' }}
              />

              <View className="flex-row gap-2.5 mb-2.5">
                {!editingId && (
                  <TextInput
                    value={additionalCost}
                    onChangeText={v => setAdditionalCost(v.replace(/[^0-9.]/g, ''))}
                    placeholder="Cost (₹) *"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 h-11 text-xs text-slate-900"
                  />
                )}
                <TextInput
                  value={labourCharges}
                  onChangeText={v => setLabourCharges(v.replace(/[^0-9.]/g, ''))}
                  placeholder="Labour (₹)"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  className="flex-1 bg-white border border-slate-200 rounded-xl px-3 h-11 text-xs text-slate-900"
                />
              </View>

              {/* Payment Method Selector */}
              <View className="flex-row gap-2 mb-2.5">
                {(['CASH', 'DIRECT_UPI', 'RAZORPAY'] as const).map(method => (
                  <TouchableOpacity
                    key={method}
                    onPress={() => setPaymentMethod(method)}
                    className={`flex-1 py-2 rounded-lg border items-center ${
                      paymentMethod === method
                        ? 'bg-[#07522C] border-[#07522C]'
                        : 'bg-white border-slate-200'
                    }`}>
                    <Text
                      className={`text-[11px] font-bold ${
                        paymentMethod === method ? 'text-white' : 'text-slate-600'
                      }`}>
                      {method === 'DIRECT_UPI' ? 'UPI' : method}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                value={customerNotes}
                onChangeText={setCustomerNotes}
                placeholder="Customer notes (optional)"
                placeholderTextColor="#94A3B8"
                className="bg-white border border-slate-200 rounded-xl px-3 h-11 text-xs text-slate-900 mb-3"
              />

              <TouchableOpacity
                onPress={handleSaveRequest}
                disabled={submitting}
                activeOpacity={0.85}
                className="bg-[#07522C] h-11 rounded-xl items-center justify-center flex-row">
                {submitting && <ActivityIndicator size="small" color="#FFFFFF" className="mr-2" />}
                <Text className="text-xs font-bold text-white">
                  {editingId ? 'Save Changes' : 'Submit Extra Work'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Collect Direct Payment Inline Panel */}
            {collectingRequest && (
              <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-4">
                <Text className="text-xs font-bold text-emerald-950 mb-2">
                  Collect Direct Payment (₹{collectingRequest.additionalCost})
                </Text>
                <View className="flex-row gap-2 mb-2.5">
                  {(['CASH', 'DIRECT_UPI'] as const).map(m => (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setCollectMethod(m)}
                      className={`flex-1 py-2 rounded-lg border items-center ${
                        collectMethod === m
                          ? 'bg-[#07522C] border-[#07522C]'
                          : 'bg-white border-slate-200'
                      }`}>
                      <Text
                        className={`text-xs font-bold ${
                          collectMethod === m ? 'text-white' : 'text-slate-700'
                        }`}>
                        {m === 'DIRECT_UPI' ? 'Direct UPI' : 'Cash'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  value={paymentRef}
                  onChangeText={setPaymentRef}
                  placeholder="UPI Reference / Receipt ID (optional)"
                  placeholderTextColor="#94A3B8"
                  className="bg-white border border-slate-200 rounded-xl px-3 h-10 text-xs text-slate-900 mb-2"
                />
                <TextInput
                  value={collectionNotes}
                  onChangeText={setCollectionNotes}
                  placeholder="Collection notes (optional)"
                  placeholderTextColor="#94A3B8"
                  className="bg-white border border-slate-200 rounded-xl px-3 h-10 text-xs text-slate-900 mb-3"
                />
                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => setCollectingRequest(null)}
                    className="flex-1 h-10 rounded-xl border border-slate-300 bg-white items-center justify-center">
                    <Text className="text-xs font-bold text-slate-700">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleCollectDirect}
                    disabled={submitting}
                    className="flex-1 h-10 rounded-xl bg-[#07522C] items-center justify-center">
                    <Text className="text-xs font-bold text-white">Confirm Collection</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Existing Extra Work Requests */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-bold text-slate-800">
                Submitted Requests ({items.length})
              </Text>
              {loading && <ActivityIndicator size="small" color="#07522C" />}
            </View>

            {items.length === 0 ? (
              <Text className="text-xs text-slate-400 text-center py-4">
                No extra work requests added for this job.
              </Text>
            ) : (
              items.map(req => {
                const isUnpaid = req.status === 'PENDING' || req.status === 'APPROVED';
                return (
                  <View
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 mb-3">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className="text-xs font-bold text-slate-900 flex-1 mr-2">
                        {req.description}
                      </Text>
                      <Text className="text-sm font-black text-[#07522C]">
                        ₹{req.additionalCost}
                      </Text>
                    </View>
                    <Text className="text-[11px] text-slate-500 mb-2">
                      Status: {req.status} • Method: {req.paymentMethod}
                    </Text>

                    <View className="flex-row flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <TouchableOpacity
                        onPress={() => setUploadContext({ requestId: req.id, kind: 'receipt' })}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100">
                        <Text className="text-[11px] font-semibold text-slate-700">
                          + Receipt
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setUploadContext({ requestId: req.id, kind: 'evidence' })}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100">
                        <Text className="text-[11px] font-semibold text-slate-700">
                          + Evidence
                        </Text>
                      </TouchableOpacity>
                      {isUnpaid && (
                        <>
                          <TouchableOpacity
                            onPress={() => handleStartEdit(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100">
                            <Text className="text-[11px] font-semibold text-slate-700">Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleCancelRequest(req.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-50">
                            <Text className="text-[11px] font-semibold text-red-600">Cancel</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setCollectingRequest(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EBF6F0]">
                            <Text className="text-[11px] font-bold text-[#07522C]">
                              Collect Direct
                            </Text>
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>

      <UploadPickerModal
        visible={uploadContext !== null}
        onClose={() => setUploadContext(null)}
        onPick={handleUploadPicked}
        title={uploadContext?.kind === 'receipt' ? 'Upload Receipt' : 'Upload Evidence Photo'}
        allowDocs={uploadContext?.kind === 'receipt'}
      />
    </Modal>
  );
};

export default ExtraWorkModal;
