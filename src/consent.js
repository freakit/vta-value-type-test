// 이용 정보 전송 동의. 동의가 없으면 식별자를 만들지 않고 아무것도 보내지 않는다.
// 동의 문구·보유기간을 바꾸면 public/privacy.html 도 함께 고친다.
import { useSyncExternalStore } from 'react';

// 수집·이용 동의와 국외 이전 동의는 따로 받는다(개인정보 보호법 제28조의8 제1항 제1호의 '별도의 동의').
const CONSENT_KEYS = {
  collect: 'freakit_analytics_consent',
  transfer: 'freakit_overseas_consent',
};
const ID_KEY = 'freakit_session_id';
const listeners = new Set();

// 예전에는 접속만 해도 식별자를 만들어 localStorage 에 계속 남겼다. 동의 없이 만든 값이라 지운다.
try {
  localStorage.removeItem(ID_KEY);
} catch {
  // 저장소가 막힌 브라우저 — 지울 것도 없다.
}

const readFlag = (name) => {
  try {
    return localStorage.getItem(CONSENT_KEYS[name]) === 'yes';
  } catch {
    return false;
  }
};

// 둘 다 동의해야 보낸다.
export const hasConsent = () => readFlag('collect') && readFlag('transfer');

export const setConsent = (name, agreed) => {
  try {
    if (agreed) {
      localStorage.setItem(CONSENT_KEYS[name], 'yes');
    } else {
      localStorage.removeItem(CONSENT_KEYS[name]);
      sessionStorage.removeItem(ID_KEY);
    }
  } catch {
    // 저장할 수 없으면 동의하지 않은 것으로 남는다.
  }
  listeners.forEach((listener) => listener());
};

// 동의한 뒤 처음 보낼 때 만들고, 탭을 닫으면 사라진다.
export const getSessionId = () => {
  let id = sessionStorage.getItem(ID_KEY);
  if (!id) {
    id = 'user_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem(ID_KEY, id);
  }
  return id;
};

const subscribe = (listener) => {
  listeners.add(listener);
  window.addEventListener('storage', listener); // 다른 탭에서 바꾼 경우
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

export const useConsent = () => useSyncExternalStore(subscribe, hasConsent);
export const useConsentFlag = (name) => useSyncExternalStore(subscribe, () => readFlag(name));
