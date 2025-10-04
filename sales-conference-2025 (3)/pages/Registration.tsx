import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useUser } from '../contexts/UserContext';
import { User } from '../types';
import { sendRegistrationData } from '../services/webhookService';
import { BRANCHES, TSHIRT_SIZES, DIETARY_PREFERENCES } from '../constants';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// --- SVG Icons ---
const UserIcon = ({ className = "w-5 h-5 text-placeholder-text" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const MailIcon = ({ className = "w-5 h-5 text-placeholder-text" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const BuildingIcon = ({ className = "w-5 h-5 text-placeholder-text" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const TshirtIcon = ({ className = "w-5 h-5 text-placeholder-text" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 9.75v1.5H3V18a2 2 0 002 2h14a2 2 0 002-2v-6.75h-1.5v-1.5A3.75 3.75 0 0015.75 6h-7.5A3.75 3.75 0 004.5 9.75z" /></svg>;
const FoodIcon = ({ className = "w-5 h-5 text-placeholder-text" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 8.25c0-1.48-1.5-2.5-3.5-2.5-1.43 0-2.7.66-3.5 1.57A6.4 6.4 0 009.25 5.75c-2 0-3.5 1.02-3.5 2.5 0 .99.88 1.88 2.1 2.45L5.75 18h12.5l-2.1-7.3c1.22-.57 2.1-1.46 2.1-2.45zM12 12.75h-.01" /></svg>;
const LockIcon = ({ className = "w-4 h-4" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a3 3 0 00-3 3v1H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2V8a2 2 0 00-2-2h-2V5a3 3 0 00-3-3zm-1 5v1h2V7a1 1 0 00-2 0z" clipRule="evenodd" /></svg>;
const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;
const ChevronDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;

const COUNTRY_CODES = [ { value: '+91', label: 'IN +91' }, { value: '+1', label: 'US +1' } ];
const DRAFT_STORAGE_KEY = 'conference_registration_draft_v1';

const FormLabel: React.FC<{ htmlFor: string; children: React.ReactNode; required?: boolean }> = ({ htmlFor, children, required }) => (
    <label htmlFor={htmlFor} className="block text-base font-semibold text-text-secondary mb-1.5">
        {children} {required && <span className="text-error-red">*</span>}
    </label>
);

const initialFormData = {
  fullName: '', email: '', phone: '', countryCode: '+91', branch: '', tshirtSize: '', dietaryPreference: ''
};

const Registration: React.FC = () => {
  const [formData, setFormData] = useState(initialFormData);
  
  type FormData = typeof initialFormData; type FormKeys = keyof FormData;

  const [errors, setErrors] = useState<Partial<Record<FormKeys, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FormKeys, boolean>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('No changes yet.');
  const [draftAvailable, setDraftAvailable] = useState<boolean>(false);

  const { login } = useUser();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const debounceTimeout = useRef<number | null>(null);

  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraft) {
      setDraftAvailable(true);
    }
  }, []);
  
  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    
    // FIX: Use String() to prevent calling .trim() on a non-string value.
    const isFormEmpty = Object.values(formData).every(value => String(value).trim() === '' || value === '+91');

    if (!isFormEmpty) {
        setSaveStatus('Saving...');
        debounceTimeout.current = window.setTimeout(() => {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
            setSaveStatus(`Draft saved at ${new Date().toLocaleTimeString()}`);
        }, 1500);
    }
    
    return () => {
        if(debounceTimeout.current) clearTimeout(debounceTimeout.current);
    }
  }, [formData]);
  
  const restoreDraft = () => {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (savedDraft) {
        setFormData(JSON.parse(savedDraft));
        setDraftAvailable(false);
        toast.success('Your previous session has been restored!');
    }
  };
  
  const clearDraft = (showToast = true) => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setDraftAvailable(false);
    if(showToast) toast.success('Draft cleared.');
  };

  const clearForm = () => {
    setFormData(initialFormData);
    setErrors({});
    setTouched({});
    clearDraft();
    setSaveStatus('Form cleared.');
  }

  const handleBlur = (field: FormKeys) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validate(field, formData[field]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target as { name: FormKeys, value: string };
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) validate(name, value);
  };
  
  const validate = useCallback((field: FormKeys, value: any): boolean => {
    let error: string | undefined = undefined;
    switch (field) {
      case 'fullName':
        if (!value.trim()) error = 'Full Name is required';
        else if (value.trim().length < 2 || value.trim().length > 100) error = 'Must be between 2-100 characters';
        break;
      case 'email':
        if (!value.trim()) error = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(value)) error = 'Please enter a valid email address';
        break;
      case 'phone':
        if (!value.trim()) error = 'Phone number is required';
        else if (!/^\d{10}$/.test(value)) error = 'Please enter a valid 10-digit phone number';
        break;
      case 'branch':
      case 'tshirtSize':
      case 'dietaryPreference':
        if (!value) error = `${{branch: "Branch/Region", tshirtSize: "T-shirt size", dietaryPreference: "Dietary preference"}[field]} is required.`;
        break;
    }
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === undefined;
  }, []);
  
  const validateAll = useCallback((): boolean => {
    const allTouched = Object.keys(formData).reduce((acc, key) => ({...acc, [key]: true}), {});
    setTouched(allTouched);
    return Object.keys(formData).every(key => validate(key as FormKeys, formData[key as FormKeys]));
  }, [formData, validate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) {
      toast.error('Please correct the errors in the form.');
      formRef.current?.classList.add('animate-shake');
      setTimeout(() => formRef.current?.classList.remove('animate-shake'), 500);
      return;
    }
    
    setIsLoading(true);

    const apiPayload = {
        ...formData,
        phone: `${formData.countryCode}${formData.phone}`,
        registrationTimestamp: new Date().toISOString(),
    };

    try {
        await toast.promise(
            sendRegistrationData(apiPayload),
            {
                loading: 'Submitting your registration...',
                success: <b>Registration successful! Welcome.</b>,
                error: (err) => <b>{err.toString()}</b>,
            }
        );

        const userForContext: User = {
          fullName: apiPayload.fullName,
          email: apiPayload.email,
          phone: apiPayload.phone,
          branch: apiPayload.branch,
          tshirtSize: apiPayload.tshirtSize,
          dietaryPreference: apiPayload.dietaryPreference,
          loginTimestamp: Date.now(),
        };
        
        login(userForContext);
        clearDraft(false);
        navigate('/');

    } catch (error) {
        console.error("Registration submission failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // FIX: Use String() to prevent calling .trim() on a non-string value.
  const completedFields = Object.values(formData).filter(value => String(value).trim() !== '' && value !== '+91').length;
  const progress = (completedFields / (Object.keys(formData).length - 1)) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 my-8 bg-gray-50">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-surface p-8 sm:p-10 md:p-12 rounded-2xl shadow-lg"
      >
        <div className="text-center mb-4">
            <h1 className="text-3xl font-semibold text-primary-blue">Sales Conference 2025</h1>
            <p className="text-base text-text-muted mt-4">Register Your Seat</p>
        </div>

        <hr className="my-6 border-border-default" />

        <AnimatePresence>
          {draftAvailable && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                  <div className="bg-primary-blue/10 border-l-4 border-primary-blue text-primary-blue p-4 rounded-md flex flex-col sm:flex-row justify-between items-center gap-4">
                      <p className="text-sm font-semibold">It looks like you have a saved draft.</p>
                      <div className="flex gap-2">
                        <Button onClick={restoreDraft} className="h-10 text-sm px-4"><RefreshIcon /> Restore</Button>
                        <Button onClick={() => setDraftAvailable(false)} variant="ghost" className="h-10 text-sm px-4">Dismiss</Button>
                      </div>
                  </div>
              </motion.div>
          )}
        </AnimatePresence>
        
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div className="bg-success-green h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-7">
          <div><FormLabel htmlFor="fullName" required>Full Name</FormLabel><Input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} onBlur={() => handleBlur('fullName')} error={errors.fullName} isValid={touched.fullName && !errors.fullName} icon={<UserIcon />} required autoComplete="name" placeholder="Anjali Sharma" /></div>
          <div><FormLabel htmlFor="email" required>Email Address</FormLabel><Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} onBlur={() => handleBlur('email')} error={errors.email} isValid={touched.email && !errors.email} icon={<MailIcon />} required autoComplete="email" placeholder="e.g. anjali.sharma@company.com" /></div>
          
          <div>
            <FormLabel htmlFor="phone" required>Phone Number</FormLabel>
            <div className={`flex h-11 w-full rounded-lg border bg-gray-200 shadow-sm transition-all duration-200 ${touched.phone && errors.phone ? 'border-error-red' : 'border-gray-300'} focus-within:border-primary-blue-light focus-within:shadow-focus`}>
                <div className="relative">
                    <select name="countryCode" value={formData.countryCode} onChange={handleChange} className="h-full bg-gray-200 rounded-l-lg border-r border-gray-300 text-sm text-text-secondary pl-3 pr-8 appearance-none focus:outline-none cursor-pointer">
                        {COUNTRY_CODES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                      <ChevronDownIcon />
                    </div>
                </div>
                <input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} onBlur={() => handleBlur('phone')} required autoComplete="tel-national" placeholder="Enter your phone number" className="h-full w-full pl-3 bg-gray-200 text-base text-text-primary placeholder-placeholder-text placeholder:text-sm focus:outline-none rounded-r-lg" />
            </div>
            {touched.phone && errors.phone && <p className="mt-1.5 text-xs text-error-red">{errors.phone}</p>}
          </div>

          <div><FormLabel htmlFor="branch" required>Branch / Region</FormLabel><Select id="branch" name="branch" value={formData.branch} onChange={handleChange} onBlur={() => handleBlur('branch')} error={errors.branch} options={BRANCHES} icon={<BuildingIcon />} required /></div>
          
          <div><FormLabel htmlFor="tshirtSize" required>T-shirt Size</FormLabel><Select id="tshirtSize" name="tshirtSize" value={formData.tshirtSize} onChange={handleChange} onBlur={() => handleBlur('tshirtSize')} error={errors.tshirtSize} options={TSHIRT_SIZES} icon={<TshirtIcon />} required /></div>
          <div><FormLabel htmlFor="dietaryPreference" required>Dietary Preference</FormLabel><Select id="dietaryPreference" name="dietaryPreference" value={formData.dietaryPreference} onChange={handleChange} onBlur={() => handleBlur('dietaryPreference')} error={errors.dietaryPreference} options={DIETARY_PREFERENCES} icon={<FoodIcon />} required /></div>
          
          <div className="pt-8">
            <div className="flex justify-center">
                <Button type="submit" className="w-full max-w-[320px]" disabled={isLoading}>
                    {isLoading ? <LoadingSpinner /> : 'Register Now'}
                </Button>
            </div>
            <div className="flex justify-between items-center mt-4">
                <p className="text-xs text-placeholder-text flex items-center gap-1.5"><LockIcon /> Your data is secure.</p>
                <p className="text-xs text-placeholder-text italic">{saveStatus}</p>
            </div>
             <div className="mt-6 text-center">
                <Button type="button" variant="ghost" className="text-sm text-muted-blue hover:bg-transparent hover:underline h-auto p-2" onClick={clearForm}>
                    <TrashIcon /> Clear Form & Saved Draft
                </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Registration;