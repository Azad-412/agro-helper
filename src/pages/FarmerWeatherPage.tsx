import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { notificationsApi, cropCareApi, usersApi } from '../services/api';
import {
  CloudSun,
  CloudRain,
  Sun,
  Cloud,
  Wind,
  Droplets,
  Thermometer,
  Compass,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Sparkles,
  RefreshCw,
  MapPin,
  Clock,
  Eye,
  Info,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Umbrella,
  Zap,
  PhoneCall,
  Check,
  X,
  ExternalLink,
  ChevronDown,
  Activity,
  Layers,
  ArrowUpRight
} from 'lucide-react';

// ============================================================================
// 1. Bangladesh 64 District Coordinates Dictionary
// ============================================================================
export interface DistrictCoord {
  nameBn: string;
  nameEn: string;
  divisionBn: string;
  divisionEn: string;
  lat: number;
  lon: number;
}

export const BD_DISTRICTS: Record<string, DistrictCoord> = {
  // Dhaka Division
  Dhaka: { nameBn: 'ঢাকা', nameEn: 'Dhaka', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.8103, lon: 90.4125 },
  Gazipur: { nameBn: 'গাজীপুর', nameEn: 'Gazipur', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.9999, lon: 90.4203 },
  Narayanganj: { nameBn: 'নারায়ণগঞ্জ', nameEn: 'Narayanganj', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.6238, lon: 90.5000 },
  Tangail: { nameBn: 'টাঙ্গাইল', nameEn: 'Tangail', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 24.2513, lon: 89.9167 },
  Kishoreganj: { nameBn: 'কিশোরগঞ্জ', nameEn: 'Kishoreganj', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 24.4449, lon: 90.7766 },
  Manikganj: { nameBn: 'মানিকগঞ্জ', nameEn: 'Manikganj', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.8644, lon: 90.0047 },
  Munshiganj: { nameBn: 'মুন্সীগঞ্জ', nameEn: 'Munshiganj', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.5422, lon: 90.5305 },
  Narsingdi: { nameBn: 'নরসিংদী', nameEn: 'Narsingdi', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.9193, lon: 90.7176 },
  Faridpur: { nameBn: 'ফরিদপুর', nameEn: 'Faridpur', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.6071, lon: 89.8429 },
  Gopalganj: { nameBn: 'গোপালগঞ্জ', nameEn: 'Gopalganj', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.0051, lon: 89.8266 },
  Madaripur: { nameBn: 'মাদারীপুর', nameEn: 'Madaripur', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.1641, lon: 90.1897 },
  Rajbari: { nameBn: 'রাজবাড়ী', nameEn: 'Rajbari', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.7574, lon: 89.6445 },
  Shariatpur: { nameBn: 'শরীয়তপুর', nameEn: 'Shariatpur', divisionBn: 'ঢাকা', divisionEn: 'Dhaka', lat: 23.2423, lon: 90.4348 },

  // Rajshahi Division
  Bogra: { nameBn: 'বগুড়া', nameEn: 'Bogra', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.8465, lon: 89.3778 },
  Rajshahi: { nameBn: 'রাজশাহী', nameEn: 'Rajshahi', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.3745, lon: 88.6042 },
  Pabna: { nameBn: 'পাবনা', nameEn: 'Pabna', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.0064, lon: 89.2372 },
  Sirajganj: { nameBn: 'সিরাজগঞ্জ', nameEn: 'Sirajganj', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.4534, lon: 89.7008 },
  Natore: { nameBn: 'নাটোর', nameEn: 'Natore', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.4206, lon: 88.9324 },
  Naogaon: { nameBn: 'নওগাঁ', nameEn: 'Naogaon', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.7937, lon: 88.9318 },
  Joypurhat: { nameBn: 'জয়পুরহাট', nameEn: 'Joypurhat', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 25.1015, lon: 89.0277 },
  Chapainawabganj: { nameBn: 'চাঁপাইনবাবগঞ্জ', nameEn: 'Chapainawabganj', divisionBn: 'রাজশাহী', divisionEn: 'Rajshahi', lat: 24.5965, lon: 88.2775 },

  // Rangpur Division
  Rangpur: { nameBn: 'রংপুর', nameEn: 'Rangpur', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.7439, lon: 89.2752 },
  Dinajpur: { nameBn: 'দিনাজপুর', nameEn: 'Dinajpur', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.6217, lon: 88.6355 },
  Gaibandha: { nameBn: 'গাইবান্ধা', nameEn: 'Gaibandha', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.3288, lon: 89.5408 },
  Kurigram: { nameBn: 'কুড়িগ্রাম', nameEn: 'Kurigram', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.8054, lon: 89.6362 },
  Lalmonirhat: { nameBn: 'লালমনিরহাট', nameEn: 'Lalmonirhat', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.9923, lon: 89.2847 },
  Nilphamari: { nameBn: 'নীলফামারী', nameEn: 'Nilphamari', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 25.9318, lon: 88.8560 },
  Panchagarh: { nameBn: 'পঞ্চগড়', nameEn: 'Panchagarh', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 26.3411, lon: 88.5542 },
  Thakurgaon: { nameBn: 'ঠাকুরগাঁও', nameEn: 'Thakurgaon', divisionBn: 'রংপুর', divisionEn: 'Rangpur', lat: 26.0337, lon: 88.4617 },

  // Chittagong Division
  Chittagong: { nameBn: 'চট্টগ্রাম', nameEn: 'Chittagong', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 22.3569, lon: 91.7832 },
  "Cox's Bazar": { nameBn: 'কক্সবাজার', nameEn: "Cox's Bazar", divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 21.4272, lon: 92.0058 },
  Comilla: { nameBn: 'কুমিল্লা', nameEn: 'Comilla', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 23.4682, lon: 91.1788 },
  Feni: { nameBn: 'ফেনী', nameEn: 'Feni', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 23.0186, lon: 91.3966 },
  Brahmanbaria: { nameBn: 'ব্রাহ্মণবাড়িয়া', nameEn: 'Brahmanbaria', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 23.9571, lon: 91.1119 },
  Rangamati: { nameBn: 'রাঙ্গামাটি', nameEn: 'Rangamati', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 22.6556, lon: 92.1754 },
  Noakhali: { nameBn: 'নোয়াখালী', nameEn: 'Noakhali', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 22.8696, lon: 91.0994 },
  Chandpur: { nameBn: 'চাঁদপুর', nameEn: 'Chandpur', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 23.2333, lon: 90.6667 },
  Lakshmipur: { nameBn: 'লক্ষ্মীপুর', nameEn: 'Lakshmipur', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 22.9425, lon: 90.8412 },
  Khagrachhari: { nameBn: 'খাগড়াছড়ি', nameEn: 'Khagrachhari', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 23.1193, lon: 91.9847 },
  Bandarban: { nameBn: 'বান্দরবান', nameEn: 'Bandarban', divisionBn: 'চট্টগ্রাম', divisionEn: 'Chittagong', lat: 22.1953, lon: 92.2184 },

  // Khulna Division
  Khulna: { nameBn: 'খুলনা', nameEn: 'Khulna', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 22.8456, lon: 89.5403 },
  Jessore: { nameBn: 'যশোর', nameEn: 'Jessore', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.1664, lon: 89.2081 },
  Satkhira: { nameBn: 'সাতক্ষীরা', nameEn: 'Satkhira', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 22.7185, lon: 89.0705 },
  Jhenaidah: { nameBn: 'ঝিনাইদহ', nameEn: 'Jhenaidah', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.5450, lon: 89.1526 },
  Magura: { nameBn: 'মাগুরা', nameEn: 'Magura', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.4873, lon: 89.4198 },
  Narail: { nameBn: 'নড়াইল', nameEn: 'Narail', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.1725, lon: 89.5127 },
  Bagerhat: { nameBn: 'বাগেরহাট', nameEn: 'Bagerhat', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 22.6516, lon: 89.7859 },
  Kushtia: { nameBn: 'কুষ্টিয়া', nameEn: 'Kushtia', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.9013, lon: 89.1204 },
  Chuadanga: { nameBn: 'চুয়াডাঙ্গা', nameEn: 'Chuadanga', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.6402, lon: 88.8418 },
  Meherpur: { nameBn: 'মেহেরপুর', nameEn: 'Meherpur', divisionBn: 'খুলনা', divisionEn: 'Khulna', lat: 23.7622, lon: 88.6318 },

  // Barisal Division
  Barisal: { nameBn: 'বরিশাল', nameEn: 'Barisal', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.7010, lon: 90.3535 },
  Bhola: { nameBn: 'ভোলা', nameEn: 'Bhola', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.6859, lon: 90.6482 },
  Jhalokati: { nameBn: 'ঝালকাঠি', nameEn: 'Jhalokati', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.6406, lon: 90.1987 },
  Pirojpur: { nameBn: 'পিরোজপুর', nameEn: 'Pirojpur', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.5841, lon: 89.9720 },
  Barguna: { nameBn: 'বরগুনা', nameEn: 'Barguna', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.0953, lon: 90.1121 },
  Patuakhali: { nameBn: 'পটুয়াখালী', nameEn: 'Patuakhali', divisionBn: 'বরিশাল', divisionEn: 'Barisal', lat: 22.3596, lon: 90.3299 },

  // Sylhet Division
  Sylhet: { nameBn: 'সিলেট', nameEn: 'Sylhet', divisionBn: 'সিলেট', divisionEn: 'Sylhet', lat: 24.8949, lon: 91.8687 },
  Moulvibazar: { nameBn: 'মৌলভীবাজার', nameEn: 'Moulvibazar', divisionBn: 'সিলেট', divisionEn: 'Sylhet', lat: 24.4829, lon: 91.7774 },
  Habiganj: { nameBn: 'হবিগঞ্জ', nameEn: 'Habiganj', divisionBn: 'সিলেট', divisionEn: 'Sylhet', lat: 24.3749, lon: 91.4155 },
  Sunamganj: { nameBn: 'সুনামগঞ্জ', nameEn: 'Sunamganj', divisionBn: 'সিলেট', divisionEn: 'Sylhet', lat: 25.0658, lon: 91.3950 },

  // Mymensingh Division
  Mymensingh: { nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', divisionBn: 'ময়মনসিংহ', divisionEn: 'Mymensingh', lat: 24.7471, lon: 90.4203 },
  Jamalpur: { nameBn: 'জামালপুর', nameEn: 'Jamalpur', divisionBn: 'ময়মনসিংহ', divisionEn: 'Mymensingh', lat: 24.9375, lon: 89.9378 },
  Netrokona: { nameBn: 'নেত্রকোণা', nameEn: 'Netrokona', divisionBn: 'ময়মনসিংহ', divisionEn: 'Mymensingh', lat: 24.8837, lon: 90.7289 },
  Sherpur: { nameBn: 'শেরপুর', nameEn: 'Sherpur', divisionBn: 'ময়মনসিংহ', divisionEn: 'Mymensingh', lat: 25.0205, lon: 90.0153 }
};

// ============================================================================
// 2. Weather Interpretation Helpers & Agro-Rule Engine
// ============================================================================
export interface WeatherConditionInfo {
  labelBn: string;
  labelEn: string;
  category: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog';
  icon: any;
  color: string;
}

export function interpretWmoCode(code: number): WeatherConditionInfo {
  if (code === 0) {
    return { labelBn: 'পরিষ্কার আকাশ', labelEn: 'Clear Sky', category: 'clear', icon: Sun, color: 'text-amber-500' };
  }
  if ([1, 2, 3].includes(code)) {
    return { labelBn: 'আংশিক মেঘলা', labelEn: 'Partly Cloudy', category: 'cloudy', icon: CloudSun, color: 'text-sky-500' };
  }
  if ([45, 48].includes(code)) {
    return { labelBn: 'ঘন কুয়াশা', labelEn: 'Dense Fog', category: 'fog', icon: Cloud, color: 'text-slate-400' };
  }
  if ([51, 53, 55].includes(code)) {
    return { labelBn: 'গুঁড়ি গুঁড়ি বৃষ্টি', labelEn: 'Drizzle', category: 'rain', icon: CloudRain, color: 'text-teal-500' };
  }
  if ([61, 63, 65, 80, 81, 82].includes(code)) {
    return { labelBn: 'বৃষ্টিপাত', labelEn: 'Rain', category: 'rain', icon: CloudRain, color: 'text-blue-500' };
  }
  if ([95, 96, 99].includes(code)) {
    return { labelBn: 'বজ্রঝড় / কালবৈশাখী', labelEn: 'Thunderstorm', category: 'storm', icon: Zap, color: 'text-purple-500' };
  }
  return { labelBn: 'মেঘলা আবহাওয়া', labelEn: 'Overcast', category: 'cloudy', icon: Cloud, color: 'text-slate-500' };
}

export function getWindDirectionLabel(deg: number, lang: 'bn' | 'en'): string {
  const dirs = [
    { bn: 'উত্তর (N)', en: 'North (N)' },
    { bn: 'উত্তর-পূর্ব (NE)', en: 'North-East (NE)' },
    { bn: 'পূর্ব (E)', en: 'East (E)' },
    { bn: 'দক্ষিণ-পূর্ব (SE)', en: 'South-East (SE)' },
    { bn: 'দক্ষিণ (S)', en: 'South (S)' },
    { bn: 'দক্ষিণ-পশ্চিম (SW)', en: 'South-West (SW)' },
    { bn: 'পশ্চিম (W)', en: 'West (W)' },
    { bn: 'উত্তর-পশ্চিম (NW)', en: 'North-West (NW)' }
  ];
  const idx = Math.round(deg / 45) % 8;
  return lang === 'bn' ? dirs[idx].bn : dirs[idx].en;
}

export interface AgroAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  affectedCropsBn: string;
  affectedCropsEn: string;
  recommendationsBn: string[];
  recommendationsEn: string[];
}

