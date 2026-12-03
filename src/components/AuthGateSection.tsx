import React, { useState } from 'react';
import { Lock, UserPlus, LogIn, ShieldCheck } from 'lucide-react';
import { AdminAccount, ClientAccount, PartnerName } from '../types/visiomark';
import { hashSecret } from '../utils/authCrypto';

interface AuthGateSectionProps {
  initialPortalType: 'client' | 'admin';
  clients: ClientAccount[];
  admins: AdminAccount[];
  onRegisterClient: (account: ClientAccount) => void;
  onLoginClient: (account: ClientAccount) => void;
  onRegisterAdmin: (account: AdminAccount) => void;
  onLoginAdmin: (account: AdminAccount) => void;
  onContinueAsGuest?: () => void;
}

export const AuthGateSection: React.FC<AuthGateSectionProps> = ({
  initialPortalType,
  clients,
  admins,
  onRegisterClient,
  onLoginClient,
  onRegisterAdmin,
  onLoginAdmin,
  onContinueAsGuest,
}) => {
  const [portalType, setPortalType] = useState<'client' | 'admin'>(initialPortalType);
  const [clientMode, setClientMode] = useState<'login' | 'register'>(
    clients.length === 0 ? 'register' : 'login'
  );
  const [adminMode, setAdminMode] = useState<'login' | 'setup'>(
    admins.length === 0 ? 'setup' : 'login'
  );

  // Client Registration State
  const [fullName, setFullName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [phone, setPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPassword, setClientPassword] = useState('');

  // Client Login State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Admin Setup / Login State
  const [partnerName, setPartnerName] = useState<PartnerName>('محمود');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClientRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 3 || brandName.trim().length < 2) {
      setErrorMsg('يرجى كتابة الاسم الكامل واسم البراند.');
      return;
    }
    if (phone.replace(/\s+/g, '').length < 10) {
      setErrorMsg('يرجى إدخال رقم واتساب/هاتف صحيح.');
      return;
    }
    if (!clientEmail.includes('@')) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (clientPassword.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.');
      return;
    }

    const normalizedEmail = clientEmail.trim().toLowerCase();
    const exists = clients.some(
      (c) =>
        c.email.toLowerCase() === normalizedEmail ||
        c.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, '')
    );
    if (exists) {
      setErrorMsg('يوجد حساب مسجل بالفعل بهذا البريد أو رقم الهاتف. استخدم تسجيل الدخول.');
      return;
    }

    setIsSubmitting(true);
    try {
      const passwordHash = await hashSecret(clientPassword);
      const newClient: ClientAccount = {
        id: `cli-${Date.now()}`,
        fullName: fullName.trim(),
        brandName: brandName.trim(),
        phone: phone.trim(),
        email: normalizedEmail,
        passwordHash,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onRegisterClient(newClient);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClientLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const idNorm = loginIdentifier.trim().toLowerCase();
    const found = clients.find(
      (c) =>
        c.email.toLowerCase() === idNorm ||
        c.phone.replace(/\s+/g, '') === loginIdentifier.replace(/\s+/g, '')
    );

    if (!found) {
      setErrorMsg('لم يتم العثور على حساب عميل بهذه البيانات. يمكنك إنشاء حساب جديد.');
      return;
    }

    setIsSubmitting(true);
    try {
      const incomingHash = await hashSecret(loginPassword);
      if (incomingHash !== found.passwordHash) {
        setErrorMsg('كلمة المرور غير صحيحة.');
        return;
      }
      onLoginClient(found);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!adminEmail.includes('@')) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني الخاص بالإدارة.');
      return;
    }
    if (adminPassword.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    const normalizedEmail = adminEmail.trim().toLowerCase();
    setIsSubmitting(true);
    try {
      const incomingHash = await hashSecret(adminPassword);

      if (adminMode === 'setup') {
        const partnerExists = admins.some(
          (a) => a.partnerName === partnerName || a.email.toLowerCase() === normalizedEmail
        );
        if (partnerExists) {
          setErrorMsg('هذا الشريك أو البريد مفعّل بالفعل. استخدم تسجيل الدخول.');
          return;
        }
        const newAdmin: AdminAccount = {
          partnerName,
          email: normalizedEmail,
          passwordHash: incomingHash,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        onRegisterAdmin(newAdmin);
      } else {
        const matched = admins.find(
          (a) => a.email.toLowerCase() === normalizedEmail
        );
        if (!matched || matched.passwordHash !== incomingHash) {
          setErrorMsg('بيانات دخول إدارة الشركة غير صحيحة.');
          return;
        }
        onLoginAdmin(matched);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_dpjxdldpjxdldpjx_bd8e1b74.jpg"
            alt="شعار شركة VisioMark"
            className="h-20 w-20 rounded-2xl border border-slate-700/80 object-cover shadow-lg"
          />
        </div>

        {/* Portal Type Switcher */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-[#090d16] p-1">
          <button
            type="button"
            onClick={() => {
              setPortalType('client');
              setErrorMsg('');
            }}
            className={`rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
              portalType === 'client'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            بوابة تسجيل العملاء
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalType('admin');
              setErrorMsg('');
            }}
            className={`rounded-lg py-2.5 text-xs font-extrabold transition-colors ${
              portalType === 'admin'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            تسجيل دخول إدارة الشركة
          </button>
        </div>

        {errorMsg && (
          <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* CLIENT AUTH */}
        {portalType === 'client' && (
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  {clientMode === 'register'
                    ? 'إنشاء حساب عميل جديد'
                    : 'تسجيل دخول العميل'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {clientMode === 'register'
                    ? 'سجّل بيانات براندك لمتابعة طلباتك وعقودك ونتائج A/B الخاصة بك.'
                    : 'ادخل لحسابك لمتابعة مشاريعك وملف Brand DNA الخاص بك.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setClientMode(clientMode === 'register' ? 'login' : 'register');
                  setErrorMsg('');
                }}
                className="shrink-0 text-xs font-bold text-indigo-400 hover:underline"
              >
                {clientMode === 'register' ? 'لدي حساب بالفعل' : 'إنشاء حساب جديد'}
              </button>
            </div>

            {clientMode === 'register' ? (
              <form onSubmit={handleClientRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-200">
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="الاسم الثلاثي"
                      className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-200">
                      اسم البراند / المشروع
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="اسم النشاط التجاري"
                      className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-200">
                      رقم الواتساب / الهاتف
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010XXXXXXXX"
                      className="font-mono-tabular w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-200">
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="name@brand.com"
                      className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-200">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    value={clientPassword}
                    onChange={(e) => setClientPassword(e.target.value)}
                    placeholder="6 أحرف أو أرقام على الأقل"
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>إنشاء حساب العميل والدخول للبوابة</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleClientLoginSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-200">
                    البريد الإلكتروني أو رقم الهاتف
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="email@brand.com or 010..."
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-200">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
                >
                  <LogIn className="h-4 w-4" />
                  <span>دخول إلى بوابة العميل</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* COMPANY MANAGEMENT AUTH */}
        {portalType === 'admin' && (
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  {adminMode === 'setup'
                    ? 'تفعيل حساب إدارة الشركة (أول مرة)'
                    : 'تسجيل دخول إدارة الشركة'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {adminMode === 'setup'
                    ? 'أنشئ بيانات الدخول الإدارية الخاصة بمحمود أو مهند لإدارة الطلبات والعقود والأرباح.'
                    : 'دخول مخصص لإدارة VisioMark (محمود & مهند) لمتابعة العقود ولوحة Kanban.'}
                </p>
              </div>
              {admins.length > 0 && admins.length < 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setAdminMode(adminMode === 'login' ? 'setup' : 'login');
                    setErrorMsg('');
                  }}
                  className="shrink-0 text-xs font-bold text-emerald-400 hover:underline"
                >
                  {adminMode === 'login' ? 'تفعيل الشريك الثاني' : 'دخول شريك مسجل'}
                </button>
              )}
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              {adminMode === 'setup' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-200">
                    اختر الشريك الإداري
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['محمود', 'مهند'] as PartnerName[]).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setPartnerName(name)}
                        className={`rounded-xl border py-2.5 text-sm font-bold transition-colors ${
                          partnerName === name
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                            : 'border-slate-700 bg-[#090d16] text-slate-400 hover:text-white'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  البريد الإلكتروني للإدارة
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="eldoodmahmoud0@gmail.com"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-right text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-200">
                  كلمة المرور الإدارية
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="6 أحرف أو أرقام على الأقل"
                  className="w-full rounded-xl border border-slate-700 bg-[#090d16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                {adminMode === 'setup' ? (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>تفعيل الحساب والدخول لإدارة الشركة</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>دخول إلى لوحة إدارة الشركة</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {onContinueAsGuest && (
          <div className="mt-6 border-t border-slate-800 pt-4 text-center">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="text-xs font-bold text-slate-400 transition-colors hover:text-white"
            >
              تصفح الصفحة الرئيسية وفحص الإعلان كزائر ←
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
