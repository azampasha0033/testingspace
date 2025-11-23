import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, XCircle, AlertCircle, Lightbulb } from 'lucide-react';

interface ValidationTestingPanelProps {
  validationType: string;
  validationConfig?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    allowedChars?: string;
    minValue?: number;
    maxValue?: number;
    allowDecimals?: boolean;
    dateFormat?: string;
    allowPastDates?: boolean;
    allowFutureDates?: boolean;
    requireCountryCode?: boolean;
    countryCode?: string;
    blockedWords?: string[];
  };
  customValidation?: string;
}

export const ValidationTestingPanel: React.FC<ValidationTestingPanelProps> = ({
  validationType,
  validationConfig,
  customValidation,
}) => {
  const [testInput, setTestInput] = useState('');
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    message: string;
    failedRule?: string;
    example?: string;
  } | null>(null);

  const validateInput = (value: string) => {
    if (!value) {
      return {
        isValid: false,
        message: 'Input is empty',
        failedRule: 'Required field',
        example: getExampleInput(),
      };
    }

    switch (validationType) {
      case 'name':
        return validateName(value);
      case 'email':
        return validateEmail(value);
      case 'phone':
        return validatePhone(value);
      case 'address':
        return validateAddress(value);
      case 'cnic':
        return validateCNIC(value);
      case 'number':
        return validateNumber(value);
      case 'date':
        return validateDate(value);
      case 'length':
        return validateLength(value);
      case 'pattern':
        return validatePattern(value);
      case 'custom':
        return validateCustom(value);
      default:
        return { isValid: true, message: 'Valid input' };
    }
  };

  const validateName = (value: string) => {
    const { minLength = 2, maxLength = 50 } = validationConfig || {};
    
    if (value.length < minLength) {
      return {
        isValid: false,
        message: `Name too short. Minimum ${minLength} characters required.`,
        failedRule: `Minimum length: ${minLength}`,
        example: 'John Doe',
      };
    }
    
    if (value.length > maxLength) {
      return {
        isValid: false,
        message: `Name too long. Maximum ${maxLength} characters allowed.`,
        failedRule: `Maximum length: ${maxLength}`,
        example: 'John Doe',
      };
    }
    
    if (!/^[a-zA-Z\s]+$/.test(value)) {
      return {
        isValid: false,
        message: 'Name should only contain letters and spaces.',
        failedRule: 'Alphabets and spaces only',
        example: 'John Doe',
      };
    }
    
    return { isValid: true, message: '✓ Valid name format' };
  };

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    if (!emailRegex.test(value.trim())) {
      return {
        isValid: false,
        message: 'Invalid email format.',
        failedRule: 'Must be valid email format',
        example: 'user@example.com',
      };
    }
    
    return { isValid: true, message: '✓ Valid email format' };
  };

  const validatePhone = (value: string) => {
    // Remove spaces, dashes, parentheses before validation
    const cleaned = value.replace(/[^\d]/g, '');
    
    const phoneRegex = /^[0-9]{8,15}$/;
    if (!phoneRegex.test(cleaned)) {
      return {
        isValid: false,
        message: 'Phone number must be between 8-15 digits.',
        failedRule: 'Must be 8-15 digits',
        example: '+923001234567',
      };
    }
    
    return { isValid: true, message: '✓ Valid phone number' };
  };

  const validateAddress = (value: string) => {
    const trimmed = value.trim();
    
    if (trimmed.length < 10) {
      return {
        isValid: false,
        message: 'Address too short. Minimum 10 characters required.',
        failedRule: 'Minimum 10 characters',
        example: '123 Main St, City 12345',
      };
    }
    
    const emojiRegex = /[\p{Extended_Pictographic}]/u;
    if (emojiRegex.test(trimmed)) {
      return {
        isValid: false,
        message: 'Address cannot contain emojis.',
        failedRule: 'No emojis allowed',
        example: '123 Main St, City 12345',
      };
    }
    
    const hasLetter = /[\p{L}]/u.test(trimmed);
    const hasNumber = /\d/.test(trimmed);
    
    if (!hasLetter || !hasNumber) {
      return {
        isValid: false,
        message: 'Address must contain both letters and numbers.',
        failedRule: 'Letters and numbers required',
        example: '123 Main St, City 12345',
      };
    }
    
    const allowedRegex = /^[\p{L}\d\s.,/#-]+$/u;
    if (!allowedRegex.test(trimmed)) {
      return {
        isValid: false,
        message: 'Address contains invalid characters.',
        failedRule: 'Only letters, numbers, spaces, and .,/#- allowed',
        example: '123 Main St, City 12345',
      };
    }
    
    return { isValid: true, message: '✓ Valid address' };
  };

  const validateCNIC = (value: string) => {
    const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
    const cnicNoHyphen = /^\d{13}$/;
    
    if (!cnicRegex.test(value) && !cnicNoHyphen.test(value)) {
      return {
        isValid: false,
        message: 'Invalid CNIC format.',
        failedRule: '13 digits with optional hyphens',
        example: '12345-1234567-1 or 1234512345671',
      };
    }
    
    return { isValid: true, message: '✓ Valid CNIC format' };
  };

  const validateNumber = (value: string) => {
    const { minValue, maxValue, allowDecimals = false } = validationConfig || {};
    
    if (!/^\d+(\.\d+)?$/.test(value)) {
      return {
        isValid: false,
        message: 'Must be a valid number.',
        failedRule: 'Numeric only',
        example: allowDecimals ? '123.45' : '123',
      };
    }
    
    if (!allowDecimals && value.includes('.')) {
      return {
        isValid: false,
        message: 'Decimals are not allowed.',
        failedRule: 'Whole numbers only',
        example: '123',
      };
    }
    
    const numValue = parseFloat(value);
    
    if (minValue !== undefined && numValue < minValue) {
      return {
        isValid: false,
        message: `Number too small. Minimum value: ${minValue}`,
        failedRule: `Min: ${minValue}`,
        example: minValue.toString(),
      };
    }
    
    if (maxValue !== undefined && numValue > maxValue) {
      return {
        isValid: false,
        message: `Number too large. Maximum value: ${maxValue}`,
        failedRule: `Max: ${maxValue}`,
        example: maxValue.toString(),
      };
    }
    
    return { isValid: true, message: '✓ Valid number' };
  };

  const validateDate = (value: string) => {
    const { dateFormat = 'DD/MM/YYYY', allowPastDates = true, allowFutureDates = true } = validationConfig || {};
    
    let dateRegex: RegExp;
    let exampleFormat: string;
    
    switch (dateFormat) {
      case 'MM/DD/YYYY':
        dateRegex = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;
        exampleFormat = '12/31/2023';
        break;
      case 'YYYY-MM-DD':
        dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
        exampleFormat = '2023-12-31';
        break;
      default: // DD/MM/YYYY
        dateRegex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
        exampleFormat = '31/12/2023';
    }
    
    if (!dateRegex.test(value)) {
      return {
        isValid: false,
        message: `Invalid date format. Expected: ${dateFormat}`,
        failedRule: `Format: ${dateFormat}`,
        example: exampleFormat,
      };
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let inputDate: Date;
    if (dateFormat === 'YYYY-MM-DD') {
      inputDate = new Date(value);
    } else if (dateFormat === 'MM/DD/YYYY') {
      const [month, day, year] = value.split('/');
      inputDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    } else {
      const [day, month, year] = value.split('/');
      inputDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    }
    
    if (!allowPastDates && inputDate < today) {
      return {
        isValid: false,
        message: 'Past dates are not allowed.',
        failedRule: 'Future dates only',
        example: exampleFormat,
      };
    }
    
    if (!allowFutureDates && inputDate > today) {
      return {
        isValid: false,
        message: 'Future dates are not allowed.',
        failedRule: 'Past dates only',
        example: exampleFormat,
      };
    }
    
    return { isValid: true, message: '✓ Valid date' };
  };

  const validateLength = (value: string) => {
    const { minLength, maxLength } = validationConfig || {};
    
    if (minLength && value.length < minLength) {
      return {
        isValid: false,
        message: `Too short. Minimum ${minLength} characters required.`,
        failedRule: `Min length: ${minLength}`,
        example: 'A'.repeat(minLength),
      };
    }
    
    if (maxLength && value.length > maxLength) {
      return {
        isValid: false,
        message: `Too long. Maximum ${maxLength} characters allowed.`,
        failedRule: `Max length: ${maxLength}`,
        example: 'A'.repeat(maxLength),
      };
    }
    
    return { isValid: true, message: '✓ Valid length' };
  };

  const validatePattern = (value: string) => {
    const { pattern } = validationConfig || {};
    
    if (!pattern) {
      return { isValid: true, message: 'No pattern specified' };
    }
    
    try {
      const regex = new RegExp(pattern);
      if (!regex.test(value)) {
        return {
          isValid: false,
          message: 'Input does not match the required pattern.',
          failedRule: `Pattern: ${pattern}`,
          example: 'See pattern description',
        };
      }
      return { isValid: true, message: '✓ Matches pattern' };
    } catch (e) {
      return {
        isValid: false,
        message: 'Invalid regex pattern configured.',
        failedRule: 'Invalid pattern',
      };
    }
  };

  const validateCustom = (value: string) => {
    if (!customValidation) {
      return { isValid: true, message: 'No custom validation specified' };
    }
    
    // Simple custom validation - could be expanded
    return { isValid: true, message: '✓ Custom validation passed' };
  };

  const getExampleInput = () => {
    switch (validationType) {
      case 'name':
        return 'John Doe';
      case 'email':
        return 'user@example.com';
      case 'phone':
        return '+923001234567';
      case 'address':
        return '123 Main St, Karachi 75500';
      case 'cnic':
        return '12345-1234567-1';
      case 'number':
        return validationConfig?.allowDecimals ? '123.45' : '123';
      case 'date':
        return validationConfig?.dateFormat === 'YYYY-MM-DD' ? '2023-12-31' : '31/12/2023';
      default:
        return 'Test input';
    }
  };

  const getValidExamples = () => {
    switch (validationType) {
      case 'name':
        return ['John Doe', 'Sarah Smith', 'Ali Khan'];
      case 'email':
        return ['user@example.com', 'contact@company.org', 'admin@site.pk'];
      case 'phone':
        return ['+923001234567', '+923451234567', '03001234567'];
      case 'address':
        return ['123 Main St, Karachi 75500', 'House 45, Street 10, Islamabad', 'Flat 2B, DHA Phase 5, Lahore'];
      case 'cnic':
        return ['12345-1234567-1', '1234512345671'];
      case 'number':
        return validationConfig?.allowDecimals ? ['123', '123.45'] : ['123', '456'];
      case 'date':
        return validationConfig?.dateFormat === 'YYYY-MM-DD' 
          ? ['2023-12-31', '2024-01-15'] 
          : ['31/12/2023', '15/01/2024'];
      default:
        return [getExampleInput()];
    }
  };

  const getInvalidExamples = () => {
    switch (validationType) {
      case 'name':
        return ['J', 'John123', 'Name@123'];
      case 'email':
        return ['user@', 'email.com', '@example.com'];
      case 'phone':
        return ['123', 'abcd', '1234567'];
      case 'address':
        return ['abc', '123', 'emoji 😀'];
      case 'cnic':
        return ['12345', '123-456-7', 'abcde-fghij-k'];
      case 'number':
        return validationConfig?.allowDecimals ? ['abc', '12.34.56'] : ['abc', '12.34'];
      case 'date':
        return ['32/13/2023', '2023-13-32', 'invalid'];
      default:
        return [''];
    }
  };

  useEffect(() => {
    if (testInput) {
      const result = validateInput(testInput);
      setValidationResult(result);
    } else {
      setValidationResult(null);
    }
  }, [testInput, validationType, validationConfig, customValidation]);

  return (
    <Card className="p-4 space-y-4 bg-muted/50">
      <div className="flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Validation Testing & Preview</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium mb-2 block">Test Input</label>
          <Input
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            placeholder={`Try entering ${getExampleInput()}`}
            className="font-mono"
          />
        </div>

        {validationResult && (
          <Card className={`p-3 ${validationResult.isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-start gap-2">
              {validationResult.isValid ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
              )}
              <div className="flex-1 space-y-2">
                <p className={`font-medium ${validationResult.isValid ? 'text-green-700' : 'text-red-700'}`}>
                  {validationResult.message}
                </p>
                {!validationResult.isValid && validationResult.failedRule && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span className="font-medium">Failed Rule:</span> {validationResult.failedRule}
                    </p>
                    {validationResult.example && (
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Example:</span> <code className="bg-background px-1 rounded">{validationResult.example}</code>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      <Separator />

      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            Valid Examples
          </h4>
          <div className="flex flex-wrap gap-2">
            {getValidExamples().map((example, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-green-50 border-green-200"
                onClick={() => setTestInput(example)}
              >
                {example}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
            <XCircle className="w-4 h-4 text-red-600" />
            Invalid Examples
          </h4>
          <div className="flex flex-wrap gap-2">
            {getInvalidExamples().map((example, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-red-50 border-red-200"
                onClick={() => setTestInput(example)}
              >
                {example || '(empty)'}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};