export function generateAgroAlerts(current: any, daily: any): AgroAlert[] {
  const alerts: AgroAlert[] = [];

  const maxTempToday = daily?.temperature_2m_max?.[0] || current?.temperature_2m || 30;
  const minTempToday = daily?.temperature_2m_min?.[0] || 20;
  const rainProbToday = daily?.precipitation_probability_max?.[0] || 0;
  const rainSumToday = daily?.precipitation_sum?.[0] || 0;
  const windMaxToday = daily?.wind_speed_10m_max?.[0] || current?.wind_speed_10m || 10;
  const humidityCurrent = current?.relative_humidity_2m || 60;
  const weatherCode = current?.weather_code || 0;

  // 1. Heavy Rain Alert
  if (rainSumToday > 15 || rainProbToday > 65 || [65, 82, 95, 96, 99].includes(weatherCode)) {
    alerts.push({
      id: 'rain-heavy',
      severity: rainSumToday > 30 || [95, 96, 99].includes(weatherCode) ? 'critical' : 'warning',
      titleBn: 'ভারী বৃষ্টিপাত ও জলমগ্নতার ঝুঁকি',
      titleEn: 'Heavy Rainfall & Waterlogging Alert',
      descriptionBn: `আজ বৃষ্টিপাতের সম্ভাবনা ${rainProbToday}% এবং সম্ভাব্য বৃষ্টিপাত ${rainSumToday} মিমি। জমিতে পানি জমে ফসলের ক্ষতি হতে পারে।`,
      descriptionEn: `Precipitation probability is ${rainProbToday}% with expected rain ${rainSumToday} mm. Water stagnation risk is high.`,
      affectedCropsBn: 'ধানের বীজতলা, আলু, বেগুন, মরিচ ও শাকসবজি',
      affectedCropsEn: 'Paddy seedbeds, Potato, Eggplant, Chili & Vegetables',
      recommendationsBn: [
        'ক্ষেতের পানি নিষ্কাশন নালা দ্রুত পরিষ্কার রাখুন।',
        'কীটনাশক, ছত্রাকনাশক ও সার প্রয়োগ আপাতত স্থগিত রাখুন।',
        'পরিপক্ক ফসল থাকলে দ্রুত কর্তন করে শুকনো স্থানে তুলে রাখুন।'
      ],
      recommendationsEn: [
        'Clear field drainage channels immediately to prevent water stagnation.',
        'Halt all foliar chemical sprays and fertilizer broadcasting.',
        'Harvest mature crops and transport to dry elevated storage.'
      ]
    });
  }

  // 2. High Heat Stress Alert
  if (maxTempToday >= 35) {
    alerts.push({
      id: 'heat-stress',
      severity: maxTempToday >= 38 ? 'critical' : 'warning',
      titleBn: 'তীব্র তাপপ্রবাহ ও ফসল খরা ঝুঁকি',
      titleEn: 'Severe Heat Stress & Scorching Alert',
      descriptionBn: `আজ সর্বোচ্চ তাপমাত্রা ${maxTempToday}°C এ পৌঁছাতে পারে। উচ্চ তাপে উদ্ভিদের ফুল-ফল ঝরে পড়া ও পাতা শুকিয়ে যাওয়ার ঝুঁকি রয়েছে।`,
      descriptionEn: `Maximum temperature may reach ${maxTempToday}°C today. High heat threatens flower drop and leaf scorching.`,
      affectedCropsBn: 'বোরো ধান, গম, টমেটো, ভুট্টা ও ফলবাগান',
      affectedCropsEn: 'Boro Rice, Wheat, Tomato, Maize & Orchards',
      recommendationsBn: [
        'সকালের দিকে বা শেষ বিকেলে ফসলের জমিতে হালকা সেচ প্রদান করুন।',
        'দুপুরের প্রখর রৌদ্রে কোনো ধরনের স্প্রে বা সার প্রয়োগ করবেন না।',
        'শাকসবজির জমিতে মালচিং খড় বিছিয়ে মাটির আর্দ্রতা ধরে রাখুন।'
      ],
      recommendationsEn: [
        'Provide light irrigation during early morning or late afternoon.',
        'Do not spray chemicals during peak midday heat hours.',
        'Apply straw mulching to preserve soil moisture in vegetable beds.'
      ]
    });
  }

  // 3. Fungal / Late Blight / Fog Alert
  if ((humidityCurrent >= 80 && minTempToday <= 20) || [45, 48].includes(weatherCode)) {
    alerts.push({
      id: 'fungal-blight',
      severity: 'warning',
      titleBn: 'কুয়াশা ও ছত্রাকজনিত রোগ (ব্লাইট) সতর্কতা',
      titleEn: 'High Humidity & Late Blight Disease Risk',
      descriptionBn: `বাতাসে আপেক্ষিক আর্দ্রতা ${humidityCurrent}% এবং রাতে নিম্ন তাপমাত্রা ছত্রাক ও আলুর লেট ব্লাইট রোগের জন্য অনুকূল।`,
      descriptionEn: `Relative humidity at ${humidityCurrent}% with cool nights creates optimal conditions for potato late blight and fungal rots.`,
      affectedCropsBn: 'আলু, টমেটো, সরিষা ও পান বরজ',
      affectedCropsEn: 'Potato, Tomato, Mustard & Betel Vine',
      recommendationsBn: [
        'আলু ও টমেটো ফসলে আগাম সতর্কতা হিসেবে ম্যানকোজেব জাতীয় ছত্রাকনাশক স্প্রে করুন।',
        'গাছের গোড়ায় যেন দীর্ঘক্ষণ অতিরিক্ত পানি জমে না থাকে তা নিশ্চিত করুন।',
        'সকালে কুয়াশার পানি ঝরিয়ে দিতে হালকা রশি টেনে দিন।'
      ],
      recommendationsEn: [
        'Spray preventive Mancozeb or systemic fungicide on potatoes and tomatoes.',
        'Ensure soil is not waterlogged around root zones.',
        'Shake off morning dew gently using clean ropes across canopies.'
      ]
    });
  }

  // 4. Strong Wind Alert
  if (windMaxToday >= 25 || [95, 96, 99].includes(weatherCode)) {
    alerts.push({
      id: 'strong-wind',
      severity: windMaxToday >= 35 ? 'critical' : 'warning',
      titleBn: 'ঝড়ো বাতাস ও গাছ হেলে পড়ার ঝুঁকি',
      titleEn: 'High Wind Velocity & Lodging Warning',
      descriptionBn: `আজ বাতাসের সর্বোচ্চ গতিবেগ ঘণ্টায় প্রায় ${windMaxToday} কিমিতে পৌঁছাতে পারে।`,
      descriptionEn: `Wind gusts may reach up to ${windMaxToday} km/h today, creating plant lodging risks.`,
      affectedCropsBn: 'কলা, ভুট্টা, পেঁপে ও পরিপক্ক ধান',
      affectedCropsEn: 'Banana, Maize, Papaya & Ripened Paddy',
      recommendationsBn: [
        'কলা, পেঁপে ও ভুট্টার গাছে বাঁশের খুঁটি দিয়ে ঠেস দিন।',
        'পাকা ধান হেলে পড়ার আগেই দ্রুত কর্তন সম্পন্ন করুন।',
        'পলিহাউস ও নার্সারির নেট এবং ছাউনি শক্ত করে বেঁধে রাখুন।'
      ],
      recommendationsEn: [
        'Provide sturdy bamboo stakes for banana, papaya, and tall maize stalks.',
        'Harvest ripe crops promptly before lodging causes grain losses.',
        'Secure greenhouse sheets, shade nets, and nursery structures.'
      ]
    });
  }

  // 5. Optimal Spray Window (Advisory Info)
  if (rainProbToday <= 20 && windMaxToday <= 18 && maxTempToday <= 33) {
    alerts.push({
      id: 'spray-window',
      severity: 'info',
      titleBn: 'কীটনাশক ও অনুখাদ্য স্প্রে করার অনুকূল সময়',
      titleEn: 'Optimal Weather Window for Foliar Spray',
      descriptionBn: `আজ শান্ত বাতাস (${windMaxToday} কিমি/ঘণ্টা) এবং বৃষ্টির সম্ভাবনা কম (${rainProbToday}%) থাকায় জমিতে স্প্রে কার্যক্রমের জন্য সেরা পরিবেশ বিরাজ করছে।`,
      descriptionEn: `Gentle winds (${windMaxToday} km/h) and low rain risk (${rainProbToday}%) offer safe conditions for spraying.`,
      affectedCropsBn: 'সকল রবি ও খরিফ ফসল',
      affectedCropsEn: 'All Rabi & Kharif Crops',
      recommendationsBn: [
        'সকাল ৮টা থেকে ১০টা অথবা বিকেল ৩টা থেকে ৫টার মধ্যে স্প্রে করুন।',
        'অনুমোদিত মাত্রার বালাইনাশক ও পরিষ্কার পানি ব্যবহার করুন।',
        'স্প্রে করার সময় নিরাপত্তা পোশাক ও মাস্ক পরিধান করুন।'
      ],
      recommendationsEn: [
        'Perform spray operations between 8-10 AM or 3-5 PM.',
        'Use recommended dosage with clean sediment-free water.',
        'Wear protective gloves and face mask during application.'
      ]
    });
  }

  return alerts;
}

