import React, { useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Icon from '../../components/Icon';

interface FiveDigitOtpInputProps {
  label?: string;
  value: string;
  onChangeOtp: (otp: string) => void;
  onResend?: () => void;
  onClear?: () => void;
}

/**
 * 5-digit separated box OTP input component with auto-focus shifting,
 * backspace support, Clear, and Resend functionality.
 */
const FiveDigitOtpInput: React.FC<FiveDigitOtpInputProps> = ({
  label = 'Pickup OTP',
  value,
  onChangeOtp,
  onResend,
  onClear,
}) => {
  const inputRefs: React.RefObject<any>[] = [
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
  ];

  const digits = (value || '').padEnd(5, '').split('').slice(0, 5);

  const handleDigitChange = (text: string, index: number) => {
    // Clean to digits only
    const cleanDigit = text.replace(/[^0-9]/g, '');

    // Handle paste of multiple characters
    if (cleanDigit.length > 1) {
      const pasted = cleanDigit.slice(0, 5);
      onChangeOtp(pasted);
      const targetIndex = Math.min(pasted.length, 4);
      inputRefs[targetIndex].current?.focus();
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = cleanDigit.slice(-1);
    const newOtp = newDigits.join('').trimEnd();
    onChangeOtp(newOtp);

    // Auto-advance to next box if digit entered
    if (cleanDigit && index < 4) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent?.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputRefs[index - 1].current?.focus();
      }
    }
  };

  const handleClear = () => {
    onChangeOtp('');
    inputRefs[0].current?.focus();
    if (onClear) onClear();
  };

  return (
    <View className="w-full">
      {/* Label Row */}
      {label ? (
        <Text className="text-xs font-bold text-slate-700 mb-2.5">{label}</Text>
      ) : null}

      {/* 5 Distinct OTP Input Boxes */}
      <View className="flex-row items-center justify-between gap-2.5">
        {[0, 1, 2, 3, 4].map(idx => {
          const char = digits[idx] || '';
          const isFilled = Boolean(char);

          return (
            <TextInput
              key={idx}
              ref={inputRefs[idx]}
              value={char}
              onChangeText={txt => handleDigitChange(txt, idx)}
              onKeyPress={e => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={idx === 0 ? 5 : 1}
              textAlign="center"
              selectTextOnFocus
              className={`flex-1 h-13 rounded-xl border text-xl font-black text-slate-900 ${
                isFilled
                  ? 'border-emerald-600 bg-emerald-50/20'
                  : 'border-slate-300 bg-white'
              }`}
              style={{
                textAlignVertical: 'center',
                includeFontPadding: false,
              }}
            />
          );
        })}
      </View>

      {/* Action Links: Clear & Resend */}
      <View className="flex-row items-center justify-between mt-2.5 pt-1">
        {/* Clear Action */}
        <TouchableOpacity
          onPress={handleClear}
          activeOpacity={0.7}
          className="flex-row items-center py-1">
          <Icon name="close-circle-outline" size={14} color="#64748B" />
          <Text className="text-xs font-semibold text-slate-500 ml-1">Clear</Text>
        </TouchableOpacity>

        {/* Resend Action */}
        <TouchableOpacity
          onPress={onResend}
          activeOpacity={0.7}
          className="flex-row items-center py-1">
          <Icon name="refresh" size={14} color="#07522C" />
          <Text className="text-xs font-bold text-emerald-900 ml-1">Resend OTP</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FiveDigitOtpInput;