// ============================================================================
// 3. Main Component
// ============================================================================
export const FarmerWeatherPage: React.FC = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isBn = language === 'bn';

  // Navigation tab from URL hash / path
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'alerts' | 'crop-advice' | 'history'>('overview');

  useEffect(() => {
    if (location.hash === '#alerts' || location.pathname.includes('/alerts')) {
      setActiveTab('alerts');
    } else if (location.hash === '#forecast') {
      setActiveTab('forecast');
    }
  }, [location]);

  // Farmer's active agricultural location
  const [selectedDistrict, setSelectedDistrict] = useState<string>(() => {
    return user?.district && BD_DISTRICTS[user.district] ? user.district : 'Bogra';
  });
  const [upazila, setUpazila] = useState<string>(user?.upazila || (isBn ? 'সদর' : 'Sadar'));
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [tempDistrict, setTempDistrict] = useState<string>(selectedDistrict);
  const [tempUpazila, setTempUpazila] = useState<string>(upazila);
  const [isSavingLocation, setIsSavingLocation] = useState(false);

  // Weather data states
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [refreshSpin, setRefreshSpin] = useState<boolean>(false);

  // Registered crops and advice states
  const [farmerCrops, setFarmerCrops] = useState<string[]>(['ধান', 'আলু', 'ভুট্টা', 'টমেটো']);
  const [selectedCropTab, setSelectedCropTab] = useState<string>('ধান');

  // Broadcast & Alert Notifications from backend
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState<boolean>(false);
  const [acknowledgedAlertIds, setAcknowledgedAlertIds] = useState<Set<string>>(new Set());

  // Coordinates for current district
  const districtInfo = BD_DISTRICTS[selectedDistrict] || BD_DISTRICTS['Bogra'];

  // ============================================================================
  // Fetch Live Weather from Open-Meteo
  // ============================================================================
  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    setLoadingWeather(true);
    setWeatherError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('আবহাওয়া সার্ভার থেকে তথ্য পাওয়া যায়নি।');
      const data = await res.json();
      setWeatherData(data);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Weather fetch error:', err);
      setWeatherError(isBn ? 'আবহাওয়ার লাইভ তথ্য লোড করা সম্ভব হয়নি।' : 'Failed to load live weather data.');
    } finally {
      setLoadingWeather(false);
      setRefreshSpin(false);
    }
  }, [isBn]);

  useEffect(() => {
    fetchWeather(districtInfo.lat, districtInfo.lon);
  }, [districtInfo.lat, districtInfo.lon, fetchWeather]);

  // ============================================================================
  // Load Farmer Crops & Notifications
  // ============================================================================
  useEffect(() => {
    async function loadFarmerData() {
      // Load crops from cropCare activities
      try {
        const activities = await cropCareApi.getActivities();
        if (Array.isArray(activities) && activities.length > 0) {
          const uniqueCrops = Array.from(new Set(activities.map((a: any) => a.cropName || a.crop_name).filter(Boolean)));
          if (uniqueCrops.length > 0) {
            setFarmerCrops(uniqueCrops as string[]);
            setSelectedCropTab(uniqueCrops[0] as string);
          }
        }
      } catch (err) {
        console.warn('Failed to load cropCare activities for weather', err);
      }

      // Load broadcast/weather alerts from backend
      try {
        setLoadingNotifs(true);
        const notifList = await notificationsApi.getNotifications({ recipientType: 'farmers' });
        if (Array.isArray(notifList)) {
          setNotifications(notifList);
        }
      } catch (err) {
        console.warn('Failed to load notifications for weather', err);
      } finally {
        setLoadingNotifs(false);
      }
    }

    loadFarmerData();
  }, []);

  // Handle Refresh Weather
  const handleRefresh = () => {
    setRefreshSpin(true);
    fetchWeather(districtInfo.lat, districtInfo.lon);
  };

  // Handle Location Save
  const handleSaveLocation = async () => {
    setIsSavingLocation(true);
    try {
      setSelectedDistrict(tempDistrict);
      setUpazila(tempUpazila);
      // Persist to user profile in backend SQLite
      if (user?.id) {
        await usersApi.updateProfile({
          district: tempDistrict,
          upazila: tempUpazila
        });
      }
      setIsLocationModalOpen(false);
    } catch (err) {
      console.error('Failed to update farmer location:', err);
      setIsLocationModalOpen(false);
    } finally {
      setIsSavingLocation(false);
    }
  };

  // Handle Acknowledge Alert / Mark Read
  const handleAcknowledgeNotification = async (notifId: string) => {
    try {
      await notificationsApi.markAsRead(notifId);
      setAcknowledgedAlertIds(prev => new Set(prev).add(notifId));
      setNotifications(prev =>
        prev.map(n => (n.id === notifId ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  // Derive Current Weather Values
  const current = weatherData?.current;
  const daily = weatherData?.daily;
  const currentCondition = useMemo(() => {
    return interpretWmoCode(current?.weather_code ?? 0);
  }, [current?.weather_code]);

  // Agricultural Alerts
  const agroAlerts = useMemo(() => {
    return generateAgroAlerts(current, daily);
  }, [current, daily]);

  const ConditionIcon = currentCondition.icon;

  // Format Time Helper
  const formatTimeStr = (isoString?: string) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString(isBn ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDateStr = (dateStr?: string, index?: number) => {
    if (index === 0) return isBn ? 'আজ' : 'Today';
    if (index === 1) return isBn ? 'আগামীকাল' : 'Tomorrow';
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ==================================================================== */}
      {/* HEADER SECTION */}
      {/* ==================================================================== */}
      <div className={`p-6 rounded-2xl border transition-all ${
        isDark 
          ? 'bg-slate-900/90 border-slate-800 shadow-xl shadow-emerald-950/20' 
          : 'bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-emerald-100 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Sparkles className="w-3.5 h-3.5" />
                {isBn ? 'লাইভ কৃষি আবহাওয়া' : 'Live Agro-Meteorology'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {isBn ? 'সর্বশেষ আপডেট:' : 'Last updated:'} {lastUpdated.toLocaleTimeString(isBn ? 'bn-BD' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <CloudSun className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              {isBn ? 'আবহাওয়া পূর্বাভাস ও কৃষি সতর্কতা' : 'Weather Forecast & Agricultural Alerts'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isBn 
                ? 'আপনার খামারের নির্দিষ্ট এলাকার রিয়েল-টাইম আবহাওয়া ও বিজ্ঞানভিত্তিক কৃষি পরামর্শ।'
                : 'Real-time hyper-local weather conditions and science-backed agricultural advisories.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Location Selector Button */}
            <button
              onClick={() => {
                setTempDistrict(selectedDistrict);
                setTempUpazila(upazila);
                setIsLocationModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm transition-all"
            >
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isBn ? districtInfo.nameBn : districtInfo.nameEn}, {upazila}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={loadingWeather || refreshSpin}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/30 transition-all disabled:opacity-50"
              title={isBn ? 'হালনাগাদ করুন' : 'Refresh Weather'}
            >
              <RefreshCw className={`w-4 h-4 ${refreshSpin || loadingWeather ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isBn ? 'রিফ্রেশ' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'বর্তমান আবহাওয়া' : 'Current Weather'}
          </button>
          <button
            onClick={() => setActiveTab('forecast')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'forecast'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? '৭ দিনের পূর্বাভাস' : '7-Day Forecast'}
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap relative ${
              activeTab === 'alerts'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              {isBn ? 'ঝুঁকি ও সতর্কতা' : 'Agro Alerts'}
              {agroAlerts.length > 0 && (
                <span className="px-1.5 py-0.2 text-xs rounded-full bg-amber-500 text-white font-bold">
                  {agroAlerts.length}
                </span>
              )}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('crop-advice')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'crop-advice'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'ফসলভিত্তিক পরামর্শ' : 'Crop Weather Advisory'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'history'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? 'সতর্কতা ইতিহাস' : 'Alert History'}
          </button>
        </div>
      </div>

      {/* ERROR NOTICE */}
      {weatherError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{weatherError}</p>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. OVERVIEW TAB: CURRENT WEATHER DASHBOARD */}
      {/* ==================================================================== */}
      {(activeTab === 'overview' || activeTab === 'forecast') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Hero Card: Current Weather Condition */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {isBn ? 'বর্তমান তাপমাত্রা ও অবস্থা' : 'Current Temperature & Sky'}
                  </span>
                  <div className="flex items-baseline gap-4 mt-2">
                    <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white">
                      {current?.temperature_2m !== undefined ? Math.round(current.temperature_2m) : '--'}°C
                    </span>
                    <div className="flex flex-col">
                      <span className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                        {isBn ? currentCondition.labelBn : currentCondition.labelEn}
                      </span>
                      <span className="text-xs text-slate-500">
                        {isBn ? 'অনুভূত:' : 'Feels like:'} {current?.apparent_temperature !== undefined ? Math.round(current.apparent_temperature) : '--'}°C
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 ${currentCondition.color}`}>
                  <ConditionIcon className="w-14 h-14" />
                </div>
              </div>

              {/* Weather Quick Summary Pill */}
              <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  {isBn ? `${districtInfo.nameBn}, ${districtInfo.divisionBn} বিভাগ` : `${districtInfo.nameEn}, ${districtInfo.divisionEn} Division`}
                </span>
                <span className="text-slate-500">
                  {isBn ? 'স্থানাঙ্ক:' : 'Coords:'} {districtInfo.lat.toFixed(2)}°N, {districtInfo.lon.toFixed(2)}°E
                </span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              {/* Humidity */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  <span>{isBn ? 'আর্দ্রতা' : 'Humidity'}</span>
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {current?.relative_humidity_2m ?? '--'}%
                </div>
                <span className="text-[10px] text-slate-400">
                  {current?.relative_humidity_2m > 80 ? (isBn ? 'উচ্চ আর্দ্রতা' : 'High') : (isBn ? 'স্বাভাবিক' : 'Normal')}
                </span>
              </div>

              {/* Precipitation */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                  <CloudRain className="w-3.5 h-3.5 text-teal-500" />
                  <span>{isBn ? 'বৃষ্টিপাত' : 'Rain'}</span>
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {current?.precipitation ?? 0} <span className="text-xs font-normal">মিমি</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {daily?.precipitation_probability_max?.[0] ? `${daily.precipitation_probability_max[0]}% সম্ভব` : (isBn ? 'শুষ্ক' : 'Dry')}
                </span>
              </div>

              {/* Wind */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                  <Wind className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{isBn ? 'বাতাসের গতি' : 'Wind'}</span>
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {current?.wind_speed_10m ? Math.round(current.wind_speed_10m) : '--'} <span className="text-xs font-normal">কিমি/ঘ</span>
                </div>
                <span className="text-[10px] text-slate-400 truncate block">
                  {current?.wind_direction_10m ? getWindDirectionLabel(current.wind_direction_10m, isBn ? 'bn' : 'en') : ''}
                </span>
              </div>

              {/* UV Index */}
              <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isBn ? 'ইউভি ইনডেক্স' : 'UV Index'}</span>
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {current?.uv_index !== undefined ? current.uv_index.toFixed(1) : (daily?.uv_index_max?.[0] || '--')}
                </div>
                <span className="text-[10px] text-slate-400">
                  {(current?.uv_index || 0) > 6 ? (isBn ? 'উচ্চ' : 'High') : (isBn ? 'সহনীয়' : 'Safe')}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Agricultural Advisory & Sun Timings */}
          <div className="lg:col-span-5 space-y-4">
            {/* Spray Window Banner */}
            <div className={`p-5 rounded-2xl border transition-all ${
              (current?.wind_speed_10m || 0) < 18 && (daily?.precipitation_probability_max?.[0] || 0) < 25
                ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 text-slate-900 dark:text-white'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {isBn ? 'দৈনিক স্প্রে পরামর্শ' : 'Daily Spray Advisory'}
                </span>
              </div>
              <h3 className="text-base font-bold">
                {(current?.wind_speed_10m || 0) < 18 && (daily?.precipitation_probability_max?.[0] || 0) < 25
                  ? (isBn ? 'আজ কীটনাশক ও অনুখাদ্য স্প্রে করার অনুকূল দিন' : 'Favorable Weather Window for Foliar Spray')
                  : (isBn ? 'আজ স্প্রে প্রয়োগে সতর্কতা অবলম্বন করুন' : 'Caution Required for Chemical Spray Today')}
              </h3>
              <p className="text-xs mt-1.5 opacity-90 leading-relaxed">
                {(current?.wind_speed_10m || 0) < 18 && (daily?.precipitation_probability_max?.[0] || 0) < 25
                  ? (isBn 
                      ? 'বাতাসের গতিবেগ সহনীয় এবং বৃষ্টির ঝুঁকি নেই। সকাল ৮-১০টা অথবা বিকেল ৩-৫টা স্প্রে করার জন্য সবচেয়ে উপযোগী।'
                      : 'Gentle winds and zero imminent rainfall. Recommended hours: 8-10 AM or 3-5 PM.')
                  : (isBn
                      ? 'বৃষ্টিপাতের ঝুঁকি অথবা বাতাসের বেগ বেশি হওয়ায় রাসায়নিক উপাদান ধুয়ে যাওয়ার সম্ভাবনা রয়েছে।'
                      : 'Higher rain or wind risk may wash away sprayed chemicals or drift off-target.')}
              </p>
            </div>

            {/* Sun & Daylight Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">
                {isBn ? 'সূর্যোদয় ও সূর্যাস্ত সময়' : 'Sun & Day Length'}
              </span>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isBn ? 'সূর্যোদয়' : 'Sunrise'}</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {formatTimeStr(daily?.sunrise?.[0])}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
                    <CloudSun className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">{isBn ? 'সূর্যাস্ত' : 'Sunset'}</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {formatTimeStr(daily?.sunset?.[0])}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/dashboard/farmer/crop-care')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm transition-all group text-left"
              >
                <div>
                  <span className="text-xs text-slate-400 block">{isBn ? 'পরিচর্যা সূচি' : 'Crop Care'}</span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600">
                    {isBn ? 'সেচ ও সার শিডিউল' : 'Care Calendar'}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </button>

              <button
                onClick={() => navigate('/dashboard/farmer/problems')}
                className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm transition-all group text-left"
              >
                <div>
                  <span className="text-xs text-slate-400 block">{isBn ? 'ফসল সমস্যা' : 'Crop Issues'}</span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600">
                    {isBn ? 'বিশেষজ্ঞ পরামর্শ নিন' : 'Report Issue'}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. 7-DAY FORECAST SECTION */}
      {/* ==================================================================== */}
      {(activeTab === 'overview' || activeTab === 'forecast') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {isBn ? 'সাপ্তাহিক আবহাওয়া পূর্বাভাস ও কৃষি সুপারিশ' : '7-Day Weather Forecast & Field Actions'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isBn ? 'প্রতিদিনের সম্ভাব্য তাপমাত্রা, বৃষ্টিপাত ও কৃষি কার্যক্রম নির্দেশিকা।' : 'Daily maximum/minimum temperature, rain probability, and actionable field advice.'}
              </p>
            </div>
          </div>

          {/* 7-Day Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {daily?.time?.slice(0, 7).map((dateStr: string, idx: number) => {
              const code = daily.weather_code?.[idx] ?? 0;
              const cond = interpretWmoCode(code);
              const DayIcon = cond.icon;
              const maxT = Math.round(daily.temperature_2m_max?.[idx] ?? 30);
              const minT = Math.round(daily.temperature_2m_min?.[idx] ?? 20);
              const rainP = daily.precipitation_probability_max?.[idx] ?? 0;
              const windM = Math.round(daily.wind_speed_10m_max?.[idx] ?? 10);

              // Daily agricultural tip
              let dayAgroTip = isBn ? 'স্বাভাবিক পরিচর্যা' : 'Normal Field Work';
              let badgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

              if (rainP > 50) {
                dayAgroTip = isBn ? 'সেচ বন্ধ রাখুন' : 'Pause Irrigation';
                badgeColor = 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300';
              } else if (windM > 20) {
                dayAgroTip = isBn ? 'বাতাসে ঝুঁকি' : 'Wind Lodging';
                badgeColor = 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
              } else if (rainP < 20 && windM < 15) {
                dayAgroTip = isBn ? 'স্প্রে করার দিন' : 'Safe to Spray';
                badgeColor = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
              }

              return (
                <div
                  key={dateStr}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:border-emerald-500 hover:shadow-sm ${
                    idx === 0 
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 ring-1 ring-emerald-400/30' 
                      : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={idx === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'}>
                        {formatDateStr(dateStr, idx)}
                      </span>
                      {idx === 0 && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                    </div>

                    <div className="flex flex-col items-center my-3">
                      <div className={`p-2 rounded-xl ${cond.color} mb-1`}>
                        <DayIcon className="w-8 h-8" />
                      </div>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300 text-center line-clamp-1">
                        {isBn ? cond.labelBn : cond.labelEn}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                      <span>{maxT}°</span>
                      <span className="text-xs font-normal text-slate-400">/ {minT}°</span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-700/60 pt-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <CloudRain className="w-3 h-3 text-teal-500" />
                          {isBn ? 'বৃষ্টি' : 'Rain'}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{rainP}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Wind className="w-3 h-3 text-emerald-500" />
                          {isBn ? 'বাতাস' : 'Wind'}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{windM} kph</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2">
                    <span className={`block w-full py-1 text-center text-[10px] font-medium rounded-lg ${badgeColor}`}>
                      {dayAgroTip}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 3. AGRICULTURAL WEATHER ALERTS & RISKS TAB */}
      {/* ==================================================================== */}
      {(activeTab === 'overview' || activeTab === 'alerts') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600">
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isBn ? 'কৃষি আবহাওয়া ঝুঁকি ও সতর্কতা সংকেত' : 'Agricultural Weather Risks & Warning Alerts'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isBn 
                  ? 'বর্তমান তাপমাত্রা, বৃষ্টিপাত ও আর্দ্রতার উপর ভিত্তি করে স্বয়ংক্রিয় সতর্কবার্তা।' 
                  : 'Automated agro-risk alerts generated from real-time meteorological indicators.'}
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 self-start sm:self-auto">
              {isBn ? `মোট সতর্কতা: ${agroAlerts.length}` : `Active Alerts: ${agroAlerts.length}`}
            </span>
          </div>

          {agroAlerts.length === 0 ? (
            <div className="p-8 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                {isBn ? 'বর্তমানে কোনো তীব্র প্রাকৃতিক ঝুঁকি নেই' : 'No Critical Agro-Weather Risks Detected'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
                {isBn 
                  ? 'আপনার খামারের আবহাওয়া স্বাভাবিক রয়েছে। সাধারণ পরিচর্যা ও নিয়মিত পর্যবেক্ষণ চালিয়ে যান।' 
                  : 'Weather conditions in your location are optimal for normal crop management and field care.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {agroAlerts.map(alert => {
                const isCrit = alert.severity === 'critical';
                const isWarn = alert.severity === 'warning';

                return (
                  <div
                    key={alert.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isCrit
                        ? 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900 ring-1 ring-red-400/20'
                        : isWarn
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
                        : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                          isCrit
                            ? 'bg-red-100 text-red-600 dark:bg-red-900/60 dark:text-red-300'
                            : isWarn
                            ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/60 dark:text-amber-300'
                            : 'bg-blue-100 text-blue-600 dark:bg-blue-900/60 dark:text-blue-300'
                        }`}>
                          <AlertTriangle className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              isCrit
                                ? 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200'
                                : isWarn
                                ? 'bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                                : 'bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                              {isCrit ? (isBn ? 'জরুরি ঝুঁকি' : 'Critical') : isWarn ? (isBn ? 'সতর্কতা' : 'Warning') : (isBn ? 'পরামর্শ' : 'Advisory')}
                            </span>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {isBn ? alert.titleBn : alert.titleEn}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                            {isBn ? alert.descriptionBn : alert.descriptionEn}
                          </p>

                          <div className="mt-2 text-xs">
                            <span className="font-semibold text-slate-600 dark:text-slate-400">
                              {isBn ? 'ক্ষতিগ্রস্ত হতে পারে এমন ফসল: ' : 'Vulnerable Crops: '}
                            </span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {isBn ? alert.affectedCropsBn : alert.affectedCropsEn}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step-by-step recommended actions */}
                    <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/80">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        {isBn ? 'কৃষকদের জন্য জরুরি করণীয়:' : 'Recommended Farmer Actions:'}
                      </span>
                      <ul className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {(isBn ? alert.recommendationsBn : alert.recommendationsEn).map((rec, rIdx) => (
                          <li
                            key={rIdx}
                            className="flex items-start gap-2 p-2.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300"
                          >
                            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">
                              {rIdx + 1}
                            </span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 4. CROP-SPECIFIC WEATHER ADVICE TAB */}
      {/* ==================================================================== */}
      {(activeTab === 'overview' || activeTab === 'crop-advice') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {isBn ? 'ফসলভিত্তিক আবহাওয়া প্রভাব ও পরিচর্যা নির্দেশিকা' : 'Crop-Specific Weather Impact & Advisory'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isBn ? 'আপনার খামারের নিবন্ধিত ফসলের জন্য উপযোগী সিদ্ধান্ত গ্রহণ করুন।' : 'Targeted management decisions for your specific active crops.'}
              </p>
            </div>

            {/* Crop Selector Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {farmerCrops.map(crop => (
                <button
                  key={crop}
                  onClick={() => setSelectedCropTab(crop)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    selectedCropTab === crop
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
          </div>

          {/* Advice Cards for Selected Crop */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Irrigation Advice */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 mb-2 font-bold text-sm">
                <Droplets className="w-4 h-4" />
                <span>{isBn ? 'সেচ ব্যবস্থাপনা' : 'Irrigation Advice'}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(daily?.precipitation_probability_max?.[0] || 0) > 40
                  ? (isBn 
                      ? `${selectedCropTab} ক্ষেতে অতিরিক্ত সেচ দেয়া বন্ধ রাখুন। আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা রয়েছে।`
                      : `Halt irrigation in ${selectedCropTab} plot. Rain is expected in the next 24 hours.`)
                  : (isBn 
                      ? `মাটির আর্দ্রতা কমে গেলে শেষ বিকেলে ${selectedCropTab} ফসলে হালকা সেচ দিন।`
                      : `Provide light evening irrigation to ${selectedCropTab} as topsoil moisture drops.`)}
              </p>
            </div>

            {/* Protection & Spray Window */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>{isBn ? 'বালাই দমন ও স্প্রে' : 'Pest Control & Spray'}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(current?.wind_speed_10m || 0) < 18
                  ? (isBn 
                      ? `${selectedCropTab} ফসলে প্রয়োজনীয় কীটনাশক বা ফলিয়ার স্প্রে আজ সকাল ৯টা বা বিকেলে সম্পন্ন করতে পারেন।`
                      : `Current wind velocity is safe for spraying foliar nutrients or pest solutions on ${selectedCropTab}.`)
                  : (isBn 
                      ? `বাতাসের গতিবেগ বেশি থাকায় ${selectedCropTab} ফসলে স্প্রে ওষুধ ড্রিফট হয়ে অপচয় হতে পারে।`
                      : `Higher winds may drift foliar mist away from ${selectedCropTab} canopy. Postpone spraying.`)}
              </p>
            </div>

            {/* Harvesting & Field Work */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-2 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>{isBn ? 'ফসল তোলার সিদ্ধান্ত' : 'Harvesting Decision'}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {(daily?.precipitation_sum?.[0] || 0) > 10
                  ? (isBn 
                      ? `পরিপক্ক ${selectedCropTab} থাকলে বৃষ্টির পানি জমার আগেই দ্রুত কেটে মাড়াইয়ের প্রস্তুতি নিন।`
                      : `Harvest ripened ${selectedCropTab} promptly before rain causes field soaking.`)
                  : (isBn 
                      ? `${selectedCropTab} তোলার উপযোগী হলে শুকনো আবহাওয়ায় নির্দ্বিধায় মাঠ থেকে তুলতে পারেন।`
                      : `Dry and clear weather is ideal for harvesting and drying ${selectedCropTab}.`)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 5. WEATHER ALERT HISTORY & SYSTEM BROADCASTS */}
      {/* ==================================================================== */}
      {(activeTab === 'overview' || activeTab === 'history') && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {isBn ? 'অ্যালার্ট ইতিহাস ও প্রাপ্ত জরুরি বার্তা' : 'Broadcast Weather Alerts & Notifications'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isBn ? 'কৃষি অধিদপ্তর ও সিস্টেম অ্যাডমিন কর্তৃক প্রেরিত সকল আবহাওয়া বিজ্ঞপ্তি।' : 'All system warnings and agricultural weather alerts received by your account.'}
              </p>
            </div>

            <button
              onClick={async () => {
                await notificationsApi.markAllAsRead();
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
              }}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline self-start sm:self-auto"
            >
              {isBn ? 'সকল বার্তা পড়া হয়েছে' : 'Mark all as read'}
            </button>
          </div>

          {loadingNotifs ? (
            <div className="p-8 text-center text-xs text-slate-400">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-600" />
              {isBn ? 'বার্তা লোড হচ্ছে...' : 'Loading notifications...'}
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
              {isBn ? 'পূর্বের কোনো জরুরি বিজ্ঞপ্তি নেই।' : 'No broadcast alerts recorded.'}
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map(notif => {
                const isRead = notif.isRead || acknowledgedAlertIds.has(notif.id);

                return (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                      isRead
                        ? 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-75'
                        : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg flex-shrink-0 ${
                        isRead ? 'bg-slate-200 dark:bg-slate-700 text-slate-500' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                      }`}>
                        <Info className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {notif.title}
                          </h4>
                          {!isRead && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500" title={isBn ? 'নতুন বার্তা' : 'New Alert'} />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {notif.sentAt ? new Date(notif.sentAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                    </div>

                    {!isRead ? (
                      <button
                        onClick={() => handleAcknowledgeNotification(notif.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-sm transition-all whitespace-nowrap self-end sm:self-center"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isBn ? 'পড়েছি ও নিশ্চিত' : 'Acknowledge'}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 flex items-center gap-1 whitespace-nowrap self-end sm:self-center">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        {isBn ? 'গৃহীত হয়েছে' : 'Acknowledged'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* LOCATION SELECTOR MODAL */}
      {/* ==================================================================== */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                {isBn ? 'খামারের এলাকা পরিবর্তন করুন' : 'Select Farm Location'}
              </h3>
              <button
                onClick={() => setIsLocationModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  {isBn ? 'জেলা নির্বাচন করুন' : 'Select District'}
                </label>
                <select
                  value={tempDistrict}
                  onChange={(e) => setTempDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  {Object.keys(BD_DISTRICTS).map(distKey => {
                    const d = BD_DISTRICTS[distKey];
                    return (
                      <option key={distKey} value={distKey}>
                        {isBn ? `${d.nameBn} (${d.divisionBn} বিভাগ)` : `${d.nameEn} (${d.divisionEn})`}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  {isBn ? 'উপজেলা / থানা' : 'Upazila / Thana'}
                </label>
                <input
                  type="text"
                  value={tempUpazila}
                  onChange={(e) => setTempUpazila(e.target.value)}
                  placeholder={isBn ? 'যেমন: সদর, শেরপুর, শিবগঞ্জ' : 'e.g. Sadar, Shibganj'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
                {isBn 
                  ? 'সঠিক জেলা নির্বাচনের মাধ্যমে আপনার এলাকার আবহাওয়া পূর্বাভাস ও কৃষি সতর্কতা আরও নিখুঁত হবে।'
                  : 'Selecting your exact district enables precise micro-climate forecasts and automated alerts.'}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSaveLocation}
                disabled={isSavingLocation}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/30 transition-all flex items-center gap-1.5"
              >
                {isSavingLocation ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{isBn ? 'সংরক্ষণ ও আপডেট করুন' : 'Save & Update'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerWeatherPage;
